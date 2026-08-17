export type Theme = "light" | "dark";

// Shared between the server (RootLayout reads it to render the correct
// data-theme attribute up front, no flash) and the client (ThemeToggle
// writes it on toggle).
export const THEME_COOKIE = "3000wordz-theme";
