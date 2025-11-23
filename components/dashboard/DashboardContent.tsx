"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { UserProfile, fetchUserProfile, getUserId } from "@/lib/api";
import { getDashboardStats, DashboardStats } from "@/lib/backend-api";
import ProfileForm from "@/components/profile/ProfileForm";

export default function DashboardContent() {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(
    null
  );
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      setIsLoading(true);
      const userProfile = await fetchUserProfile();
      setProfile(userProfile);
      setIsLoading(false);
    }

    async function loadDashboardStats() {
      setIsLoadingStats(true);
      try {
        const userId = getUserId();
        if (userId) {
          const stats = await getDashboardStats(userId);
          setDashboardStats(stats);
        }
      } catch (err) {
        console.error("Error loading dashboard stats:", err);
      } finally {
        setIsLoadingStats(false);
      }
    }

    loadProfile();
    loadDashboardStats();

    // Listen for profile updates
    const handleProfileUpdate = (event: CustomEvent) => {
      setProfile(event.detail);
    };

    window.addEventListener(
      "profileUpdated",
      handleProfileUpdate as EventListener
    );

    return () => {
      window.removeEventListener(
        "profileUpdated",
        handleProfileUpdate as EventListener
      );
    };
  }, []);

  const handleProfileSave = (savedProfile: UserProfile) => {
    setProfile(savedProfile);
  };

  const userName =
    profile?.name ||
    session?.user?.name ||
    session?.user?.email?.split("@")[0] ||
    "User";

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  // Show profile form if profile is empty or incomplete
  const showProfileForm = !profile || !profile.name || !profile.current_role;

  return (
    <>
      {/* Welcome Banner */}
      <div className="mb-8 rounded-xl overflow-hidden">
        <div className="bg-gradient-to-r from-blue-500 to-[#14b8a6] px-8 py-12">
          <h1 className="text-4xl font-bold text-white mb-2">
            Welcome back, {userName}! 👋
          </h1>
          <p className="text-xl text-white/90">
            Ready to level up your skills today?
          </p>
        </div>
      </div>

      {/* Profile Form or Dashboard Content */}
      {showProfileForm ? (
        <ProfileForm
          initialProfile={profile}
          onSave={handleProfileSave}
          isEditable={true}
        />
      ) : (
        <>
          {/* Dashboard Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total XP Card */}
            <div className="bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg shadow-md p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/80 text-sm font-medium mb-1">
                    Total XP
                  </p>
                  <p className="text-3xl font-bold">
                    {isLoadingStats ? "..." : dashboardStats?.total_xp || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-2xl">⭐</span>
                </div>
              </div>
            </div>

            {/* Total Journeys Card */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium mb-1">
                    Total Journeys
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {isLoadingStats
                      ? "..."
                      : dashboardStats?.total_journeys || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">📚</span>
                </div>
              </div>
            </div>

            {/* Active Journeys Card */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium mb-1">
                    Active
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {isLoadingStats
                      ? "..."
                      : dashboardStats?.active_journeys || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">🚀</span>
                </div>
              </div>
            </div>

            {/* Completed Journeys Card */}
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium mb-1">
                    Completed
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {isLoadingStats
                      ? "..."
                      : dashboardStats?.completed_journeys || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                  <span className="text-2xl">✅</span>
                </div>
              </div>
            </div>
          </div>

          {/* Journey Progress */}
          {dashboardStats?.latest_journey && (
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 mb-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-1">
                    Current Journey
                  </h3>
                  <p className="text-gray-600">
                    {dashboardStats.latest_journey.title}
                  </p>
                </div>
                <Link
                  href="/learning-path"
                  className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
                >
                  View Journey
                </Link>
              </div>

              <div className="mb-2">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">
                    Progress
                  </span>
                  <span className="text-sm font-semibold text-gray-900">
                    {dashboardStats.latest_journey.completed_stages} /{" "}
                    {dashboardStats.latest_journey.total_stages} stages
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-purple-600 to-blue-600 h-3 rounded-full transition-all duration-300"
                    style={{
                      width: `${dashboardStats.latest_journey.progress_percentage}%`,
                    }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {dashboardStats.latest_journey.progress_percentage}% complete
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
