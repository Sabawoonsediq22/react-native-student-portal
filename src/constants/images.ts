/** Central asset registry. Screens must import images from here. */
export const images = {
  schoolLogo: require("../../assets/images/iqdaam.jpg"),

  onboardingWelcome: require("../../assets/images/onboarding-welcome-v2.png"),
  onboardingStudy: require("../../assets/images/onboarding-stay-updated-v2.png"),
  onboardingAchievement: require("../../assets/images/onboarding-progress-v2.png"),

  loginSecureAccess: require("../../assets/images/login-secure-access.png"),
  homeHero: require("../../assets/images/home-hero-student.png"),

  attendanceHero: require("../../assets/images/attendance-hero-calendar.png"),
  attendanceEmpty: require("../../assets/images/attendance-empty.png"),

  examsHero: require("../../assets/images/exams-hero-papers.png"),
  examsEmpty: require("../../assets/images/exams-empty.png"),
  examResultPass: require("../../assets/images/exam-result-pass.png"),
  examResultPending: require("../../assets/images/exam-result-pending.png"),

  feesHero: require("../../assets/images/fees-hero-wallet.png"),
  feesEmpty: require("../../assets/images/fees-empty.png"),
  feePaidSuccess: require("../../assets/images/fee-paid-success.png"),

  avatarPlaceholder: require("../../assets/images/student-avatar-placeholder.png"),
  errorState: require("../../assets/images/error-state.png"),
} as const;
