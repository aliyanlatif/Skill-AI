"use client";

import { signOut } from "next-auth/react";
import { removeAuthToken } from "@/lib/backend-api";

export default function SignOutButton() {
  const handleSignOut = () => {
    // Clear backend auth token
    removeAuthToken();
    // Clear user ID
    if (typeof window !== "undefined") {
      localStorage.removeItem("skillpilot_user_id");
      localStorage.removeItem("skillpilot_user_profile");
    }
    // Sign out from NextAuth
    signOut({ callbackUrl: "/login" });
  };

  return (
    <button
      onClick={handleSignOut}
      className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white hover:bg-[#2a4a6f] rounded-lg transition-colors"
    >
      Sign Out
    </button>
  );
}
