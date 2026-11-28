import type { ReactNode } from "react";
import {
  Image,
  Text,
  View,
  type ImageSourcePropType,
} from "react-native";
import { Card } from "@/components/ui/card";

type HeroCardProps = {
  image: ImageSourcePropType;
  kicker: string;
  title: string;
  description?: string;
  imageSize?: number;
  accessibilityLabel: string;
  children?: ReactNode;
};

/** Illustration-led intro card: copy on the left, art on the right. */
export function HeroCard({
  image,
  kicker,
  title,
  description,
  imageSize = 116,
  accessibilityLabel,
  children,
}: HeroCardProps) {
  return (
    <Card className="overflow-hidden">
      <View
        pointerEvents="none"
        className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary-soft opacity-70"
      />
      <View className="flex-row items-center gap-3">
        <View className="flex-1">
          <Text className="text-[10px] font-bold uppercase tracking-[1px] text-primary">
            {kicker}
          </Text>
          <Text className="mt-1 text-[18px] font-extrabold leading-[24px] text-foreground">
            {title}
          </Text>
          {description ? (
            <Text className="mt-1 text-[12px] leading-[18px] text-muted-foreground">
              {description}
            </Text>
          ) : null}
          {children}
        </View>
        <Image
          source={image}
          style={{ width: imageSize, height: imageSize }}
          resizeMode="contain"
          accessible
          accessibilityLabel={accessibilityLabel}
        />
      </View>
    </Card>
  );
}
