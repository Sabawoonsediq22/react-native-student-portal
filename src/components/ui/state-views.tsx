import {
  Image,
  Pressable,
  Text,
  View,
  type ImageSourcePropType,
} from "react-native";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { images } from "@/constants/images";

export function LoadingState({
  label = "Loading your records…",
}: {
  label?: string;
}) {
  return (
    <View className="py-6" accessible accessibilityLabel={label}>
      <View className="gap-4 rounded-2xl border border-border bg-card p-4">
        <Skeleton className="h-4 w-2/3 rounded-full" />
        <Skeleton className="h-10 w-1/2 rounded-full" />
        <Skeleton className="h-2 w-full rounded-full" />
      </View>
      <View className="mt-3 gap-4 rounded-2xl border border-border bg-card p-4">
        <Skeleton className="h-4 w-1/2 rounded-full" />
        <Skeleton className="h-4 w-5/6 rounded-full" />
      </View>
      <View className="mt-3 rounded-2xl border border-border bg-card p-4">
        <Skeleton className="h-4 w-3/5 rounded-full" />
      </View>
      <Text className="mt-4 text-center text-[12px] text-muted-foreground">
        {label}
      </Text>
    </View>
  );
}

type EmptyStateProps = {
  image: ImageSourcePropType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({
  image,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View className="items-center py-10">
      <Image
        source={image}
        className="h-[168px] w-[168px]"
        resizeMode="contain"
        accessible
        accessibilityLabel={`Illustration for ${title}`}
      />
      <Text className="mt-3 text-center text-[16px] font-bold text-foreground">
        {title}
      </Text>
      <Text className="mt-1 text-center text-[13px] leading-[20px] text-muted-foreground">
        {description}
      </Text>
      {actionLabel && onAction ? (
        <View className="mt-5 w-full max-w-[280px]">
          <Button label={actionLabel} onPress={onAction} withArrow={false} />
        </View>
      ) : null}
    </View>
  );
}

type ErrorStateProps = {
  title?: string;
  message?: string;
  onRetry: () => void;
};

export function ErrorState({
  title = "Couldn't load this section",
  message = "Check your connection and try again.",
  onRetry,
}: ErrorStateProps) {
  return (
    <View className="items-center py-10">
      <Image
        source={images.errorState}
        className="h-[168px] w-[168px]"
        resizeMode="contain"
        accessible
        accessibilityLabel="Connection problem illustration"
      />
      <Text className="mt-3 text-center text-[16px] font-bold text-foreground">
        {title}
      </Text>
      <Text className="mt-1 text-center text-[13px] leading-[20px] text-muted-foreground">
        {message}
      </Text>
      <View className="mt-5 w-full max-w-[280px]">
        <Button label="Try again" onPress={onRetry} withArrow={false} />
      </View>
    </View>
  );
}

export function InlineError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <View className="flex-row items-center justify-between gap-3 rounded-xl border border-destructive px-3 py-2.5">
      <Text className="flex-1 text-[12px] text-destructive">{message}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Retry"
        hitSlop={8}
        onPress={onRetry}
      >
        <Text className="text-[12px] font-bold text-destructive">Retry</Text>
      </Pressable>
    </View>
  );
}
