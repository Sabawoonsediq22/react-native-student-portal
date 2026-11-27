/** Short, focused copy for the sign-in screen. */
export const loginText = {
  brandName: "Attendly",
  brandTagline: "Student Portal",

  kicker: "Student access",
  heading: "Welcome back",
  description: "Sign in to your student portal.",

  identifierTitle: "Enter your details",
  identifierDescription: "We'll email you a one-time code.",
  identifierLabel: "Student ID or email",
  identifierPlaceholder: "you@example.com",

  otpTitle: "Enter the code",
  otpDescription: (identifier: string) => `Sent to ${identifier}.`,
  otpLabel: "One-time code",

  sendCode: "Send code",
  verify: "Sign in",
  verifyHint: "Verify your code and sign in",
  changeIdentifier: "Change",
  resendCode: "Resend code",
  resendIn: (seconds: number) => `Resend in ${seconds}s`,
  codeSent: "Code sent.",

  footer: "Student access only",

  errors: {
    identifierRequired: "Enter your student ID or email.",
    codeRequired: "Enter the 6-digit code.",
    sendFailed: "Couldn't send code. Try again.",
    verifyFailed: "Invalid code. Try again.",
  },
} as const;
