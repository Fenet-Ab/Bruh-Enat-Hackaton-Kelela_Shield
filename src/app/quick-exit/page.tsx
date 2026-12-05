import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page",
  robots: { index: false, follow: false },
};

/**
 * Neutral Quick Exit destination.
 *
 * This page is intentionally plain and unremarkable. It exists so that using
 * Quick Exit replaces the safety interface with an ordinary-looking page.
 * It does not, and cannot, remove browser history, screenshots, or network
 * records.
 */
export default function QuickExitPage() {
  return (
    <main className="flex min-h-screen flex-col bg-canvas text-body">
      <div className="mx-auto w-full max-w-2xl px-6 py-20 sm:py-28">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-subtle">
          Daily Notes
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Reading list
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-body">
          A short collection of articles saved for later. Items are kept here
          while you catch up and are cleared when you finish reading.
        </p>

        <ul className="mt-10 divide-y divide-line border-y border-line">
          {[
            "Notes on seasonal cooking",
            "A beginner's guide to container gardening",
            "Understanding household budgeting",
            "Twelve walks worth taking this month",
            "Repairing everyday items at home",
          ].map((item) => (
            <li key={item} className="flex items-center justify-between py-3.5">
              <span className="text-sm text-ink">{item}</span>
              <span className="text-xs text-subtle">Saved</span>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-xs leading-relaxed text-subtle">
          If you have finished, you can{" "}
          <Link
            href="/"
            className="font-medium text-body underline underline-offset-2 hover:text-ink"
          >
            return to the home page
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
