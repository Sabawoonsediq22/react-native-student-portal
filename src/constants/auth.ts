/** Short, focused copy for the sign-in screen. */
export const loginText = {
  brandName: "Attendly",
  brandTagline: "Student Portal",

  kicker: "Student access",
  heading: "Welcome back",
  description: "Sign in to your student portal.",

  tabs: {
    email: "Email",
    studentId: "Student ID",
  },

  emailTitle: "Enter your email",
  emailDescription: "We'll email you a one-time code.",
  emailLabel: "Email address",
  emailPlaceholder: "you@example.com",

  studentIdTitle: "Enter your Student ID",
  studentIdDescription: "Use your student ID and portal password.",
  studentIdLabel: "Student ID",
  studentIdPlaceholder: "e.g. STU-000123",
  passwordLabel: "Portal Password",
  passwordPlaceholder: "Enter your password",
  showPassword: "Show password",
  hidePassword: "Hide password",

  otpTitle: "Enter the code",
  otpDescription: (email: string) => `Sent to ${email}.`,
  otpLabel: "One-time code",

  sendCode: "Send code",
  signIn: "Sign in",
  verifyHint: "Verify your code and sign in",
  changeIdentifier: "Change",
  resendCode: "Resend code",
  resendIn: (seconds: number) => `Resend in ${seconds}s`,
  codeSent: "Code sent.",

  footer: "Student access only",

  errors: {
    emailRequired: "Enter your email address.",
    emailInvalid: "Enter a valid email address.",
    studentIdRequired: "Enter your student ID.",
    passwordRequired: "Enter your portal password.",
    codeRequired: "Enter the 6-digit code.",
    sendFailed: "Couldn't send code. Try again.",
    signInFailed: "Couldn't sign in. Try again.",
    verifyFailed: "Invalid code. Try again.",
    networkFailed: "Can't reach the server. Check your connection.",
  },
} as const;
