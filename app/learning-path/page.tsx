import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import Header from "@/components/layout/Header";
import LearningPathContent from "@/components/learning-path/LearningPathContent";

export default async function LearningPathPage() {
  const session = await getServerAuthSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa]">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <LearningPathContent />
      </main>
    </div>
  );
}
