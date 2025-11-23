// Mission storage utilities for daily caching and status tracking

export type MissionStatus = "pending" | "completed" | "failed";

export interface MissionStatusData {
  coding_challenge: MissionStatus;
  quiz: MissionStatus;
  learning_material: MissionStatus;
  quiz_score?: number;
  challenge_score?: number;
  completed_at?: {
    coding_challenge?: string;
    quiz?: string;
    learning_material?: string;
  };
}

export interface DailyMissionsCache {
  date: string; // YYYY-MM-DD format
  missions: any; // MicroMissionsResponse
  status: MissionStatusData;
}

const MISSIONS_CACHE_KEY = "skillpilot_daily_missions";
const MISSIONS_STATUS_KEY = "skillpilot_missions_status";

// Get today's date in YYYY-MM-DD format
function getTodayDate(): string {
  const today = new Date();
  return today.toISOString().split("T")[0];
}

// Get cached missions for today
export function getCachedMissions(): DailyMissionsCache | null {
  if (typeof window === "undefined") return null;

  try {
    const cached = localStorage.getItem(MISSIONS_CACHE_KEY);
    if (!cached) return null;

    const data: DailyMissionsCache = JSON.parse(cached);
    
    // Check if cache is for today
    if (data.date === getTodayDate()) {
      return data;
    }
    
    // Cache is for a different day, clear it
    localStorage.removeItem(MISSIONS_CACHE_KEY);
    localStorage.removeItem(MISSIONS_STATUS_KEY);
    return null;
  } catch {
    return null;
  }
}

// Cache missions for today
export function cacheMissions(missions: any): void {
  if (typeof window === "undefined") return;

  const today = getTodayDate();
  const status: MissionStatusData = {
    coding_challenge: "pending",
    quiz: "pending",
    learning_material: "pending",
  };

  const cache: DailyMissionsCache = {
    date: today,
    missions,
    status,
  };

  localStorage.setItem(MISSIONS_CACHE_KEY, JSON.stringify(cache));
  localStorage.setItem(MISSIONS_STATUS_KEY, JSON.stringify(status));
}

// Get mission status for today
export function getMissionStatus(): MissionStatusData | null {
  if (typeof window === "undefined") return null;

  try {
    const cached = getCachedMissions();
    if (cached) {
      return cached.status;
    }

    // Check if we have status stored separately
    const statusStr = localStorage.getItem(MISSIONS_STATUS_KEY);
    if (statusStr) {
      const status: MissionStatusData = JSON.parse(statusStr);
      return status;
    }

    return null;
  } catch {
    return null;
  }
}

// Update mission status
export function updateMissionStatus(
  missionType: "coding_challenge" | "quiz" | "learning_material",
  status: MissionStatus,
  score?: number
): void {
  if (typeof window === "undefined") return;

  const cached = getCachedMissions();
  let missionStatus: MissionStatusData;

  if (cached) {
    missionStatus = cached.status;
  } else {
    missionStatus = {
      coding_challenge: "pending",
      quiz: "pending",
      learning_material: "pending",
    };
  }

  missionStatus[missionType] = status;

  if (score !== undefined) {
    if (missionType === "quiz") {
      missionStatus.quiz_score = score;
    } else if (missionType === "coding_challenge") {
      missionStatus.challenge_score = score;
    }
  }

  if (!missionStatus.completed_at) {
    missionStatus.completed_at = {};
  }
  missionStatus.completed_at[missionType] = new Date().toISOString();

  // Update cache if exists
  const cachedMissions = getCachedMissions();
  if (cachedMissions) {
    cachedMissions.status = missionStatus;
    localStorage.setItem(MISSIONS_CACHE_KEY, JSON.stringify(cachedMissions));
  }

  // Also store status separately
  localStorage.setItem(MISSIONS_STATUS_KEY, JSON.stringify(missionStatus));
}

// Clear cache (useful for testing or manual refresh)
export function clearMissionsCache(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(MISSIONS_CACHE_KEY);
  localStorage.removeItem(MISSIONS_STATUS_KEY);
}

