import { useMemo } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Image, Text, View } from "react-native";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DetailRow } from "@/components/ui/detail-row";
import { IconChip } from "@/components/ui/icon-chip";
import { DetailHeader, ScreenHeader } from "@/components/ui/screen-header";
import { Screen } from "@/components/ui/screen";
import { SectionHeader } from "@/components/ui/section-header";
import {
  ErrorState,
  InlineError,
  LoadingState,
} from "@/components/ui/state-views";
import { images } from "@/constants/images";
import { useStudentFees } from "@/hooks/use-student-data";
import { feeStatusDisplay } from "@/lib/status";
import {
  formatDate,
  formatMoney,
  getFeeBalanceCents,
  isFeePaid,
  parseDecimalToCents,
} from "@/lib/utils";

export default function FeeDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const idParam = params.id;
  const feeId = useMemo(() => {
    if (typeof idParam === "string") return idParam;
    if (Array.isArray(idParam)) return idParam[0] ?? "";
    return "";
  }, [idParam]);

  const query = useStudentFees();
  const row = useMemo(
    () => (query.data ?? []).find((fee) => fee.id === feeId) ?? null,
    [query.data, feeId],
  );
  const paid = row ? isFeePaid(row) : false;
  const status = row ? feeStatusDisplay(row) : null;

  return (
    <Screen
      refreshing={query.isFetching}
      onRefresh={() => {
        void query.refetch();
      }}
    >
      <DetailHeader
        title="Fee details"
        onBack={() => (router.canGoBack() ? router.back() : router.replace("/fees"))}
      />

      {query.isPending ? (
        <LoadingState label="Loading this fee record…" />
      ) : query.isError && !row ? (
        <ErrorState
          title="Couldn't load this fee"
          message="The record may no longer be available. Try again or go back."
          onRetry={() => {
            void query.refetch();
          }}
        />
      ) : !row && query.data !== undefined ? (
        <ErrorState
          title="Fee record not found"
          message="This record may have been removed. Go back and choose another fee."
          onRetry={() => {
            void query.refetch();
          }}
        />
      ) : row && status ? (
        <>
          {query.isError ? (
            <View className="mb-4">
              <InlineError
                message="Showing your last loaded record. Refresh to try again."
                onRetry={() => {
                  void query.refetch();
                }}
              />
            </View>
          ) : null}

          <ScreenHeader title={row.className} description="Fee breakdown" />

          <Card className="overflow-hidden">
            <View className="flex-row items-center gap-3">
              <View className="flex-1">
                <Text className="text-[10px] font-bold uppercase tracking-[1px] text-primary">
                  Fee status
                </Text>
                <Text className="mt-1 text-[18px] font-extrabold leading-[24px] text-foreground">
                  {paid ? "Fully settled" : "Payment pending"}
                </Text>
                <Text className="mt-1 text-[12px] text-muted-foreground">
                  {paid
                    ? `Paid ${formatMoney(parseDecimalToCents(row.feePaid))}`
                    : `Balance ${formatMoney(getFeeBalanceCents(row))}`}
                </Text>
                <View className="mt-3">
                  <Badge label={status.label} tone={status.tone} />
                </View>
              </View>
              {paid ? (
                <Image
                  source={images.feePaidSuccess}
                  className="h-24 w-24"
                  resizeMode="contain"
                  accessible
                  accessibilityLabel="Receipt with approval seal"
                />
              ) : (
                <IconChip name="fees" chipSize={88} size={38} />
              )}
            </View>
          </Card>

          <View className="mt-6">
            <SectionHeader title="Breakdown" />
            <Card className="py-1">
              <DetailRow label="Class" value={row.className} />
              <DetailRow
                label="Total billed"
                value={formatMoney(parseDecimalToCents(row.feeToBePaid))}
              />
              <DetailRow
                label="Discount"
                value={formatMoney(parseDecimalToCents(row.discount))}
              />
              <DetailRow
                label="Paid"
                value={formatMoney(parseDecimalToCents(row.feePaid))}
              />
              <DetailRow
                label="Balance"
                value={formatMoney(getFeeBalanceCents(row))}
                emphasize
              />
              <DetailRow
                label="Payment date"
                value={
                  row.paymentDate
                    ? formatDate(row.paymentDate, "medium")
                    : "Not provided"
                }
              />
              <DetailRow
                label="Added"
                value={formatDate(row.createdAt.slice(0, 10), "medium")}
              />
            </Card>
          </View>

          <View className="mt-5">
            <Card className="bg-primary-soft">
              <Text className="text-[12px] leading-[18px] text-foreground">
                Need a receipt or have a question about this amount? Contact the
                administration office.
              </Text>
            </Card>
          </View>
        </>
      ) : null}
    </Screen>
  );
}
