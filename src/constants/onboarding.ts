import { images } from "@/constants/images";

export const onboardingCompletionKey = "attendly.student.onboarding-complete.v1";
export const onboardingCompletionValue = "true";

export const onboardingText = {
  brandName: "Attendly",
  skip: "SKIP",
  skipAccessibilityLabel: "Skip onboarding",
  next: "Next",
  begin: "Let's Begin",
  saving: "Please wait…",
  pageAccessibilityLabel: (page: number, total: number) => `Page ${page} of ${total}`,
  illustrationAccessibilityLabel: (title: string) => `Illustration for ${title}`,
} as const;

export const onboardingPages = [
  {
    title: "Your Learning Journey",
    description:
      "Meet your personal academic companion. Find the information you need for your studies, all in one place.",
    image: images.onboardingWelcome,
  },
  {
    title: "Stay Updated",
    description:
      "Keep track of your attendance, upcoming exams, and the academic activities that matter to you.",
    image: images.onboardingStudy,
  },
  {
    title: "Track Your Progress",
    description:
      "See your exam results, marks, payment information, and how far you have come.",
    image: images.onboardingAchievement,
  },
] as const;
