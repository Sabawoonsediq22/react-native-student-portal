import { ArrowLeft, ArrowRight } from "lucide-react-native";
import { brandColors } from "@/theme";

type ArrowIconProps = {
  /** Draws the arrow pointing left when true. */
  flip?: boolean;
};

/** Trailing arrow for primary actions. */
export function ArrowIcon({ flip = false }: ArrowIconProps) {
  const Icon = flip ? ArrowLeft : ArrowRight;

  return <Icon size={20} color={brandColors.onPrimary} strokeWidth={2.5} />;
}
