import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import LoginForm from "@/components/auth/LoginForm";
import Logo from "@/components/layout/Logo";

export default async function LoginPage() {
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

        {/* Login Card */}
        <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Sign in to your account
            </h2>
            <p className="text-gray-600 text-sm">
              Welcome back! Please enter your details.
            </p>
          </div>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
