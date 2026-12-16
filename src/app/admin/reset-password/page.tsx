import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/admin/auth-card";
import { NewPasswordForm } from "@/components/admin/auth-forms";
import { getStaffSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Choose a password" };

async function ResetContent() {
  const session = await getStaffSession();
  if (!session) redirect("/admin/login?error=link-expired");
  return (
    <AuthCard title="Choose a new password" lead={`Signed in as ${session.email}.`}>
      <NewPasswordForm />
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetContent />
    </Suspense>
  );
}
