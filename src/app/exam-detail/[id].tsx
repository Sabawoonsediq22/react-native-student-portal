import { useMemo } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Image, Text, View } from "react-native";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DetailRow } from "@/components/ui/detail-row";
import { MetricTile } from "@/components/ui/metric-tile";
import { Screen } from "@/components/ui/screen";
import { DetailHeader, ScreenHeader } from "@/components/ui/screen-header";
import { SectionHeader } from "@/components/ui/section-header";
import { ErrorState, LoadingState } from "@/components/ui/state-views";
import { images } from "@/constants/images";
import {
  useStudentExamResult,
  useStudentExams,
} from "@/hooks/use-student-data";
import { ApiError } from "@/lib/api";
import { examResultDisplay } from "@/lib/status";
import { formatDate, formatDateRange, formatPercent } from "@/lib/utils";

export default function ExamDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const idParam = params.id;
  const examId = useMemo(() => {
    if (typeof idParam === "string") return idParam;
    if (Array.isArray(idParam)) return idParam[0] ?? "";
    return "";
  }, [idParam]);

  const examsQuery = useStudentExams();
  const item = useMemo(
    () =>
      (examsQuery.data ?? []).find((exam) => exam.examId === examId) ?? null,
    [examsQuery.data, examId],
  );
  const hasPublishedResult = Boolean(item?.result);
  const resultQuery = useStudentExamResult(examId, hasPublishedResult);

  const result = resultQuery.data;
  const status = item ? examResultDisplay(item) : null;
  const resultNotFound =
    resultQuery.error instanceof ApiError && resultQuery.error.status === 404;
  const isLoading =
    examsQuery.isPending || (hasPublishedResult && resultQuery.isPending);
  const isNotFound =
    !isLoading &&
    !resultNotFound &&
    (examsQuery.isError ||
      resultQuery.isError ||
      (!item && examsQuery.data !== undefined));

  const retry = () => {
    if (examsQuery.isError || !item) void examsQuery.refetch();
    if (resultQuery.isError) void resultQuery.refetch();
  };

  return (
    <Screen
      refreshing={examsQuery.isFetching || resultQuery.isFetching}
      onRefresh={retry}
    >
      <DetailHeader
        title="Exam result"
        onBack={() => (router.canGoBack() ? router.back() : router.replace("/exams"))}
      />

      {isLoading ? (
        <LoadingState label="Loading this result…" />
      ) : isNotFound ? (
        <ErrorState
          title="Couldn't load this exam"
          message="The exam record may have been removed. Try again or go back."
          onRetry={retry}
        />
      ) : item ? (
        <>
          <ScreenHeader title={item.title} description={item.examType} />

          {!hasPublishedResult || resultNotFound ? (
            <Card className="overflow-hidden">
              <View className="flex-row items-center gap-3">
                <View className="flex-1">
                  <Text className="text-[10px] font-bold uppercase tracking-[1px] text-primary">
                    Result status
                  </Text>
                  <Text className="mt-1 text-[18px] font-extrabold leading-[24px] text-foreground">
                    Result not published yet
                  </Text>
                  <Text className="mt-1 text-[12px] leading-[18px] text-muted-foreground">
                    Your marks will appear here once the administration
                    publishes them.
                  </Text>
                  <View className="mt-3">
                    <Badge label="Result pending" tone="warning" />
                  </View>
                </View>
                <Image
                  source={images.examResultPending}
                  className="h-[104px] w-[104px]"
                  resizeMode="contain"
                  accessible
                  accessibilityLabel="Sealed envelope and hourglass representing a pending result"
                />
              </View>
            </Card>
          ) : result ? (
            <>
              <Card className="overflow-hidden">
                <View className="flex-row items-center gap-3">
                  <View className="flex-1">
                    <Text className="text-[10px] font-bold uppercase tracking-[1px] text-primary">
                      Result published
                    </Text>
                    <Text className="mt-1 text-[34px] font-extrabold leading-[40px] tracking-[-1px] text-foreground">
                      {formatPercent(result.percent)}
                    </Text>
                    <Text className="mt-1 text-[12px] text-muted-foreground">
                      {result.grade
                        ? `Grade ${result.grade}`
                        : "Result withheld"}
                    </Text>
                    <View className="mt-3">
                      <Badge
                        label={result.passed ? "Passed" : "Not passed"}
                        tone={result.passed ? "success" : "destructive"}
                      />
                    </View>
                  </View>
                  <Image
                    source={images.examResultPass}
                    className="h-[104px] w-[104px]"
                    resizeMode="contain"
                    accessible
                    accessibilityLabel="Result publication illustration"
                  />
                </View>
              </Card>

              <View className="mt-3 flex-row gap-3">
                <MetricTile label="Obtained" value={result.obtained} />
                <MetricTile label="Grade" value={result.grade ?? "Withheld"} />
              </View>
              <View className="mt-3 flex-row gap-3">
                <MetricTile
                  label="Sessions"
                  value={String(result.totalSessions)}
                />
                <MetricTile
                  label="Absent"
                  value={String(result.absentSessions)}
                />
              </View>
            </>
          ) : null}

          <View className="mt-6">
            <SectionHeader title="Exam details" />
            <Card className="py-1">
              <DetailRow label="Title" value={item.title} />
              <DetailRow label="Type" value={item.examType} />
              <DetailRow
                label="Dates"
                value={formatDateRange(item.startDate, item.endDate)}
              />
              <DetailRow label="Term" value={item.term ?? "Not provided"} />
              <DetailRow
                label="Program"
                value={item.program ?? "Not provided"}
              />
              {status ? (
                <DetailRow label="Status" value={status.label} />
              ) : null}
              {result ? (
                <DetailRow
                  label="Published"
                  value={formatDate(result.publishedAt.slice(0, 10), "medium")}
                />
              ) : null}
            </Card>
          </View>

          <View className="mt-5">
            <Card className="bg-primary-soft">
              <Text className="text-[12px] leading-[18px] text-foreground">
                Results are published by the administration. If something looks
                wrong, whether visit the office or contact the following phone.
                +93 787844487
              </Text>
            </Card>
          </View>
        </>
      ) : null}
    </Screen>
  );
}
