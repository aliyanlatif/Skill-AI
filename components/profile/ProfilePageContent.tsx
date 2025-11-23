"use client";

import { useEffect, useState } from "react";
import { UserProfile, fetchUserProfile } from "@/lib/api";
import ProfileForm from "@/components/profile/ProfileForm";

export default function ProfilePageContent() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      setIsLoading(true);
      const userProfile = await fetchUserProfile();
      setProfile(userProfile);
      setIsLoading(false);
    }

    loadProfile();
  }, []);

  const handleProfileSave = (savedProfile: UserProfile) => {
    setProfile(savedProfile);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-6">My Profile</h1>
      <ProfileForm
        initialProfile={profile}
        onSave={handleProfileSave}
        isEditable={false}
      />
    </div>
  );
}
