import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { Text, View } from "react-native";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { HeroCard } from "@/components/ui/hero-card";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  EmptyState,
  ErrorState,
  InlineError,
  LoadingState,
} from "@/components/ui/state-views";
import { images } from "@/constants/images";
import { useStudentExams } from "@/hooks/use-student-data";
import { examResultDisplay } from "@/lib/status";
import {
  formatDateRange,
  formatPercent,
  matchesExamFilter,
} from "@/lib/utils";
import type { ExamFilter } from "@/types";

const FILTER_OPTIONS: { value: ExamFilter; label: string }[] = [
  { value: "upcoming", label: "Upcoming" },
  { value: "results", label: "Results" },
  { value: "all", label: "All" },
];

export default function ExamsScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<ExamFilter>("all");

  const query = useStudentExams();
  const exams = useMemo(() => query.data ?? [], [query.data]);
  const filteredExams = useMemo(
    () => exams.filter((item) => matchesExamFilter(item, filter)),
    [exams, filter]
  );

  const emptyCopy =
    filter === "upcoming"
      ? {
          title: "No upcoming exams",
          description: "New exams will appear here once you are added to the roster.",
        }
      : filter === "results"
        ? {
            title: "No published results",
            description: "Results will appear here after the administration publishes them.",
          }
        : {
            title: "No exams yet",
            description: "Your exam timeline will appear here once exams are assigned.",
          };

  return (
    <Screen
      refreshing={query.isFetching}
      onRefresh={() => {
        void query.refetch();
      }}
    >
      <ScreenHeader
        eyebrow="Student portal"
        title="Exams"
        description="Your exam timeline"
        action={<NotificationBell />}
      />

      <SegmentedControl
        accessibilityLabel="Exam filter"
        options={FILTER_OPTIONS}
        value={filter}
        onChange={setFilter}
      />

      <View className="mt-4">
        {query.isPending ? (
          <LoadingState label="Loading your exams…" />
        ) : query.isError && exams.length === 0 ? (
          <ErrorState
            title="Couldn't load exams"
            onRetry={() => {
              void query.refetch();
            }}
          />
        ) : exams.length === 0 ? (
          <EmptyState
            image={images.examsEmpty}
            title={emptyCopy.title}
            description={emptyCopy.description}
            actionLabel="Refresh"
            onAction={() => {
              void query.refetch();
            }}
          />
        ) : (
          <>
            {query.isError ? (
              <View className="mb-4">
                <InlineError
                  message="Showing your last loaded exams. Refresh to try again."
                  onRetry={() => {
                    void query.refetch();
                  }}
                />
              </View>
            ) : null}

            <HeroCard
              image={images.examsHero}
              kicker="Exam timeline"
              title={`${exams.length} ${exams.length === 1 ? "exam" : "exams"} on record`}
              description="Scheduled papers and published results, together."
              accessibilityLabel="Stack of exam papers with a result ribbon"
            />

            {filteredExams.length === 0 ? (
              <View className="mt-5">
                <EmptyState
                  image={images.examsEmpty}
                  title={emptyCopy.title}
                  description={emptyCopy.description}
                />
              </View>
            ) : (
              <View className="mt-5 gap-3">
                {filteredExams.map((item) => {
                  const result = examResultDisplay(item);
                  return (
                    <Card
                      key={item.examId}
                      onPress={() =>
                        router.push({
                          pathname: "/exam-detail/[id]",
                          params: { id: item.examId },
                        })
                      }
                      accessibilityLabel={`Open ${item.title} details`}
                      accessibilityHint="Opens the exam result screen"
                    >
                      <View className="flex-row items-start justify-between gap-3">
                        <View className="flex-1">
                          <Text className="text-[10px] font-bold uppercase tracking-[0.8px] text-primary">
                            {item.examType}
                          </Text>
                          <Text className="mt-1 text-[15px] font-bold leading-[21px] text-foreground">
                            {item.title}
                          </Text>
                        </View>
                        <Badge label={result.label} tone={result.tone} />
                      </View>

                      <Text className="mt-2 text-[12px] text-muted-foreground">
                        {formatDateRange(item.startDate, item.endDate)}
                        {item.term ? ` · ${item.term}` : ""}
                      </Text>
                      {item.program ? (
                        <Text className="mt-0.5 text-[11px] text-muted-foreground">
                          {item.program}
                        </Text>
                      ) : null}

                      <View className="mt-3 flex-row items-center justify-between border-t border-border pt-3">
                        <Text className="text-[12px] font-semibold text-foreground">
                          {item.result
                            ? `${formatPercent(item.result.percent)} · ${
                                item.result.grade ?? "No grade"
                              }`
                            : "Result pending"}
                        </Text>
                        <Text className="text-[11px] font-bold text-primary">
                          View details
                        </Text>
                      </View>
                    </Card>
                  );
                })}
              </View>
            )}
          </>
        )}
      </View>
    </Screen>
  );
}
