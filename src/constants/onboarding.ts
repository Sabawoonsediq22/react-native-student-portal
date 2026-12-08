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
  highlights: [
    OnboardingHighlight,
    OnboardingHighlight,
    OnboardingHighlight,
  ];
};

export const onboardingText = {
  brandName: "Attendly",
  brandTagline: "Student Portal",
  begin: "Get started",
  beginAccessibilityHint: "Open the sign in screen",
  saving: "Setting things up…",
  signInPrompt: "Already a student?",
  signInAction: "Sign in",
  signInAccessibilityLabel: "Sign in instead",
  illustrationAccessibilityLabel: (title: string) =>
    `Illustration for ${title}`,
} as const;

/**
 * A single welcome screen. The copy carries the three core benefits
 * (attendance, exams and fees) so first-time students reach sign-in quickly.
 */
export const onboardingPage: OnboardingPage = {
  key: "welcome",
  kicker: "Welcome",
  title: "Everything in one place",
  description:
    "Attendance, exams and fee payments come together in one calm, student-first home built around you.",
  image: images.onboardingWelcome,
  highlights: [
    { label: "Live attendance", dotClassName: "bg-primary" },
    { label: "Exam alerts", dotClassName: "bg-info" },
    { label: "Fee receipts", dotClassName: "bg-success" },
  ],
};
