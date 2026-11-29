import type { Metadata, Viewport } from "next";
import "./globals.css";
import { siteUrl } from "@/lib/profile";
import PersonSchema from "@/components/person-schema";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Feranmi Oresajo | Software Engineer",
    template: "%s | Feranmi Oresajo",
  },
  description:
    "Software Engineer domain in mobile development. Live synced with Ferousco-dev/Ferousco-dev on GitHub.",
  applicationName: "Feranmi Oresajo",
  authors: [{ name: "Oluwaferanmi Oresajo", url: "https://github.com/Ferousco-dev" }],
  creator: "Oluwaferanmi Oresajo",
  keywords: [
    "Feranmi Oresajo",
    "mobile app developer",
    "Flutter developer",
    "Dart developer",
    "MyDrop",
    "Ferousco",
    "Ferousco-dev",
  ],
  openGraph: {
    type: "profile",
    siteName: "Feranmi Oresajo",
    title: "Feranmi Oresajo | Software Engineer",
    description:
      "Software Engineer domain in mobile development. Building performant, scalable mobile applications with Flutter and Dart.",
    url: "/",
    locale: "en_NG",
  },
  twitter: {
    card: "summary_large_image",
    title: "Feranmi Oresajo | Software Engineer",
    description:
      "Software Engineer domain in mobile development. Building performant, scalable mobile applications with Flutter and Dart.",
    creator: "@fer_nmi",
  },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#020408",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased" data-color-mode="dark" data-dark-theme="dark">
      <body className="min-h-full flex flex-col bg-[#020408] text-[#f0f6fc]" suppressHydrationWarning>
        <PersonSchema />
        {children}
      </body>
    </html>
  );
}
