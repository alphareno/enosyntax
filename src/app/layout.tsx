import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { languages } from "@/data/languages";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}: Interactive Coding Fundamentals`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    `Learn coding fundamentals by comparing syntax across ${languages.length} languages. Variables, loops, functions, algorithms, and more. Built for students, juniors, and working programmers.`,
  keywords: [
    "programming",
    "syntax",
    "learn to code",
    "coding fundamentals",
    "algorithm",
    "javascript",
    "python",
    "java",
    "go",
    "rust",
    "typescript",
  ],
  alternates: { canonical: "./" },
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
