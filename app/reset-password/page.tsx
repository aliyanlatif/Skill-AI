import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";
import Logo from "@/components/layout/Logo";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const session = await getServerAuthSession();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        {/* Reset Password Card */}
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Reset your password
            </h2>
            <p className="text-gray-600 text-sm">
              Enter your new password below.
            </p>
          </div>
          <ResetPasswordForm token={(await searchParams).token} />
        </div>
      </div>
    </div>
  );
}
