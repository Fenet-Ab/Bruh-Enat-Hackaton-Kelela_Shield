"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { buttonClasses } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

/**
 * Shown instead of an authenticated view when there is no session. It never
 * implies that data exists; it only offers a way to sign in.
 */
export function SignInPrompt({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  const pathname = usePathname();
  const href = `/sign-in?next=${encodeURIComponent(pathname ?? "/incidents")}`;

  return (
    <Card>
      <CardContent className="flex flex-col items-start gap-4 p-6 pt-6 sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
          <Icon name="Lock" size={22} className="h-[22px] w-[22px]" />
        </span>
        <div className="space-y-1.5">
          <h2 className="text-lg font-semibold tracking-tight text-ink">
            {title}
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-body">
            {description}
          </p>
        </div>
        <Link href={href} className={buttonClasses("primary", "md")}>
          <Icon name="LogOut" size={16} className="h-4 w-4 rotate-180" />
          Sign in to continue
        </Link>
      </CardContent>
    </Card>
  );
}
