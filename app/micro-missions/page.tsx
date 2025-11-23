import { redirect } from "next/navigation";
import { getServerAuthSession } from "@/lib/auth";
import Header from "@/components/layout/Header";
import MicroMissionsContent from "@/components/micro-missions/MicroMissionsContent";

export default async function MicroMissionsPage() {
  const session = await getServerAuthSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa]">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <h1 className="text-4xl font-bold text-gray-900">
              Today's Micro-Missions
            </h1>
            <svg
              className="w-6 h-6 text-red-500"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <circle cx="12" cy="12" r="10" fill="currentColor" />
              <circle cx="12" cy="12" r="6" fill="white" />
              <circle cx="12" cy="12" r="2" fill="currentColor" />
            </svg>
          </div>
          <p className="text-gray-600 text-lg">
            Quick learning tasks for your schedule
          </p>
        </div>
        <MicroMissionsContent />
      </main>
    </div>
  );
}
