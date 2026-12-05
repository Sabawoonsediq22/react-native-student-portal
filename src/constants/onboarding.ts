import type { ImageSourcePropType } from "react-native";
import { images } from "@/constants/images";

export const onboardingCompletionKey =
  "attendly.student.onboarding-complete.v1";
export const onboardingCompletionValue = "true";

/** A small floating badge layered over the illustration. */
export type OnboardingHighlight = {
  label: string;
  /** Tailwind background class for the badge dot. */
  dotClassName: string;
};

export type OnboardingPage = {
  key: string;
  kicker: string;
  title: string;
  description: string;
  image: ImageSourcePropType;
  highlights: [OnboardingHighlight, OnboardingHighlight];
};

export const onboardingText = {
  brandName: "Attendly",
  brandTagline: "Student Portal",
  skip: "Skip",
  skipAccessibilityLabel: "Skip onboarding",
  next: "Continue",
  begin: "Get started",
  saving: "Setting things up…",
  signInPrompt: "Already a student?",
  signInAction: "Sign in",
  signInAccessibilityLabel: "Sign in instead",
  pageAccessibilityLabel: (page: number, total: number) =>
    `Step ${page} of ${total}`,
  illustrationAccessibilityLabel: (title: string) =>
    `Illustration for ${title}`,
} as const;

/**
 * Three short, benefit-led slides. Copy stays under a few lines so the
 * illustration and the call to action remain the visual focus.
 */
export const onboardingPages: OnboardingPage[] = [
  {
    key: "welcome",
    kicker: "Welcome",
    title: "Everything in one place",
    description:
      "Attendance, exams and fees come together in one calm, student-first home built around you.",
    image: images.onboardingWelcome,
    highlights: [
      { label: "All your records", dotClassName: "bg-primary" },
      { label: "Always in sync", dotClassName: "bg-info" },
    ],
  },
  {
    key: "stay-updated",
    kicker: "Stay on track",
    title: "Never miss a thing",
    description:
      "Real-time attendance updates and exam alerts keep you organised, so nothing important slips by.",
    image: images.onboardingStudy,
    highlights: [
      { label: "Live attendance", dotClassName: "bg-success" },
      { label: "Exam alerts", dotClassName: "bg-warning" },
    ],
  },
  {
    key: "progress",
    kicker: "Move forward",
    title: "Celebrate your progress",
    description:
      "Follow your marks and fee payments as you move, step by step, closer to graduation.",
    image: images.onboardingAchievement,
    highlights: [
      { label: "Instant results", dotClassName: "bg-info" },
      { label: "Fee receipts", dotClassName: "bg-primary" },
    ],
  },
];
