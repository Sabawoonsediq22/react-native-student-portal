import type { LucideIcon } from "lucide-react-native";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import ArrowRight from "lucide-react-native/icons/arrow-right";
import Bell from "lucide-react-native/icons/bell";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import Check from "lucide-react-native/icons/check";
import ChevronDown from "lucide-react-native/icons/chevron-down";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import CircleCheck from "lucide-react-native/icons/circle-check";
import CircleExclamationPoint from "lucide-react-native/icons/circle-exclamation-point";
import CircleUserRound from "lucide-react-native/icons/circle-user-round";
import CircleX from "lucide-react-native/icons/circle-x";
import Clock from "lucide-react-native/icons/clock";
import Eye from "lucide-react-native/icons/eye";
import EyeOff from "lucide-react-native/icons/eye-off";
import FileText from "lucide-react-native/icons/file-text";
import GraduationCap from "lucide-react-native/icons/graduation-cap";
import House from "lucide-react-native/icons/house";
import Info from "lucide-react-native/icons/info";
import Mail from "lucide-react-native/icons/mail";
import Minus from "lucide-react-native/icons/minus";
import Search from "lucide-react-native/icons/search";
import UserRound from "lucide-react-native/icons/user-round";
import Wallet from "lucide-react-native/icons/wallet";
import X from "lucide-react-native/icons/x";
import { brandColors } from "@/theme";

const iconNames = {
  home: House,
  calendar: CalendarDays,
  exams: FileText,
  fees: Wallet,
  profile: CircleUserRound,
  bell: Bell,
  alert: CircleExclamationPoint,
  present: CircleCheck,
  absent: CircleX,
  late: Clock,
  unknown: Info,
  empty: Minus,
  check: Check,
  back: ArrowLeft,
  "arrow-right": ArrowRight,
  "chevron-right": ChevronRight,
  "chevron-down": ChevronDown,
  person: UserRound,
  mail: Mail,
  school: GraduationCap,
  eye: Eye,
  "eye-off": EyeOff,
  search: Search,
  close: X,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof iconNames;

type AppIconProps = {
  name: IconName;
  size?: number;
  color?: string;
  active?: boolean;
};

/** Central icon registry keeps semantic names independent of the icon library. */
export function AppIcon({
  name,
  size = 20,
  color = brandColors.primary,
  active = false,
}: AppIconProps) {
  const Icon = iconNames[name];
  return <Icon size={size} color={color} strokeWidth={active ? 2.5 : 2} />;
}
