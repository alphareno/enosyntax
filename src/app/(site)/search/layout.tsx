import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search",
  description: "Search concepts, algorithms, and languages in one place.",
};

export default function SearchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
