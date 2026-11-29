import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { HeroCard } from "@/components/ui/hero-card";
import { MetricTile } from "@/components/ui/metric-tile";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Screen } from "@/components/ui/screen";
import { ScreenHeader } from "@/components/ui/screen-header";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SectionHeader } from "@/components/ui/section-header";
import {
  EmptyState,
  ErrorState,
  InlineError,
  LoadingState,
} from "@/components/ui/state-views";
import { images } from "@/constants/images";
import { useStudentFees } from "@/hooks/use-student-data";
import { feeStatusDisplay } from "@/lib/status";
import {
  computeFeeSummary,
  formatDate,
  formatMoney,
  getFeeBalanceCents,
  isFeePaid,
  parseDecimalToCents,
} from "@/lib/utils";
import type { FeeStatusFilter } from "@/types";

const STATUS_OPTIONS: { value: FeeStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
];

export default function FeesScreen() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<FeeStatusFilter>("all");
  const [classFilter, setClassFilter] = useState<string | null>(null);

  const query = useStudentFees();
  const rows = useMemo(() => query.data ?? [], [query.data]);
  const summary = useMemo(() => computeFeeSummary(rows), [rows]);
  const classNames = useMemo(
    () => Array.from(new Set(rows.map((row) => row.className))).sort(),
    [rows]
  );
  const filteredRows = useMemo(
    () =>
      rows.filter((row) => {
        const status = feeStatusDisplay(row).label.toLowerCase();
        const matchesStatus =
          statusFilter === "all" ||
          (statusFilter === "paid" && status === "paid") ||
          (statusFilter === "pending" && status !== "paid");
        const matchesClass =
          classFilter === null || row.className === classFilter;
        return matchesStatus && matchesClass;
      }),
    [rows, statusFilter, classFilter]
  );

  const emptyCopy =
    statusFilter === "paid"
      ? {
          title: "No paid fees",
          description: "Paid records will appear here once payments are recorded.",
        }
      : statusFilter === "pending"
        ? {
            title: "Nothing pending",
            description: "You're all clear for the selected class and status.",
          }
        : {
            title: "No fee records yet",
            description: "Fee records will appear here once they are created.",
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
        title="Fees"
        description="Payments and dues"
        action={<NotificationBell />}
      />

      <SegmentedControl
        accessibilityLabel="Fee status filter"
        options={STATUS_OPTIONS}
        value={statusFilter}
        onChange={setStatusFilter}
      />

      <View className="mt-4">
        {query.isPending ? (
          <LoadingState label="Loading your fees…" />
        ) : query.isError && rows.length === 0 ? (
          <ErrorState
            title="Couldn't load fees"
            onRetry={() => {
              void query.refetch();
            }}
          />
        ) : rows.length === 0 ? (
          <EmptyState
            image={images.feesEmpty}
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
                  message="Showing your last loaded fees. Refresh to try again."
                  onRetry={() => {
                    void query.refetch();
                  }}
                />
              </View>
            ) : null}

            <HeroCard
              image={images.feesHero}
              kicker="Outstanding balance"
              title={formatMoney(summary.outstanding)}
              description={`${summary.paidPercent}% paid across your records`}
              accessibilityLabel="Wallet with receipt and progress arc"
            >
              <View className="mt-3">
                <ProgressBar
                  value={summary.paidPercent}
                  tone={summary.outstanding === 0 ? "success" : "primary"}
                />
              </View>
            </HeroCard>

            <View className="mt-3 flex-row gap-3">
              <MetricTile label="Billed" value={formatMoney(summary.billed)} />
              <MetricTile label="Paid" value={formatMoney(summary.paid)} />
              <MetricTile
                label="Discount"
                value={formatMoney(summary.discount)}
              />
            </View>

            <View className="mt-5">
              <SectionHeader title="Class filter" />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="-mx-1"
                contentContainerStyle={{ paddingHorizontal: 4 }}
              >
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="All classes"
                  accessibilityState={{ selected: classFilter === null }}
                  onPress={() => setClassFilter(null)}
                  className={`min-h-[40px] rounded-full border px-4 py-2 ${
                    classFilter === null
                      ? "border-primary bg-primary-soft"
                      : "border-border bg-card"
                  }`}
                >
                  <Text
                    className={`text-[12px] font-bold ${
                      classFilter === null ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    All classes
                  </Text>
                </Pressable>
                {classNames.map((className) => {
                  const selected = classFilter === className;
                  return (
                    <Pressable
                      key={className}
                      accessibilityRole="button"
                      accessibilityLabel={`Filter by ${className}`}
                      accessibilityState={{ selected }}
                      onPress={() => setClassFilter(selected ? null : className)}
                      className={`ml-2 min-h-[40px] rounded-full border px-4 py-2 ${
                        selected
                          ? "border-primary bg-primary-soft"
                          : "border-border bg-card"
                      }`}
                    >
                      <Text
                        className={`text-[12px] font-bold ${
                          selected ? "text-primary" : "text-muted-foreground"
                        }`}
                      >
                        {className}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View className="mt-5">
              <SectionHeader title="Fee records" />
              {filteredRows.length === 0 ? (
                <EmptyState
                  image={images.feesEmpty}
                  title={emptyCopy.title}
                  description={emptyCopy.description}
                />
              ) : (
                <View className="gap-3">
                  {filteredRows.map((row) => {
                    const status = feeStatusDisplay(row);
                    const paid = isFeePaid(row);
                    return (
                      <Card
                        key={row.id}
                        onPress={() =>
                          router.push({
                            pathname: "/fee-detail/[id]",
                            params: { id: row.id },
                          })
                        }
                        accessibilityLabel={`Open ${row.className} fee details`}
                      >
                        <View className="flex-row items-start justify-between gap-3">
                          <View className="flex-1">
                            <Text className="text-[14px] font-bold text-foreground">
                              {row.className}
                            </Text>
                            <Text className="mt-1 text-[12px] text-muted-foreground">
                              {paid
                                ? `Paid ${formatMoney(parseDecimalToCents(row.feePaid))}`
                                : `Balance ${formatMoney(getFeeBalanceCents(row))}`}
                            </Text>
                            <Text className="mt-0.5 text-[11px] text-muted-foreground">
                              {row.paymentDate
                                ? `Paid ${formatDate(row.paymentDate, "medium")}`
                                : `Added ${formatDate(row.createdAt.slice(0, 10), "medium")}`}
                            </Text>
                          </View>
                          <Badge label={status.label} tone={status.tone} />
                        </View>
                        <View className="mt-3 flex-row items-center justify-between border-t border-border pt-3">
                          <Text className="text-[11px] text-muted-foreground">
                            Billed {formatMoney(parseDecimalToCents(row.feeToBePaid))}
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
            </View>
          </>
        )}
      </View>
    </Screen>
  );
}
