import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/admin/auth-card";
import { ForgotPasswordForm, LoginForm } from "@/components/admin/auth-forms";

export const metadata: Metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  "no-access": "This account does not have dashboard access. Contact a super administrator.",
  "link-expired": "That link is invalid or has expired. Request a new one.",
};

async function LoginContent({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const params = await searchParams;
  const forgot = params.forgot === "1";
  const next = typeof params.next === "string" ? params.next : undefined;
  const error = typeof params.error === "string" ? ERRORS[params.error] : undefined;
  return forgot ? (
    <AuthCard title="Reset your password" lead="Enter your staff email address and we will send you a reset link.">
      <ForgotPasswordForm />
    </AuthCard>
  ) : (
    <AuthCard title="Staff sign in" lead="Access is limited to RE-BANATEX staff accounts.">
      <LoginForm next={next} initialError={error} />
    </AuthCard>
  );
}

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <Suspense>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
