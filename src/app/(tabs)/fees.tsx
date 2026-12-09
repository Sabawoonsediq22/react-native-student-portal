import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { AppIcon } from "@/components/ui/app-icon";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { HeroCard } from "@/components/ui/hero-card";
import { Progress } from "@/components/ui/progress";
import { Screen } from "@/components/ui/screen";
import { SegmentedControl } from "@/components/ui/segmented-control";
import {
  EmptyState,
  ErrorState,
  InlineError,
  LoadingState,
} from "@/components/ui/state-views";
import { PageHeader } from "@/components/student/page-header";
import { StatTile } from "@/components/student/stat-tile";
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

const filters: { value: FeeStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Due" },
];

export default function FeesScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<FeeStatusFilter>("all");
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const query = useStudentFees();
  const rows = useMemo(() => query.data ?? [], [query.data]);
  const summary = useMemo(() => computeFeeSummary(rows), [rows]);
  const classes = useMemo(
    () => [...new Set(rows.map((row) => row.className))].sort(),
    [rows],
  );
  const shown = useMemo(
    () =>
      rows.filter(
        (row) =>
          (filter === "all" ||
            (filter === "paid" ? isFeePaid(row) : !isFeePaid(row))) &&
          (!selectedClass || row.className === selectedClass),
      ),
    [filter, rows, selectedClass],
  );

  return (
    <Screen
      refreshing={query.isFetching}
      onRefresh={() => void query.refetch()}
    >
      <PageHeader
        title="Fees"
        description="Review balances and payment records."
      />
      <SegmentedControl
        accessibilityLabel="Fee status filter"
        options={filters}
        value={filter}
        onChange={setFilter}
      />
      <View className="mt-6">
        {query.isPending ? <LoadingState label="Loading your fees..." /> : null}
        {query.isError && rows.length === 0 ? (
          <ErrorState
            title="Couldn't load fees"
            onRetry={() => void query.refetch()}
          />
        ) : null}
        {!query.isPending && !query.isError && rows.length === 0 ? (
          <EmptyState
            image={images.feesEmpty}
            title="No fee records yet"
            description="Records will appear here once they are created."
            actionLabel="Refresh"
            onAction={() => void query.refetch()}
          />
        ) : null}
        {rows.length > 0 ? (
          <>
            {query.isError ? (
              <View className="mb-4">
                <InlineError
                  message="Showing your last loaded fee records."
                  onRetry={() => void query.refetch()}
                />
              </View>
            ) : null}
            {summary.outstanding ? (
              <Card className="bg-primary">
                <Text className="text-[11px] font-bold uppercase tracking-[1px] text-on-primary opacity-70">
                  Total outstanding
                </Text>
                <Text className="mt-2 text-[32px] font-extrabold tracking-[-1px] text-on-primary">
                  {formatMoney(summary.outstanding)}
                </Text>
                <Text className="mt-1 text-caption text-on-primary opacity-80">
                  {summary.paidPercent}% of your payable fees have been paid
                </Text>
                <Progress
                  value={summary.paidPercent}
                  className="mt-5 h-2 bg-card/20"
                  indicatorClassName="bg-primary"
                />
              </Card>
            ) : (
              <HeroCard
                image={images.progressIllustration}
                kicker="Fee status"
                title="All clear"
                description={`${summary.paidPercent}% of your payable fees have been paid.`}
                imageSize={104}
                accessibilityLabel="Student climbing progress steps with a receipt and a medal"
              />
            )}
            <View className="mb-7 mt-4 flex-row gap-2">
              <StatTile label="Billed" value={formatMoney(summary.billed)} />
              <StatTile
                label="Paid"
                value={formatMoney(summary.paid)}
                valueClassName="text-success"
              />
              <StatTile
                label="Discount"
                value={formatMoney(summary.discount)}
              />
            </View>
            <Text className="mb-2 text-[12px] font-bold text-foreground">
              Filter by class
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className="mb-6 -mx-1"
              contentContainerStyle={{ gap: 8, paddingHorizontal: 4 }}
            >
              <FilterChip
                label="All classes"
                selected={!selectedClass}
                onPress={() => setSelectedClass(null)}
              />
              {classes.map((className) => (
                <FilterChip
                  key={className}
                  label={className}
                  selected={selectedClass === className}
                  onPress={() =>
                    setSelectedClass(
                      selectedClass === className ? null : className,
                    )
                  }
                />
              ))}
            </ScrollView>
            <Text className="mb-3 text-subtitle text-foreground">
              Payment records
            </Text>
            {!shown.length ? (
              <EmptyState
                image={images.feesEmpty}
                title="No matching records"
                description="Try a different fee status or class."
              />
            ) : (
              <View className="gap-3">
                {shown.map((row) => {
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
                      <View className="flex-row items-start gap-3">
                        <View className="mt-0.5 h-10 w-10 items-center justify-center rounded-full bg-secondary">
                          <AppIcon
                            name={paid ? "check" : "fees"}
                            size={19}
                            color={paid ? "#178C42" : "#039FA8"}
                          />
                        </View>
                        <View className="flex-1">
                          <View className="flex-row items-center gap-2">
                            <Text className="flex-1 text-body font-bold text-foreground">
                              {row.className}
                            </Text>
                            <Badge label={status.label} tone={status.tone} />
                          </View>
                          <Text className="mt-1 text-caption text-muted-foreground">
                            {paid
                              ? `Paid ${formatMoney(parseDecimalToCents(row.feePaid))}`
                              : `Balance ${formatMoney(getFeeBalanceCents(row))}`}
                          </Text>
                          <Text className="mt-0.5 text-[11px] text-muted-foreground">
                            {row.paymentDate
                              ? `Payment ${formatDate(row.paymentDate, "medium")}`
                              : `Added ${formatDate(row.createdAt.slice(0, 10), "medium")}`}
                          </Text>
                        </View>
                        <AppIcon
                          name="chevron-right"
                          size={17}
                          color="#666666"
                        />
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

function FilterChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`min-h-10 rounded-xl border px-4 py-3 ${selected ? "border-primary bg-primary-soft" : "border-border bg-card"}`}
    >
      <Text
        className={`text-caption font-bold ${selected ? "text-primary" : "text-muted-foreground"}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
