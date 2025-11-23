"use client";

import { useEffect, useState } from "react";
import {
  MicroMissionsResponse,
  CodingChallenge,
  Quiz,
  LearningMaterial,
  getDailyMicroMissions,
  MissionStatusInfo,
} from "@/lib/backend-api";
import MissionDetailView from "./MissionDetailView";

type MissionType = "coding_challenge" | "quiz" | "learning_material" | null;

export default function MicroMissionsContent() {
  const [missions, setMissions] = useState<MicroMissionsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMission, setSelectedMission] = useState<MissionType>(null);

  const loadMissions = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await getDailyMicroMissions();
      setMissions(data);
    } catch (err) {
      console.error("Error loading micro missions:", err);
      setError(err instanceof Error ? err.message : "Failed to load missions");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMissions();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading missions...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
        {error}
      </div>
    );
  }

  if (!missions) {
    return (
      <div className="text-gray-600">No missions available at this time.</div>
    );
  }

  // If a mission is selected, show detail view
  if (selectedMission) {
    return (
      <MissionDetailView
        missionType={selectedMission}
        mission={
          selectedMission === "coding_challenge"
            ? missions.coding_challenge
            : selectedMission === "quiz"
            ? missions.quiz
            : missions.learning_material
        }
        missionStatus={missions.status}
        onBack={() => setSelectedMission(null)}
        onStatusUpdate={async () => {
          // Reload missions to get updated status
          await loadMissions();
        }}
      />
    );
  }

  // Calculate daily progress from status
  const status = missions.status;
  const completedMissions = [
    status.coding_challenge_status,
    status.quiz_status,
    status.learning_material_status,
  ].filter((s) => s === "completed").length;
  const totalMissions = 3;
  const xpToday =
    (status.coding_challenge_score || 0) +
    (status.quiz_score || 0) +
    (status.learning_material_status === "completed" ? 30 : 0);

  return (
    <div className="space-y-6">
      {/* Daily Goal Banner */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm text-white/90 mb-1">Daily Goal</p>
            <p className="text-3xl font-bold mb-2">
              {completedMissions} / {totalMissions} Missions
            </p>
            <div className="w-full bg-white/20 rounded-full h-2.5">
              <div
                className="bg-white rounded-full h-2.5"
                style={{
                  width: `${(completedMissions / totalMissions) * 100}%`,
                }}
              ></div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-white/90 mb-1">XP Today</p>
            <p className="text-3xl font-bold">+{xpToday}</p>
          </div>
        </div>
      </div>

      {/* Mission Cards */}
      <div className="space-y-3">
        {/* Coding Challenge Card */}
        <div
          onClick={() => setSelectedMission("coding_challenge")}
          className={`${
            status.coding_challenge_status === "completed"
              ? "bg-green-50 border-2 border-green-200"
              : "bg-white border-2 border-blue-200"
          } rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 flex-1">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                {status.coding_challenge_status === "completed" ? (
                  <svg
                    className="w-6 h-6 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="10" fill="red" />
                    <circle cx="12" cy="12" r="6" fill="white" />
                    <circle cx="12" cy="12" r="2" fill="red" />
                  </svg>
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">
                  {"Coding Challenge: "}
                  {missions.coding_challenge.title}
                </h3>
                <p className="text-sm text-gray-600">
                  {status.coding_challenge_status === "completed"
                    ? "Completed"
                    : status.coding_challenge_status === "in_progress"
                    ? "In Progress"
                    : "Pending"}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p
                className={`text-lg font-bold ${
                  status.coding_challenge_status === "completed"
                    ? "text-green-600"
                    : "text-blue-600"
                }`}
              >
                {status.coding_challenge_status === "completed"
                  ? `+${status.coding_challenge_score || 35} XP`
                  : "+35 XP"}
              </p>
            </div>
          </div>
        </div>

        {/* Quiz Card */}
        <div
          onClick={() => setSelectedMission("quiz")}
          className={`${
            status.quiz_status === "completed"
              ? "bg-green-50 border-2 border-green-200"
              : "bg-white border-2 border-blue-200"
          } rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 flex-1">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center flex-shrink-0 border-2 border-red-500">
                {status.quiz_status === "completed" ? (
                  <svg
                    className="w-6 h-6 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="10" fill="red" />
                    <circle cx="12" cy="12" r="6" fill="white" />
                    <circle cx="12" cy="12" r="2" fill="red" />
                  </svg>
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">
                  {"Quiz: "}
                  {missions.quiz.title}
                </h3>
                <p className="text-sm text-gray-600">
                  {status.quiz_status === "completed"
                    ? "Completed"
                    : status.quiz_status === "in_progress"
                    ? "In Progress"
                    : "Available"}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p
                className={`text-lg font-bold ${
                  status.quiz_status === "completed"
                    ? "text-green-600"
                    : "text-blue-600"
                }`}
              >
                {status.quiz_status === "completed"
                  ? `+${status.quiz_score || 40} XP`
                  : "+40 XP"}
              </p>
            </div>
          </div>
        </div>

        {/* Learning Material Card */}
        <div
          onClick={() => setSelectedMission("learning_material")}
          className={`${
            status.learning_material_status === "completed"
              ? "bg-green-50 border-2 border-green-200"
              : "bg-white border-2 border-blue-200"
          } rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 flex-1">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center flex-shrink-0 border-2 border-red-500">
                {status.learning_material_status === "completed" ? (
                  <svg
                    className="w-6 h-6 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="10" fill="red" />
                    <circle cx="12" cy="12" r="6" fill="white" />
                    <circle cx="12" cy="12" r="2" fill="red" />
                  </svg>
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">
                  {"Learning Material: "}
                  {missions.learning_material.title}
                </h3>
                <p className="text-sm text-gray-600">
                  {status.learning_material_status === "completed"
                    ? "Completed"
                    : status.learning_material_status === "in_progress"
                    ? "In Progress"
                    : "Available"}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p
                className={`text-lg font-bold ${
                  status.learning_material_status === "completed"
                    ? "text-green-600"
                    : "text-blue-600"
                }`}
              >
                +30 XP
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
