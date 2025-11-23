// Backend API client functions

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface BackendTechStack {
  id: number;
  name: string;
  is_active: boolean;
}

export interface BackendTechStackAssignment {
  tech_stack_id: number;
  tech_stack_name?: string;
  rating?: number;
}

export interface BackendUserProfile {
  id: number;
  name?: string;
  current_role?: string;
  current_stacks: BackendTechStackAssignment[];
  target_stacks: BackendTechStackAssignment[];
}

export interface SignupRequest {
  email: string;
  password: string;
}

export interface SigninRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
}

export interface CodingChallenge {
  title: string;
  description: string;
  tech_stack: string;
  difficulty: string;
  estimated_time: string;
  instructions: string;
  example_solution_hint: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
}

export interface Quiz {
  title: string;
  tech_stack: string;
  estimated_time: string;
  questions: QuizQuestion[];
}

export interface LearningLink {
  title: string;
  url: string;
}

export interface LearningMaterial {
  title: string;
  tech_stack: string;
  summary: string;
  links: LearningLink[];
}

export interface MissionStatusInfo {
  coding_challenge_status: string;
  quiz_status: string;
  learning_material_status: string;
  quiz_score?: number;
  coding_challenge_score?: number;
  coding_challenge_passed?: boolean;
}

export interface MicroMissionsResponse {
  coding_challenge: CodingChallenge;
  quiz: Quiz;
  learning_material: LearningMaterial;
  status: MissionStatusInfo;
}

// Get auth token from storage
function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("auth_token");
}

// Save auth token to storage
function saveAuthToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("auth_token", token);
}

// Remove auth token
export function removeAuthToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("auth_token");
}

// Get auth headers
function getAuthHeaders(): HeadersInit {
  const token = getAuthToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  
  return headers;
}

// Handle 401 errors (expired token)
function handleAuthError() {
  if (typeof window !== "undefined") {
    removeAuthToken();
    // Redirect to login
    window.location.href = "/login";
  }
}

// Sign up user
export async function signupUser(email: string, password: string): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/user/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to sign up");
  }

  const data: AuthResponse = await response.json();
  saveAuthToken(data.token);
  return data;
}

// Sign in user
export async function signinUser(email: string, password: string): Promise<AuthResponse & { userId?: number }> {
  const response = await fetch(`${API_URL}/user/signin`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Invalid credentials");
  }

  const data: AuthResponse = await response.json();
  saveAuthToken(data.token);
  
  // Extract user ID from JWT token
  let userId: number | undefined;
  try {
    const tokenParts = data.token.split('.');
    if (tokenParts.length === 3) {
      const payload = JSON.parse(atob(tokenParts[1]));
      userId = payload.sub || payload.user_id || payload.id;
      if (userId && typeof window !== "undefined") {
        localStorage.setItem("skillpilot_user_id", String(userId));
      }
    }
  } catch (e) {
    console.error("Error extracting user ID from token:", e);
  }
  
  return { ...data, userId };
}

// Get job roles
export async function getJobRoles(): Promise<string[]> {
  const response = await fetch(`${API_URL}/user/job-roles`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch job roles");
  }

  return await response.json();
}

// Get tech stacks
export async function getTechStacks(): Promise<BackendTechStack[]> {
  const response = await fetch(`${API_URL}/tech-stacks`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch tech stacks");
  }

  return await response.json();
}

// Get user profile
export async function getUserProfile(userId: number): Promise<BackendUserProfile> {
  const response = await fetch(`${API_URL}/user/profile/${userId}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to fetch profile");
  }

  return await response.json();
}

// Update user profile
export async function updateUserProfile(
  userId: number,
  profile: {
    name?: string;
    current_role?: string;
    current_stacks: Array<{ tech_stack_id: number; rating: number }>;
    target_stacks: Array<{ tech_stack_id: number; rating: number }>;
  }
): Promise<BackendUserProfile> {
  const response = await fetch(`${API_URL}/user/profile`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      user_id: userId,
      ...profile,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to update profile");
  }

  return await response.json();
}

// Get daily micro missions
export interface UpdateMissionStatusRequest {
  mission_type: "coding_challenge" | "quiz" | "learning_material";
  status: "pending" | "in_progress" | "completed";
  quiz_answers?: number[];
  quiz_score?: number;
  coding_challenge_code?: string;
  coding_challenge_passed?: boolean;
  coding_challenge_score?: number;
}

export interface UpdateMissionStatusResponse {
  success: boolean;
  message: string;
}

export async function getDailyMicroMissions(): Promise<MicroMissionsResponse> {
  const response = await fetch(`${API_URL}/micro-missions/daily`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to fetch micro missions");
  }

  return await response.json();
}

// Update mission status
export async function updateMissionStatus(
  request: UpdateMissionStatusRequest
): Promise<UpdateMissionStatusResponse> {
  const response = await fetch(`${API_URL}/micro-missions/update-status`, {
    method: "POST",
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to update mission status");
  }

  return await response.json();
}

// Evaluate coding challenge
export interface EvaluateChallengeRequest {
  challenge_description: string;
  user_code: string;
  tech_stack: string;
}

export interface EvaluateChallengeResponse {
  passed: boolean;
  score: number;
  feedback: string;
  issues: string[];
  suggestions: string[];
}

export async function evaluateChallenge(
  challengeDescription: string,
  userCode: string,
  techStack: string
): Promise<EvaluateChallengeResponse> {
  const response = await fetch(`${API_URL}/micro-missions/evaluate-challenge`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({
      challenge_description: challengeDescription,
      user_code: userCode,
      tech_stack: techStack,
    }),
  });

  if (!response.ok) {
    // Handle expired token
    if (response.status === 401) {
      handleAuthError();
      throw new Error("Session expired. Please sign in again.");
    }
    
    let errorMessage = "Failed to evaluate challenge";
    try {
      const error = await response.json();
      errorMessage = error.detail || error.message || errorMessage;
    } catch {
      // If response is not JSON, use status text
      errorMessage = response.statusText || errorMessage;
    }
    throw new Error(errorMessage);
  }

  return await response.json();
}

// Forgot password
export interface ForgotPasswordRequest {
  email: string;
  new_password: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export async function forgotPassword(
  email: string,
  newPassword: string
): Promise<ForgotPasswordResponse> {
  const response = await fetch(`${API_URL}/user/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, new_password: newPassword }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to reset password");
  }

  return await response.json();
}

// Reset password
export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}

export interface ResetPasswordResponse {
  message: string;
}

export async function resetPassword(
  token: string,
  newPassword: string
): Promise<ResetPasswordResponse> {
  const response = await fetch(`${API_URL}/user/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, new_password: newPassword }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to reset password");
  }

  return await response.json();
}

// Journey types
export interface JourneyStage {
  journey_stage_id: number;
  stage_id: number;
  title: string;
  description: string;
  reading_text: string;
  position: number;
  status: "pending" | "in_progress" | "completed" | "skipped";
  tech_stack_labels: string[];
  xp_points?: number;
  quizzes: Array<{
    id: number;
    question: string;
    options: string[];
    correct_option: number | string;
  }>;
}

export interface Journey {
  journey_id: number;
  title: string;
  description: string;
  status: "planned" | "in_progress" | "completed" | "archived";
  created_at: string;
  stages: JourneyStage[];
}

export interface GenerateJourneyRequest {
  tech_stack_id: number;
  tech_stack_rating: number;
  user_id: number;
}

export interface GenerateJourneyResponse {
  journey: {
    id: number;
    title: string;
    description: string;
    status: string;
  };
  stages: Array<{
    stage_id: number;
    title: string;
    description: string;
    reading_text: string;
    position: number;
    quizzes: Array<{
      question: string;
      options: string[];
      correct_option: number;
    }>;
  }>;
}

// Generate a new journey
export async function generateJourney(
  request: GenerateJourneyRequest
): Promise<GenerateJourneyResponse> {
  const response = await fetch(`${API_URL}/journeys/generate`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    if (response.status === 401) {
      handleAuthError();
      throw new Error("Session expired. Please sign in again.");
    }
    
    const error = await response.json();
    throw new Error(error.detail || "Failed to generate journey");
  }

  return await response.json();
}

// Get user journeys
export async function getUserJourneys(userId: number): Promise<Journey[]> {
  const response = await fetch(`${API_URL}/journeys/${userId}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    if (response.status === 401) {
      handleAuthError();
      throw new Error("Session expired. Please sign in again.");
    }
    
    const error = await response.json();
    throw new Error(error.detail || "Failed to fetch journeys");
  }

  return await response.json();
}

// Get journey by ID
export async function getJourneyById(
  journeyId: number,
  userId: number
): Promise<Journey> {
  const response = await fetch(
    `${API_URL}/journeys/${journeyId}?user_id=${userId}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    if (response.status === 401) {
      handleAuthError();
      throw new Error("Session expired. Please sign in again.");
    }
    
    const error = await response.json();
    throw new Error(error.detail || "Failed to fetch journey");
  }

  return await response.json();
}

// Complete a journey stage
export interface CompleteStageResponse {
  journey_stage_id: number;
  status: string;
  journey_status: string;
  all_stages_completed: boolean;
}

export async function completeJourneyStage(
  journeyId: number,
  journeyStageId: number,
  userId: number
): Promise<CompleteStageResponse> {
  const response = await fetch(
    `${API_URL}/journeys/${journeyId}/stages/${journeyStageId}/complete?user_id=${userId}`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    if (response.status === 401) {
      handleAuthError();
      throw new Error("Session expired. Please sign in again.");
    }
    
    const error = await response.json();
    throw new Error(error.detail || "Failed to complete stage");
  }

  return await response.json();
}

// Award XP for completing a stage
export interface AwardXpResponse {
  xp_awarded: number;
  total_xp: number;
}

export async function awardXpForStage(
  journeyId: number,
  journeyStageId: number,
  userId: number
): Promise<AwardXpResponse> {
  const response = await fetch(
    `${API_URL}/journeys/${journeyId}/stages/${journeyStageId}/award-xp?user_id=${userId}`,
    {
      method: "POST",
      headers: getAuthHeaders(),
    }
  );

  if (!response.ok) {
    if (response.status === 401) {
      handleAuthError();
      throw new Error("Session expired. Please sign in again.");
    }
    
    const error = await response.json();
    throw new Error(error.detail || "Failed to award XP");
  }

  return await response.json();
}

// Content generation types
export interface GenerateContentRequest {
  tech_stack: string;
  rating: number;
}

export interface GenerateContentResponse {
  content: string;
}

// Generate learning content
export async function generateLearningContent(
  request: GenerateContentRequest
): Promise<GenerateContentResponse> {
  const response = await fetch(`${API_URL}/content/generate`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    if (response.status === 401) {
      handleAuthError();
      throw new Error("Session expired. Please sign in again.");
    }
    
    const error = await response.json();
    throw new Error(error.detail || "Failed to generate content");
  }

  return await response.json();
}

// Quiz generation types
export interface GenerateQuizRequest {
  tech_stack: string;
  rating: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correct_answer: number;
  explanation: string;
}

export interface GenerateQuizResponse {
  title: string;
  tech_stack: string;
  estimated_time: string;
  questions: QuizQuestion[];
}

// Generate quiz
export async function generateQuiz(
  request: GenerateQuizRequest
): Promise<GenerateQuizResponse> {
  const response = await fetch(`${API_URL}/quiz/generate`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    if (response.status === 401) {
      handleAuthError();
      throw new Error("Session expired. Please sign in again.");
    }
    
    const error = await response.json();
    throw new Error(error.detail || "Failed to generate quiz");
  }

  return await response.json();
}

// Dashboard stats types
export interface DashboardStats {
  total_xp: number;
  total_journeys: number;
  active_journeys: number;
  completed_journeys: number;
  latest_journey?: {
    journey_id: number;
    title: string;
    status: string;
    total_stages: number;
    completed_stages: number;
    progress_percentage: number;
  };
}

// Get dashboard stats
export async function getDashboardStats(userId: number): Promise<DashboardStats> {
  const response = await fetch(`${API_URL}/user/dashboard-stats/${userId}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    if (response.status === 401) {
      handleAuthError();
      throw new Error("Session expired. Please sign in again.");
    }
    
    const error = await response.json();
    throw new Error(error.detail || "Failed to fetch dashboard stats");
  }

  return await response.json();
}

