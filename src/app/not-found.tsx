import type { Metadata } from "next";
import Link from "next/link";
import notFoundArt from "@/assets/not-found.webp";
import { Art } from "@/components/brand";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <div className="wrap grid items-center gap-8 py-10 sm:py-20 md:grid-cols-[minmax(0,1fr)_320px] lg:max-w-[1100px]">
          <div>
            <p className="font-mono text-5xl font-bold text-accent sm:text-7xl">404</p>
            <h1 className="h-page mt-3">Page not found</h1>
            <p className="lead mt-3 max-w-lg">
              This box is empty. The page does not exist or has moved. Try the concepts list, the
              algorithms list, or search.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/" className="btn btn-primary">
                Back to home
              </Link>
              <Link href="/search" className="btn btn-secondary">
                Search
              </Link>
            </div>
          </div>
          <Art src={notFoundArt} className="mx-auto w-full max-w-[200px] sm:max-w-[280px]" />
        </div>
      </main>
      <Footer />
    </>
  );
}
