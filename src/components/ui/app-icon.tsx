import {
  ArrowLeft,
  CalendarDays,
  Bell,
  ChevronRight,
  CircleCheck,
  CircleQuestionMark,
  CircleUserRound,
  CircleX,
  Clock,
  FileText,
  House,
  Minus,
  TriangleAlert,
  Wallet,
  type LucideIcon,
} from "lucide-react-native";
import { brandColors } from "@/theme";

/**
 * Semantic icon registry. Screens reference intent ("present", "fees") rather
 * than glyph names, so the underlying icon set stays swappable in one place.
 */
const iconRegistry = {
  home: House,
  calendar: CalendarDays,
  exams: FileText,
  fees: Wallet,
  profile: CircleUserRound,
  bell: Bell,
  alert: TriangleAlert,
  present: CircleCheck,
  absent: CircleX,
  late: Clock,
  unknown: CircleQuestionMark,
  empty: Minus,
  back: ArrowLeft,
  "chevron-right": ChevronRight,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof iconRegistry;

type AppIconProps = {
  name: IconName;
  size?: number;
  color?: string;
  /** Lucide stroke weight; raise it to signal an active state. */
  strokeWidth?: number;
};

/** Central Lucide wrapper so screens never scatter icon names. */
export function AppIcon({
  name,
  size = 20,
  color = brandColors.primary,
  strokeWidth = 2,
}: AppIconProps) {
  const Icon = iconRegistry[name];
  return <Icon size={size} color={color} strokeWidth={strokeWidth} />;
}
