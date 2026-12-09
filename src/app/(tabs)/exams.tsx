import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { Text, View } from "react-native";
import { AppIcon } from "@/components/ui/app-icon";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Screen } from "@/components/ui/screen";
import { SearchField } from "@/components/ui/search-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  EmptyState,
  ErrorState,
  InlineError,
  LoadingState,
} from "@/components/ui/state-views";
import { PageHeader } from "@/components/student/page-header";
import { images } from "@/constants/images";
import { useStudentExams } from "@/hooks/use-student-data";
import { examResultDisplay } from "@/lib/status";
import { formatDateRange, formatPercent, selectExams } from "@/lib/utils";
import type { ExamFilter } from "@/types";

const filters: { value: ExamFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "upcoming", label: "Upcoming" },
  { value: "results", label: "Results" },
];

export default function ExamsScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<ExamFilter>("all");
  const [search, setSearch] = useState("");
  const query = useStudentExams();
  const exams = useMemo(() => query.data ?? [], [query.data]);
  const searchTerm = search.trim();
  const filtered = useMemo(
    () => selectExams(exams, filter, searchTerm),
    [exams, filter, searchTerm],
  );
  const hasSearch = searchTerm.length > 0;
  const totalLabel = `${exams.length} ${
    exams.length === 1 ? "record" : "records"
  }`;
  const countLabel =
    filtered.length === exams.length
      ? totalLabel
      : `${filtered.length} of ${totalLabel}`;
  const emptyTitle = hasSearch
    ? "No exams found"
    : filter === "results"
      ? "No results published"
      : "Nothing to show yet";
  const emptyDescription = hasSearch
    ? `No exams match "${searchTerm}". Try another title, type or term.`
    : filter === "results"
      ? "Published results will appear here."
      : "New exam records will appear here when available.";
  return (
    <Screen
      refreshing={query.isFetching}
      onRefresh={() => void query.refetch()}
    >
      <PageHeader
        title="Exams"
        description="Your schedule and published results."
      />
      <SegmentedControl
        accessibilityLabel="Exam filter"
        options={filters}
        value={filter}
        onChange={setFilter}
      />
      <View className="mt-6">
        {query.isPending ? (
          <LoadingState label="Loading your exams..." />
        ) : null}
        {query.isError && exams.length === 0 ? (
          <ErrorState
            title="Couldn't load exams"
            onRetry={() => void query.refetch()}
          />
        ) : null}
        {!query.isPending && !query.isError && exams.length === 0 ? (
          <EmptyState
            image={images.examsEmpty}
            title="No exams yet"
            description="Your exam schedule and results will appear here."
            actionLabel="Refresh"
            onAction={() => void query.refetch()}
          />
        ) : null}
        {exams.length > 0 ? (
          <>
            {query.isError ? (
              <View className="mb-4">
                <InlineError
                  message="Showing your last loaded exams."
                  onRetry={() => void query.refetch()}
                />
              </View>
            ) : null}
            <View className="mb-4">
              <SearchField
                value={search}
                onChangeText={setSearch}
                placeholder="Search title, type or term"
                accessibilityLabel="Search exams"
              />
            </View>
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="text-subtitle text-foreground">
                {countLabel}
              </Text>
              <Text className="text-caption text-muted-foreground">
                Tap for details
              </Text>
            </View>
            {!filtered.length ? (
              <EmptyState
                image={images.examsEmpty}
                title={emptyTitle}
                description={emptyDescription}
                actionLabel={hasSearch ? "Clear search" : undefined}
                onAction={hasSearch ? () => setSearch("") : undefined}
              />
            ) : (
              <View className="gap-3">
                {filtered.map((exam) => {
                  const result = examResultDisplay(exam);
                  return (
                    <Card
                      key={exam.examId}
                      onPress={() =>
                        router.push({
                          pathname: "/exam-detail/[id]",
                          params: { id: exam.examId },
                        })
                      }
                      accessibilityLabel={`Open ${exam.title}`}
                      className="p-0"
                    >
                      <View className="flex-row">
                        <View className="w-1.5 bg-primary" />
                        <View className="flex-1 p-4">
                          <View className="flex-row items-start gap-3">
                            <View className="flex-1">
                              <Text className="text-[11px] font-bold uppercase tracking-[1px] text-primary">
                                {exam.examType}
                              </Text>
                              <Text className="mt-1 text-[17px] font-extrabold leading-[22px] text-foreground">
                                {exam.title}
                              </Text>
                              <Text className="mt-2 text-caption text-muted-foreground">
                                {formatDateRange(exam.startDate, exam.endDate)}
                              </Text>
                            </View>
                            <Badge label={result.label} tone={result.tone} />
                          </View>
                          <View className="mt-4 flex-row items-center justify-between border-t border-border pt-3">
                            <Text className="text-caption font-semibold text-muted-foreground">
                              {exam.result
                                ? `${formatPercent(exam.result.percent)} · ${exam.result.grade ?? "No grade"}`
                                : (exam.term ?? "View exam details")}
                            </Text>
                            <AppIcon
                              name="arrow-right"
                              size={17}
                              color="#039FA8"
                            />
                          </View>
                        </View>
                      </View>
                    </Card>
                  );
                })}
              </View>
            )}
          </>
        ) : null}
      </View>
    </Screen>
  );
}
