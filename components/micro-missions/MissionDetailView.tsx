"use client";

import { useState } from "react";
import {
  CodingChallenge,
  Quiz,
  LearningMaterial,
  MissionStatusInfo,
  updateMissionStatus,
} from "@/lib/backend-api";
import QuizInteractive from "./QuizInteractive";
import CodingChallengeEditor from "./CodingChallengeEditor";

type MissionType = "coding_challenge" | "quiz" | "learning_material";

interface MissionDetailViewProps {
  missionType: MissionType;
  mission: CodingChallenge | Quiz | LearningMaterial;
  missionStatus: MissionStatusInfo;
  onBack: () => void;
  onStatusUpdate: () => void;
}

export default function MissionDetailView({
  missionType,
  mission,
  missionStatus,
  onBack,
  onStatusUpdate,
}: MissionDetailViewProps) {
  const [showQuiz, setShowQuiz] = useState(false);
  const [showChallenge, setShowChallenge] = useState(false);

  const handleMarkCompleted = async () => {
    try {
      await updateMissionStatus({
        mission_type: "learning_material",
        status: "completed",
      });
      onStatusUpdate();
    } catch (error) {
      console.error("Failed to update mission status:", error);
    }
  };

  // Quiz Detail View
  if (missionType === "quiz") {
    if (showQuiz) {
      return (
        <QuizInteractive
          quiz={mission as Quiz}
          onComplete={async (score, answers) => {
            try {
              await updateMissionStatus({
                mission_type: "quiz",
                status: score >= 60 ? "completed" : "in_progress",
                quiz_score: score,
                quiz_answers: answers,
              });
              onStatusUpdate();
              setShowQuiz(false);
            } catch (error) {
              console.error("Failed to update mission status:", error);
            }
          }}
          onBack={() => setShowQuiz(false)}
        />
      );
    }

    return (
      <div className="space-y-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          <span>Back to Missions</span>
        </button>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg
                className="w-6 h-6 text-purple-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {(mission as Quiz).title}
              </h2>
              <p className="text-sm text-gray-500">
                {(mission as Quiz).tech_stack} •{" "}
                {(mission as Quiz).estimated_time}
              </p>
            </div>
          </div>

          {missionStatus.quiz_status === "completed" ? (
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-purple-500 to-blue-500 text-white py-4 px-6 rounded-lg text-center">
                <p className="text-lg font-semibold">Quiz Completed</p>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <p className="text-green-700 font-semibold text-lg mb-4">
                  Quiz Completed! Score: {missionStatus.quiz_score || 0}%
                </p>
              </div>
              <button
                onClick={onBack}
                className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white py-3 px-6 rounded-lg font-medium hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-opacity"
              >
                Back to Missions
              </button>
            </div>
          ) : (
            <div className="mb-6">
              <p className="text-gray-700 mb-4">
                This quiz contains {(mission as Quiz).questions.length}{" "}
                questions. You'll have a timer for each question. Good luck!
              </p>
              <button
                onClick={() => setShowQuiz(true)}
                className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white py-3 px-6 rounded-lg font-medium hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-opacity"
              >
                Start Quiz
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Coding Challenge Detail View
  if (missionType === "coding_challenge") {
    if (showChallenge) {
      return (
        <CodingChallengeEditor
          challenge={mission as CodingChallenge}
          onComplete={async (passed, score, code) => {
            try {
              await updateMissionStatus({
                mission_type: "coding_challenge",
                status: passed ? "completed" : "in_progress",
                coding_challenge_code: code,
                coding_challenge_passed: passed,
                coding_challenge_score: score,
              });
              onStatusUpdate();
              setShowChallenge(false);
            } catch (error) {
              console.error("Failed to update mission status:", error);
            }
          }}
          onBack={() => setShowChallenge(false)}
        />
      );
    }

    return (
      <div className="space-y-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          <span>Back to Missions</span>
        </button>

        <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {(mission as CodingChallenge).title}
              </h2>
              <p className="text-sm text-gray-500">
                {(mission as CodingChallenge).tech_stack} •{" "}
                {(mission as CodingChallenge).difficulty} •{" "}
                {(mission as CodingChallenge).estimated_time}
              </p>
            </div>
          </div>
          <p className="text-gray-700 mb-4">
            {(mission as CodingChallenge).description}
          </p>
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <h3 className="font-semibold text-gray-900 mb-2">Instructions:</h3>
            <p className="text-sm text-gray-700 whitespace-pre-line">
              {(mission as CodingChallenge).instructions}
            </p>
          </div>
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Hint:</span>{" "}
              {(mission as CodingChallenge).example_solution_hint}
            </p>
          </div>

          <button
            onClick={() => setShowChallenge(true)}
            disabled={missionStatus.coding_challenge_status === "completed"}
            className="w-full bg-gradient-to-r from-blue-500 to-[#14b8a6] text-white py-3 px-6 rounded-lg font-medium hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
          >
            {missionStatus.coding_challenge_status === "completed"
              ? "Challenge Completed"
              : "Start Coding Challenge"}
          </button>

          {missionStatus.coding_challenge_status === "completed" && (
            <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-700 font-semibold">
                Challenge Completed! Score:{" "}
                {missionStatus.coding_challenge_score || 0}%
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Learning Material Detail View
  return (
    <div className="space-y-6">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        <span>Back to Missions</span>
      </button>

      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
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
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {(mission as LearningMaterial).title}
            </h2>
            <p className="text-sm text-gray-500">
              {(mission as LearningMaterial).tech_stack}
            </p>
          </div>
        </div>
        <p className="text-gray-700 mb-4">
          {(mission as LearningMaterial).summary}
        </p>
        <div className="space-y-2 mb-6">
          <h3 className="font-semibold text-gray-900">Resources:</h3>
          {(mission as LearningMaterial).links.map((link, idx) => (
            <a
              key={idx}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-[#14b8a6] hover:text-[#0d9488] hover:underline"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
              <span>{link.title}</span>
            </a>
          ))}
        </div>

        {missionStatus.learning_material_status !== "completed" && (
          <button
            onClick={handleMarkCompleted}
            className="w-full bg-gradient-to-r from-green-500 to-[#14b8a6] text-white py-3 px-6 rounded-lg font-medium hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-opacity"
          >
            Mark as Completed
          </button>
        )}

        {missionStatus.learning_material_status === "completed" && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-green-700 font-semibold">
              ✓ Learning Material Completed!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
