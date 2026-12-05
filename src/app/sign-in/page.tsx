import type { Metadata } from "next";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

/**
 * Public authentication page. It sits outside the app shell so someone without
 * a session is not shown the workspace navigation.
 */
export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  // Only accept an internal path to avoid an open redirect.
  const nextPath =
    typeof next === "string" && next.startsWith("/") ? next : "/incidents";

  return <SignInForm nextPath={nextPath} />;
}
