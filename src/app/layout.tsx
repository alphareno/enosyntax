import type { Metadata } from "next";
import { Source_Code_Pro } from "next/font/google";
import localFont from "next/font/local";
import { NavigationFeedback } from "@/components/NavigationFeedback";
import { languages } from "@/data/languages";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const poppins = localFont({
  variable: "--font-poppins",
  src: [
    { path: "../../public/fonts/poppins.woff2", weight: "400" },
    { path: "../../public/fonts/poppins-500.woff2", weight: "500" },
    { path: "../../public/fonts/poppins-600.woff2", weight: "600" },
    { path: "../../public/fonts/poppins-700.woff2", weight: "700" },
  ],
});

const sourceCodePro = Source_Code_Pro({
  variable: "--font-source-code",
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
      data-theme="light"
      suppressHydrationWarning
      className={`${poppins.variable} ${sourceCodePro.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <NavigationFeedback />
        {children}
      </body>
    </html>
  );
}
