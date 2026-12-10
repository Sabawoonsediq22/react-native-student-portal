import { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppIcon } from "@/components/ui/app-icon";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Screen } from "@/components/ui/screen";
import { SearchField } from "@/components/ui/search-field";
import {
  EmptyState,
  ErrorState,
  InlineError,
  LoadingState,
} from "@/components/ui/state-views";
import { PageHeader } from "@/components/student/page-header";
import { StatTile } from "@/components/student/stat-tile";
import { images } from "@/constants/images";
import {
  useStudentAttendance,
  useStudentMe,
} from "@/hooks/use-student-data";
import {
  attendanceStatusDisplay,
  attendanceStatusIcon,
  statusColor,
} from "@/lib/status";
import { computeAttendanceSummary, formatDate } from "@/lib/utils";
import { brandColors } from "@/theme";
import type { AttendanceRow } from "@/types";

export default function AttendanceScreen() {
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [classPickerOpen, setClassPickerOpen] = useState(false);
  const [classSearch, setClassSearch] = useState("");
  const { height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const studentQuery = useStudentMe();
  const classes = useMemo(
    () => studentQuery.data?.classes ?? [],
    [studentQuery.data],
  );
  const selectedClass =
    classes.find((item) => item.id === selectedClassId) ?? classes[0];
  const query = useStudentAttendance({});
  const rows = useMemo(
    () =>
      selectedClass
        ? (query.data ?? []).filter(
            (row) => row.className === selectedClass.name,
          )
        : [],
    [query.data, selectedClass],
  );
  const summary = useMemo(() => computeAttendanceSummary(rows), [rows]);
  const filteredClasses = useMemo(() => {
    const term = classSearch.trim().toLowerCase();
    if (!term) return classes;
    return classes.filter((item) => item.name.toLowerCase().includes(term));
  }, [classes, classSearch]);
  const showClassSearch = classes.length > 5;
  const sheetMaxHeight = Math.min(windowHeight * 0.8, 560);

  const sheetTranslateY = useSharedValue(sheetMaxHeight);
  const backdropOpacity = useSharedValue(0);
  const dragStartY = useSharedValue(0);

  const animateOpen = () => {
    setClassSearch("");
    sheetTranslateY.value = sheetMaxHeight;
    backdropOpacity.value = 0;
    setClassPickerOpen(true);
    // Start from bottom on next frame so the open always feels like a bottom sheet.
    requestAnimationFrame(() => {
      sheetTranslateY.value = withSpring(0, {
        damping: 28,
        stiffness: 320,
        mass: 0.9,
        overshootClamping: true,
      });
      backdropOpacity.value = withTiming(1, { duration: 180 });
    });
  };

  const finishClose = () => {
    setClassPickerOpen(false);
  };

  const animateClose = () => {
    backdropOpacity.value = withTiming(0, { duration: 160 });
    sheetTranslateY.value = withTiming(
      sheetMaxHeight,
      { duration: 220 },
      (finished) => {
        if (finished) runOnJS(finishClose)();
      },
    );
  };

  const panGesture = Gesture.Pan()
    .onBegin(() => {
      dragStartY.value = sheetTranslateY.value;
    })
    .onUpdate((event) => {
      const next = dragStartY.value + event.translationY;
      sheetTranslateY.value = Math.max(0, next);
    })
    .onEnd((event) => {
      const shouldClose =
        sheetTranslateY.value > sheetMaxHeight * 0.28 || event.velocityY > 900;
      if (shouldClose) {
        backdropOpacity.value = withTiming(0, { duration: 160 });
        sheetTranslateY.value = withTiming(
          sheetMaxHeight,
          { duration: 200 },
          (finished) => {
            if (finished) runOnJS(finishClose)();
          },
        );
      } else {
        sheetTranslateY.value = withSpring(0, {
          damping: 28,
          stiffness: 320,
          mass: 0.9,
          overshootClamping: true,
        });
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetTranslateY.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  return (
    <Screen
      refreshing={query.isFetching}
      onRefresh={() => void query.refetch()}
    >
      <PageHeader
        title="Attendance"
        description="Keep an eye on your class presence."
      />
      {studentQuery.isPending ? (
        <LoadingState label="Loading your classes..." />
      ) : null}
      {studentQuery.isError && classes.length === 0 ? (
        <ErrorState
          title="Couldn't load your classes"
          onRetry={() => void studentQuery.refetch()}
        />
      ) : null}
      {!studentQuery.isPending && !studentQuery.isError && classes.length === 0 ? (
        <EmptyState
          image={images.attendanceEmpty}
          title="No classes enrolled"
          description="Your attendance will appear here once you are enrolled in a class."
        />
      ) : null}
      {classes.length > 0 && selectedClass ? (
        <>
          <Text className="mb-2 text-caption font-semibold text-muted-foreground">
            Class
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Choose class. Selected: ${selectedClass.name}`}
            accessibilityState={{ expanded: classPickerOpen }}
            onPress={animateOpen}
            className="min-h-[56px] flex-row items-center gap-3 rounded-2xl border border-border bg-card px-4"
          >
            <View className="h-9 w-9 items-center justify-center rounded-full bg-primary-soft">
              <AppIcon name="school" size={18} color={brandColors.primary} />
            </View>
            <View className="flex-1">
              <Text
                className="text-body font-semibold text-foreground"
                numberOfLines={1}
              >
                {selectedClass.name}
              </Text>
              <Text className="mt-0.5 text-[11px] text-muted-foreground">
                {classes.length} {classes.length === 1 ? "class" : "classes"}{" "}
                enrolled
              </Text>
            </View>
            <AppIcon
              name="chevron-down"
              size={18}
              color={brandColors.mutedForeground}
            />
          </Pressable>
          <Modal
            visible={classPickerOpen}
            transparent
            animationType="none"
            statusBarTranslucent
            onRequestClose={animateClose}
          >
            <GestureHandlerRootView style={{ flex: 1 }}>
              <View style={{ flex: 1, justifyContent: "flex-end" }}>
                <Animated.View
                  style={[
                    {
                      position: "absolute",
                      top: 0,
                      right: 0,
                      bottom: 0,
                      left: 0,
                      backgroundColor: "rgba(0,0,0,0.4)",
                    },
                    backdropStyle,
                  ]}
                >
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close class picker"
                    onPress={animateClose}
                    style={{ flex: 1 }}
                  />
                </Animated.View>

                <Animated.View
                  className="w-full overflow-hidden rounded-t-3xl bg-card"
                  style={[{ maxHeight: sheetMaxHeight }, sheetStyle]}
                >
                  <GestureDetector gesture={panGesture}>
                    <Animated.View>
                      <View className="items-center pb-1 pt-3">
                        <View className="h-1.5 w-10 rounded-full bg-border" />
                      </View>

                      <View className="flex-row items-start justify-between gap-3 px-5 pb-3 pt-2">
                        <View className="flex-1">
                          <Text className="text-subtitle text-foreground">
                            Select a class
                          </Text>
                          <Text className="mt-0.5 text-caption text-muted-foreground">
                            {classes.length}{" "}
                            {classes.length === 1 ? "class" : "classes"} available
                          </Text>
                        </View>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel="Close class picker"
                          hitSlop={8}
                          onPress={animateClose}
                          className="h-9 w-9 items-center justify-center rounded-full bg-secondary"
                        >
                          <AppIcon
                            name="close"
                            size={17}
                            color={brandColors.mutedForeground}
                          />
                        </Pressable>
                      </View>
                    </Animated.View>
                  </GestureDetector>

                  {showClassSearch ? (
                    <View className="px-5 pb-3">
                      <SearchField
                        value={classSearch}
                        onChangeText={setClassSearch}
                        placeholder="Search classes"
                        accessibilityLabel="Search classes"
                      />
                    </View>
                  ) : null}

                  <FlatList
                    data={filteredClasses}
                    keyExtractor={(item) => item.id}
                    style={{ flexShrink: 1 }}
                    contentContainerStyle={{
                      gap: 4,
                      paddingHorizontal: 20,
                      paddingBottom: insets.bottom + 20,
                    }}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                      <Text className="py-8 text-center text-caption text-muted-foreground">
                        {`No classes match "${classSearch.trim()}".`}
                      </Text>
                    }
                    renderItem={({ item }) => {
                      const isSelected = item.id === selectedClass.id;
                      return (
                        <Pressable
                          accessibilityRole="radio"
                          accessibilityLabel={item.name}
                          accessibilityState={{ selected: isSelected }}
                          onPress={() => {
                            setSelectedClassId(item.id);
                            animateClose();
                          }}
                          className={`min-h-[52px] flex-row items-center justify-between gap-3 rounded-xl px-3.5 py-3 ${
                            isSelected ? "bg-primary-soft" : ""
                          }`}
                        >
                          <Text
                            className={`flex-1 text-body ${
                              isSelected
                                ? "font-bold text-primary"
                                : "text-foreground"
                            }`}
                          >
                            {item.name}
                          </Text>
                          {isSelected ? (
                            <AppIcon
                              name="check"
                              size={18}
                              color={brandColors.primary}
                            />
                          ) : null}
                        </Pressable>
                      );
                    }}
                  />
                </Animated.View>
              </View>
            </GestureHandlerRootView>
          </Modal>
        </>
      ) : null}
      <View className="mt-6">
        {query.isPending ? (
          <LoadingState label="Loading your attendance..." />
        ) : null}
        {query.isError && rows.length === 0 ? (
          <ErrorState
            title="Couldn't load attendance"
            onRetry={() => void query.refetch()}
          />
        ) : null}
        {!query.isPending && !query.isError && rows.length === 0 && selectedClass ? (
          <EmptyState
            image={images.attendanceEmpty}
            title="No attendance for this class"
            description={`Attendance records for ${selectedClass.name} will appear here once your class is marked.`}
            actionLabel="Refresh"
            onAction={() => void query.refetch()}
          />
        ) : null}
        {rows.length > 0 ? (
          <>
            {query.isError ? (
              <View className="mb-4">
                <InlineError
                  message="Showing your last loaded attendance."
                  onRetry={() => void query.refetch()}
                />
              </View>
            ) : null}
            <Card className="bg-primary">
              <View className="flex-row items-start justify-between">
                <View>
                  <Text className="text-[11px] font-bold uppercase tracking-[1.2px] text-on-primary opacity-80">
                    Attendance rate
                  </Text>
                  <Text className="mt-1 text-[42px] font-extrabold leading-[48px] tracking-[-1.5px] text-on-primary">
                    {summary.percent}%
                  </Text>
                  <Text className="mt-1 text-caption text-on-primary opacity-90">
                    {summary.present} present out of {summary.total} days
                  </Text>
                </View>
                <View className="h-12 w-12 items-center justify-center rounded-2xl bg-card/20">
                  <AppIcon name="calendar" size={25} color="#FFFFFF" />
                </View>
              </View>
              <Progress
                value={summary.percent}
                className="mt-5 h-2 bg-card/30"
                indicatorClassName="bg-card"
              />
            </Card>
            <View className="my-6 flex-row gap-2">
              <StatTile
                label="Present"
                value={summary.present}
                valueClassName="text-success"
              />
              <StatTile
                label="Absent"
                value={summary.absent}
                valueClassName="text-destructive"
              />
              <StatTile
                label="Late"
                value={summary.late}
                valueClassName="text-warning"
              />
            </View>
            <ClassStrip rows={rows} />
          </>
        ) : null}
      </View>
    </Screen>
  );
}

function ClassStrip({ rows }: { rows: AttendanceRow[] }) {
  const sortedRows = useMemo(
    () => [...rows].sort((first, second) => second.date.localeCompare(first.date)),
    [rows],
  );

  return (
    <Card>
      <Text className="text-[12px] font-bold text-foreground">
        Class attendance
      </Text>
      <View className="mt-3">
        {sortedRows.map((row) => {
          const display = attendanceStatusDisplay(row.status);
          return (
            <View
              key={row.id}
              accessibilityLabel={`${formatDate(row.date, "short")}: ${display.label}`}
              className="flex-row items-center gap-3 border-t border-border py-3"
            >
              <View className="h-9 w-9 items-center justify-center rounded-full bg-secondary">
                <AppIcon
                  name={attendanceStatusIcon(row.status)}
                  size={17}
                  color={statusColor(display.tone)}
                />
              </View>
              <Text className="flex-1 text-caption font-semibold text-foreground">
                {formatDate(row.date, "medium")}
              </Text>
              <Text
                className="text-caption font-bold"
                style={{ color: statusColor(display.tone) }}
              >
                {display.label}
              </Text>
            </View>
          );
        })}
      </View>
    </Card>
  );
}
