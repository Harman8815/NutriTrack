
export const APP_NAME = "HealthTrack";
export const APP_DESCRIPTION =
  "Track your health, nutrition, fitness and personal progress.";

export const NAV_LINKS = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Health", href: "/health" },
  { label: "Nutrition", href: "/nutrition" },
  { label: "Foods", href: "/foods" },
  { label: "Fitness", href: "/fitness" },
  { label: "Activity", href: "/activity" },
  { label: "Analytics", href: "/analytics" },
  { label: "Goals", href: "/goals" },
  { label: "Settings", href: "/settings" },
];

export const AUTH_LINKS = [
  { label: "Sign in", href: "/login" },
  { label: "Register", href: "/register" },
];

export const THEME_COLORS = {
  primary: "#10b981",
  primaryHover: "#059669",
  background: "#ffffff",
  foreground: "#171717",
} as const;
