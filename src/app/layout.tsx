import type { Metadata } from "next";
import { Suspense } from "react";
import { NavigationProgress } from "./NavigationProgress";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://ultimatemarketingsmash.com"),
  title: "Ultimate Marketing Smash — Digital Marketing, Software & IT",
  description:
    "Digital marketing, secure web, app and software development, Claude certified AI development and on-site and remote IT support. Based in Pongola, South Africa, working locally and internationally.",
  openGraph: {
    images: [
      "https://ultimatemarketingsmash.com/og?title=Ultimate%20Marketing%20Smash&subtitle=Marketing%2C%20software%20%26%20IT",
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          defer
          data-domain="ultimatemarketingsmash.com"
          src="https://plausible.io/js/script.tagged-events.js"
        ></script>
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body suppressHydrationWarning className="antialiased bg-white">
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
