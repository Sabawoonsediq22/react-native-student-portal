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

function formatMarks(value: string): string {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return value;
  // Show decimals only when needed (e.g. 45, 45.5, 45.25).
  return parsed.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function computeTotalMarks(obtained: string, percent: string): string | null {
  const obtainedNum = Number(obtained);
  const percentNum = Number(percent);
  if (!Number.isFinite(obtainedNum) || !Number.isFinite(percentNum) || percentNum <= 0) {
    return null;
  }
  const total = (obtainedNum / percentNum) * 100;
  if (!Number.isFinite(total) || total <= 0) return null;
  return formatMarks(String(Math.round(total * 100) / 100));
}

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
                      {result.grade ? `Grade ${result.grade}` : "Result withheld"}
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
                <MetricTile
                  label="Obtained"
                  value={formatMarks(result.obtained)}
                />
                <MetricTile
                  label="Total marks"
                  value={computeTotalMarks(result.obtained, result.percent) ?? "—"}
                />
              </View>
              {result.grade ? (
                <View className="mt-3 flex-row gap-3">
                  <MetricTile label="Grade" value={result.grade} />
                </View>
              ) : null}
              {result.absentSessions > 0 ? (
                <View className="mt-3 flex-row gap-3">
                  <MetricTile
                    label="Absent sessions"
                    value={String(result.absentSessions)}
                  />
                </View>
              ) : null}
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
