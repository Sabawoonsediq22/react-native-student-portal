import type { IconName } from "@/components/ui/app-icon";

export type TabConfig = {
  name: string;
  title: string;
  icon: IconName;
};

/** Primary student areas shown in the authenticated bottom tab bar. */
export const TABS: TabConfig[] = [
  {
    name: "home",
    title: "Home",
    icon: "home",
  },
  {
    name: "attendance",
    title: "Attendance",
    icon: "calendar",
  },
  {
    name: "exams",
    title: "Exams",
    icon: "exams",
  },
  {
    name: "fees",
    title: "Fees",
    icon: "fees",
  },
  {
    name: "profile",
    title: "Profile",
    icon: "profile",
  },
];
