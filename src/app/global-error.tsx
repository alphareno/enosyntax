"use client";

// Pengganti root layout, jadi tanpa Tailwind/font: style inline minimal.
export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: "system-ui, sans-serif",
          display: "flex",
          minHeight: "100vh",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          margin: 0,
        }}
      >
        <div>
          <h1>EnoSyntax hit an unexpected error</h1>
          <p>Please try again or return to the home page.</p>
          {error.digest && <p style={{ fontSize: 12 }}>Ref: {error.digest}</p>}
          <button type="button" onClick={() => retry()}>
            Try again
          </button>{" "}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/">Back to home</a>
        </div>
      </body>
    </html>
  );
}
