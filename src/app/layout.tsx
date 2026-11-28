import type { Metadata } from "next";
import "./globals.css";
import { SiteShell } from "@/components/layout/SiteShell";
import { UserSessionProvider } from "@/components/providers/user-session-provider";

export const metadata: Metadata = {
  title: "NovaDrive Car Rentals",
  description: "Modern car rental services across Kenya.",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <UserSessionProvider>
          <SiteShell>{children}</SiteShell>
        </UserSessionProvider>
      </body>
    </html>
  );
}
