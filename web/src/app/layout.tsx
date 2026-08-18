import type { Metadata } from "next";
import { cookies } from "next/headers";
import "@/shared/styles/globals.css";
import { SyncStatusToast } from "@/widgets/layout/SyncStatusToast";
import { ThemeToggle } from "@/widgets/layout/ThemeToggle";
import { THEME_COOKIE } from "@/widgets/layout/ThemeToggle/theme";

export const metadata: Metadata = {
  title: "3000 WordZ",
  description: "Created by @aqbardevz",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const stored = cookieStore.get(THEME_COOKIE)?.value;
  const theme = stored === "light" || stored === "dark" ? stored : undefined;

  return (
    <html lang="en" data-theme={theme}>
      <body>
        <ThemeToggle />
        <SyncStatusToast />
        {children}
      </body>
    </html>
  );
}
