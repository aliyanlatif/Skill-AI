// API utility functions for user profile
import {
  getJobRoles as getBackendJobRoles,
  getTechStacks as getBackendTechStacks,
  getUserProfile as getBackendUserProfile,
  updateUserProfile as updateBackendUserProfile,
  getAuthToken,
  BackendTechStack,
  BackendUserProfile,
} from "./backend-api";

export interface TechStack {
  id: number;
  name: string;
  is_active: boolean;
}

export interface StackRating {
  stack: string; // Stack name (frontend format)
  rating: number;
  tech_stack_id?: number; // Backend ID (when available)
}

export interface UserProfile {
  name: string;
  current_role: string;
  current_stacks: StackRating[];
  target_stacks: StackRating[];
  user_id?: number; // Backend user ID
}

const PROFILE_STORAGE_KEY = "skillpilot_user_profile";
const USER_ID_KEY = "skillpilot_user_id";

// Get user ID from storage
export function getUserId(): number | null {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(USER_ID_KEY);
  return stored ? parseInt(stored, 10) : null;
}

// Save user ID to storage
export function saveUserId(userId: number): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(USER_ID_KEY, userId.toString());
}

// Get profile from localStorage
export function getProfileFromStorage(): UserProfile | null {
  if (typeof window === "undefined") return null;
  
  const stored = localStorage.getItem(PROFILE_STORAGE_KEY);
  if (!stored) return null;
  
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

// Save profile to localStorage
export function saveProfileToStorage(profile: UserProfile): void {
  if (typeof window === "undefined") return;
  
  localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  
  // Dispatch custom event to notify other components
  window.dispatchEvent(new CustomEvent("profileUpdated", { detail: profile }));
}

// Convert backend tech stack to frontend format
function backendToFrontendStack(
  backendStack: { tech_stack_id: number; tech_stack_name?: string; rating?: number },
  techStacksMap: Map<number, string>
): StackRating {
  return {
    stack: backendStack.tech_stack_name || techStacksMap.get(backendStack.tech_stack_id) || "",
    rating: backendStack.rating || 1,
    tech_stack_id: backendStack.tech_stack_id,
  };
}

// Convert frontend profile to backend format
function frontendToBackendProfile(
  profile: UserProfile,
  techStacksMap: Map<string, number>
): {
  name?: string;
  current_role?: string;
  current_stacks: Array<{ tech_stack_id: number; rating: number }>;
  target_stacks: Array<{ tech_stack_id: number; rating: number }>;
} {
  return {
    name: profile.name,
    current_role: profile.current_role,
    current_stacks: profile.current_stacks
      .filter((s) => s.stack && techStacksMap.has(s.stack))
      .map((s) => ({
        tech_stack_id: s.tech_stack_id || techStacksMap.get(s.stack)!,
        rating: s.rating,
      })),
    target_stacks: profile.target_stacks
      .filter((s) => s.stack && techStacksMap.has(s.stack))
      .map((s) => ({
        tech_stack_id: s.tech_stack_id || techStacksMap.get(s.stack)!,
        rating: s.rating,
      })),
  };
}

// Fetch job roles from backend API
export async function fetchJobRoles(): Promise<string[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  
  if (!apiUrl) {
    // Fallback to Next.js API route
    try {
      const response = await fetch("/api/job-roles");
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error("Error fetching job roles from Next.js API:", error);
    }
    return ["Junior", "mid-level", "senior", "lead"];
  }

  try {
    return await getBackendJobRoles();
  } catch (error) {
    console.error("Error fetching job roles from backend:", error);
    // Fallback to default roles
    return ["Junior", "mid-level", "senior", "lead"];
  }
}

// Fetch tech stacks from backend API
export async function fetchTechStacks(): Promise<TechStack[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  
  if (!apiUrl) {
    // Fallback to Next.js API route
    try {
      const response = await fetch("/api/tech-stacks");
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.error("Error fetching tech stacks from Next.js API:", error);
    }
    return [
      { id: 1, name: "JavaScript", is_active: true },
      { id: 2, name: "TypeScript", is_active: true },
      { id: 3, name: "React", is_active: true },
    ];
  }

  try {
    return await getBackendTechStacks();
  } catch (error) {
    console.error("Error fetching tech stacks from backend:", error);
    // Fallback to default stacks
    return [
      { id: 1, name: "JavaScript", is_active: true },
      { id: 2, name: "TypeScript", is_active: true },
      { id: 3, name: "React", is_active: true },
    ];
  }
}

// Fetch profile from backend API
export async function fetchUserProfile(): Promise<UserProfile | null> {
  const userId = getUserId();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!userId || !apiUrl) {
    // Fallback to localStorage
    return getProfileFromStorage();
  }

  try {
    // Fetch tech stacks to create mapping
    const techStacks = await fetchTechStacks();
    const techStacksMap = new Map<number, string>();
    techStacks.forEach((ts) => techStacksMap.set(ts.id, ts.name));

    // Fetch user profile from backend
    const backendProfile = await getBackendUserProfile(userId);

    // Convert backend profile to frontend format
    const frontendProfile: UserProfile = {
      name: backendProfile.name || "",
      current_role: backendProfile.current_role || "",
      current_stacks: backendProfile.current_stacks.map((s) =>
        backendToFrontendStack(s, techStacksMap)
      ),
      target_stacks: backendProfile.target_stacks.map((s) =>
        backendToFrontendStack(s, techStacksMap)
      ),
      user_id: backendProfile.id,
    };

    // Save to localStorage
    saveProfileToStorage(frontendProfile);
    saveUserId(backendProfile.id);

    return frontendProfile;
  } catch (error) {
    console.error("Error fetching profile from backend:", error);
    // Fallback to localStorage
    return getProfileFromStorage();
  }
}

// Save profile via backend API
export async function saveUserProfile(profile: UserProfile): Promise<boolean> {
  const userId = profile.user_id || getUserId();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!userId || !apiUrl) {
    // Fallback to localStorage only
    saveProfileToStorage(profile);
    return false;
  }

  try {
    // Fetch tech stacks to create mapping
    const techStacks = await fetchTechStacks();
    const techStacksMap = new Map<string, number>();
    techStacks.forEach((ts) => techStacksMap.set(ts.name, ts.id));

    // Convert frontend profile to backend format
    const backendProfile = frontendToBackendProfile(profile, techStacksMap);

    // Update profile via backend
    const updatedProfile = await updateBackendUserProfile(userId, backendProfile);

    // Convert back to frontend format
    const techStacksMapReverse = new Map<number, string>();
    techStacks.forEach((ts) => techStacksMapReverse.set(ts.id, ts.name));

    const frontendProfile: UserProfile = {
      name: updatedProfile.name || "",
      current_role: updatedProfile.current_role || "",
      current_stacks: updatedProfile.current_stacks.map((s) =>
        backendToFrontendStack(s, techStacksMapReverse)
      ),
      target_stacks: updatedProfile.target_stacks.map((s) =>
        backendToFrontendStack(s, techStacksMapReverse)
      ),
      user_id: updatedProfile.id,
    };

    // Save to localStorage
    saveProfileToStorage(frontendProfile);
    saveUserId(updatedProfile.id);

    return true;
  } catch (error) {
    console.error("Error saving profile to backend:", error);
    // Still save to localStorage as fallback
    saveProfileToStorage(profile);
    return false;
  }
}
