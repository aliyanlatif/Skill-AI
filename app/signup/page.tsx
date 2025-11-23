import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import SignupForm from "@/components/auth/SignupForm";
import Logo from "@/components/layout/Logo";

export default async function SignupPage() {
  const session = await getServerAuthSession();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        {/* Signup Card */}
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Create your account
            </h2>
            <p className="text-gray-600 text-sm">
              Get started with SkillPilot AI today
            </p>
          </div>
          <SignupForm />
        </div>
      </div>
    </div>
  );
}
