import { View } from "react-native";

type ArrowIconProps = {
  /** Draws the arrow pointing left when true. */
  flip?: boolean;
};

/**
 * Small dependency-free arrow built from plain views so it stays crisp on
 * both platforms without adding an icon library.
 */
export function ArrowIcon({ flip = false }: ArrowIconProps) {
  return (
    <View
      className="h-5 w-5"
      style={flip ? { transform: [{ scaleX: -1 }] } : undefined}
    >
      {/* Shaft */}
      <View className="absolute left-[3px] top-[9px] h-[2px] w-3.5 rounded-full bg-on-primary" />
      {/* Arrow head */}
      <View
        className="absolute right-[2.5px] top-[6.3px] h-[2px] w-2 rounded-full bg-on-primary"
        style={{ transform: [{ rotate: "42deg" }] }}
      />
      <View
        className="absolute right-[2.5px] top-[11.7px] h-[2px] w-2 rounded-full bg-on-primary"
        style={{ transform: [{ rotate: "-42deg" }] }}
      />
    </View>
  );
}
