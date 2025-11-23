import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import Header from "@/components/layout/Header";

export default async function SkillProfilerPage() {
  const session = await getServerAuthSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa]">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          Skill Profiler
        </h1>
        <p className="text-gray-600">Coming soon...</p>
      </main>
    </div>
  );
}
