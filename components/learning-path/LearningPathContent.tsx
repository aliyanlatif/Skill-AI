"use client";

import { useState, useEffect } from "react";
import {
  generateJourney,
  getUserJourneys,
  getJourneyById,
  completeJourneyStage,
  awardXpForStage,
  getTechStacks,
  BackendTechStack,
  Journey,
  JourneyStage,
} from "@/lib/backend-api";
import JourneyQuizInteractive from "./JourneyQuizInteractive";

function getUserId(): number | null {
  if (typeof window === "undefined") return null;
  const userId = localStorage.getItem("skillpilot_user_id");
  return userId ? parseInt(userId, 10) : null;
}

interface WeekData {
  weekNumber: number;
  stages: JourneyStage[];
  isUnlocked: boolean;
  isCompleted: boolean;
  totalXP: number;
}

export default function LearningPathContent() {
  const [userId, setUserId] = useState<number | null>(null);
  const [journey, setJourney] = useState<Journey | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [techStacks, setTechStacks] = useState<BackendTechStack[]>([]);
  const [selectedTechStackId, setSelectedTechStackId] = useState<number>(0);
  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [weeks, setWeeks] = useState<WeekData[]>([]);
  const [completedMaterials, setCompletedMaterials] = useState<Set<number>>(
    new Set()
  );
  const [selectedWeek, setSelectedWeek] = useState<WeekData | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    const id = getUserId();
    setUserId(id);
    if (id) {
      loadTechStacks();
      loadJourney(id);
    }
  }, []);

  const loadTechStacks = async () => {
    try {
      const stacks = await getTechStacks();
      setTechStacks(stacks.filter((s) => s.is_active));
      if (stacks.length > 0) {
        setSelectedTechStackId(stacks[0].id);
      }
    } catch (err) {
      console.error("Error loading tech stacks:", err);
    }
  };

  const loadJourney = async (id: number) => {
    setIsLoading(true);
    setError("");
    try {
      const journeys = await getUserJourneys(id);
      console.log("Fetched journeys:", journeys);
      if (journeys.length > 0) {
        // Get the most recent journey - it already has stages
        const latestJourney = journeys[0];
        console.log("Latest journey from list:", latestJourney);
        console.log("Stages count:", latestJourney.stages?.length || 0);
        console.log("Stages data:", latestJourney.stages);

        if (
          latestJourney &&
          latestJourney.stages &&
          latestJourney.stages.length > 0
        ) {
          setJourney(latestJourney);
          organizeJourneyIntoWeeks(latestJourney);
        } else {
          console.warn("Journey loaded but no stages found");
          setJourney(latestJourney); // Still set journey even without stages
          setWeeks([]);
        }
      } else {
        console.log("No journeys found for user");
        setJourney(null);
      }
    } catch (err: any) {
      console.error("Error loading journey:", err);
      setError(err.message || "Failed to load journey");
      setJourney(null);
    } finally {
      setIsLoading(false);
    }
  };

  const organizeJourneyIntoWeeks = (journeyData: Journey) => {
    const stages = journeyData.stages || [];
    const weeksData: WeekData[] = [];

    console.log("Organizing journey into weeks. Stages:", stages.length);
    console.log("Stages array:", stages);

    if (!stages || stages.length === 0) {
      console.log("No stages found, setting weeks to empty array");
      setWeeks([]);
      return;
    }

    // Each stage IS a week - sort by position to ensure correct order
    const sortedStages = [...stages].sort(
      (a, b) => (a.position || 0) - (b.position || 0)
    );
    console.log("Sorted stages:", sortedStages);

    // Map each stage to a week
    sortedStages.forEach((stage, index) => {
      const weekNumber = stage.position || index + 1;

      // Week 1 is always unlocked, others are unlocked if previous week is completed
      const isUnlocked =
        weekNumber === 1 ||
        (weeksData.length > 0 && weeksData[weeksData.length - 1].isCompleted);

      const isCompleted = stage.status === "completed";
      // Fixed 100 XP for week completion
      const totalXP = 100;

      weeksData.push({
        weekNumber,
        stages: [stage], // Each week contains only one stage
        isUnlocked,
        isCompleted,
        totalXP,
      });
    });

    console.log("Organized into weeks:", weeksData.length, weeksData);
    setWeeks(weeksData);
  };

  const handleGenerateJourney = async () => {
    if (!userId || !selectedTechStackId) {
      setError("Please select a tech stack");
      return;
    }

    setIsGenerating(true);
    setError("");

    try {
      const response = await generateJourney({
        tech_stack_id: selectedTechStackId,
        tech_stack_rating: selectedRating,
        user_id: userId,
      });

      // Reload the journey
      await loadJourney(userId);
    } catch (err: any) {
      console.error("Error generating journey:", err);
      setError(err.message || "Failed to generate journey");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleMarkMaterialDone = async (
    journeyId: number,
    stageId: number,
    materialIndex: number
  ) => {
    if (!userId || !journey) return;

    const materialKey = `${journeyId}-${stageId}-${materialIndex}`;
    const numericKey = parseInt(materialKey.replace(/-/g, ""), 10) || 0;

    setCompletedMaterials((prev) => new Set(prev).add(numericKey));

    // Check if all materials in the stage are done
    const stage = journey.stages.find((s) => s.journey_stage_id === stageId);
    if (!stage || stage.status === "completed") return;

    // For now, we'll consider a stage complete when reading is done
    // In a real implementation, you'd track each material separately
    const allMaterialsDone = true; // Simplified for now

    if (allMaterialsDone) {
      try {
        // Complete the stage
        const completeResult = await completeJourneyStage(
          journeyId,
          stage.journey_stage_id,
          userId
        );

        // Award XP
        await awardXpForStage(journeyId, stage.journey_stage_id, userId);

        // Reload journey to get updated status and unlock next week
        const updatedJourney = await getJourneyById(journeyId, userId);
        setJourney(updatedJourney);
        organizeJourneyIntoWeeks(updatedJourney);

        // If all stages are completed, show completion message
        if (completeResult.all_stages_completed) {
          // Reload to get final journey status
          await loadJourney(userId);
        }
      } catch (err: any) {
        console.error("Error completing stage:", err);
        setError(err.message || "Failed to complete stage");
      }
    }
  };

  const handleStartJourney = async () => {
    if (!userId || !journey) return;

    try {
      // Mark journey as in progress if it's planned
      // This would require a separate endpoint, but for now we'll just load it
      await loadJourney(userId);
    } catch (err: any) {
      console.error("Error starting journey:", err);
      setError(err.message || "Failed to start journey");
    }
  };

  const handleWeekClick = (week: WeekData) => {
    if (!week.isUnlocked) return;
    setSelectedWeek(week);
    setShowQuiz(false);
  };

  const handleBackToOverview = () => {
    setSelectedWeek(null);
    setShowQuiz(false);
  };

  const handleQuizComplete = async (score: number) => {
    if (!selectedWeek || !userId || !journey || score < 60) {
      setShowQuiz(false);
      return;
    }

    try {
      const stage = selectedWeek.stages[0];
      // Complete the stage
      const completeResult = await completeJourneyStage(
        journey.journey_id,
        stage.journey_stage_id,
        userId
      );

      // Award XP
      await awardXpForStage(journey.journey_id, stage.journey_stage_id, userId);

      // Reload journey to get updated status and unlock next week
      await loadJourney(userId);

      // Go back to overview
      setSelectedWeek(null);
      setShowQuiz(false);
    } catch (err: any) {
      console.error("Error completing quiz:", err);
      setError(err.message || "Failed to complete quiz");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!journey) {
    return (
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Your Personalized Learning Journey
        </h1>
        <p className="text-gray-600 mb-8">
          Generate a personalized learning path based on your tech stack goals
        </p>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Tech Stack
            </label>
            <select
              value={selectedTechStackId}
              onChange={(e) =>
                setSelectedTechStackId(parseInt(e.target.value, 10))
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value={0}>Select a tech stack</option>
              {techStacks.map((stack) => (
                <option key={stack.id} value={stack.id}>
                  {stack.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Target Rating (1-10)
            </label>
            <input
              type="range"
              min="1"
              max="10"
              value={selectedRating}
              onChange={(e) => setSelectedRating(parseInt(e.target.value, 10))}
              className="w-full"
            />
            <div className="text-center text-gray-600 mt-1">
              {selectedRating}/10
            </div>
          </div>

          <button
            onClick={handleGenerateJourney}
            disabled={isGenerating || !selectedTechStackId}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isGenerating ? "Generating..." : "Generate Journey"}
          </button>
        </div>
      </div>
    );
  }

  const isJourneyCompleted = journey.status === "completed";
  // Each stage is a week, so total weeks = number of stages
  const stagesCount = journey.stages?.length || 0;
  const totalWeeks = weeks.length > 0 ? weeks.length : stagesCount;

  // Show quiz view
  if (showQuiz && selectedWeek) {
    const stage = selectedWeek.stages[0];
    return (
      <div className="max-w-4xl mx-auto">
        <JourneyQuizInteractive
          stage={stage}
          onComplete={handleQuizComplete}
          onBack={handleBackToOverview}
        />
      </div>
    );
  }

  // Show detail view
  if (selectedWeek) {
    const stage = selectedWeek.stages[0];
    return (
      <div className="max-w-4xl mx-auto">
        <button
          onClick={handleBackToOverview}
          className="mb-4 flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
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
          <span>Back to Overview</span>
        </button>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {stage.title}
          </h1>
          {stage.description && (
            <p className="text-gray-600 mb-6">{stage.description}</p>
          )}

          {stage.reading_text && (
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-3">
                Learning Material
              </h2>
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <p className="text-gray-700 whitespace-pre-wrap">
                  {stage.reading_text}
                </p>
              </div>
            </div>
          )}

          {stage.quizzes && stage.quizzes.length > 0 && (
            <div className="mt-6">
              <button
                onClick={() => setShowQuiz(true)}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
              >
                Take Quiz
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Show overview view
  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        Your Personalized Learning Journey
      </h1>
      <p className="text-gray-600 mb-6">
        {totalWeeks > 0 ? `${totalWeeks}-week roadmap to ` : ""}
        {journey.title || "Your Journey"}
      </p>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      {isJourneyCompleted && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-800 font-semibold mb-2">
            🎉 Congratulations! You've completed your journey!
          </p>
          <button
            onClick={handleGenerateJourney}
            className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-2 px-4 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700"
          >
            Generate New Journey
          </button>
        </div>
      )}

      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6 mb-6 text-white">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">{journey.title}</h2>
            {journey.description && (
              <p className="text-white/80 text-sm mt-1 line-clamp-1">
                {journey.description}
              </p>
            )}
          </div>
          <div className="bg-white/20 rounded-lg px-4 py-2">
            <div className="text-3xl font-bold">{totalWeeks}</div>
            <div className="text-sm">Weeks</div>
          </div>
        </div>
      </div>

      {stagesCount === 0 && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-yellow-800">
            This journey has no weeks yet. Please check the backend or generate
            a new journey.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {weeks.length > 0 ? (
          weeks.map((week) => {
            const firstStage = week.stages[0];
            const estimatedHours = 2; // Rough estimate per week

            return (
              <div
                key={week.weekNumber}
                onClick={() => handleWeekClick(week)}
                className={`bg-white rounded-lg shadow-md p-6 cursor-pointer transition-all ${
                  !week.isUnlocked
                    ? "opacity-60 cursor-not-allowed"
                    : "hover:shadow-lg hover:scale-[1.01]"
                }`}
              >
                <div className="flex items-start">
                  <div
                    className={`w-3 h-3 rounded-full mr-4 mt-2 flex-shrink-0 ${
                      week.isUnlocked ? "bg-blue-500" : "bg-gray-300"
                    }`}
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xl font-bold text-blue-600">
                        Week {week.weekNumber}:{" "}
                        {firstStage?.title || "Learning Stage"}
                      </h3>
                      {week.isCompleted && (
                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                          Completed
                        </span>
                      )}
                      {!week.isUnlocked && (
                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm font-semibold">
                          Locked
                        </span>
                      )}
                    </div>

                    {firstStage?.description && (
                      <p className="text-gray-600 mb-3 line-clamp-1">
                        {firstStage.description}
                      </p>
                    )}

                    <div className="flex gap-2 mt-4">
                      <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold">
                        {estimatedHours} hours
                      </span>
                      <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-semibold">
                        {week.totalXP} XP
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-white rounded-lg shadow-md p-6">
            <p className="text-gray-600">
              No weeks available. Please check if the journey has stages.
            </p>
          </div>
        )}
      </div>

      {journey.status === "planned" && (
        <div className="mt-8 flex justify-between">
          <button
            onClick={() => setJourney(null)}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300"
          >
            ← Back
          </button>
          <button
            onClick={handleStartJourney}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700"
          >
            Start Journey →
          </button>
        </div>
      )}
    </div>
  );
}
