"use client";

import { useState, useEffect } from "react";
import {
  generateQuiz,
  getTechStacks,
  BackendTechStack,
  GenerateQuizResponse,
  QuizQuestion,
} from "@/lib/backend-api";
import QuizInteractive from "@/components/micro-missions/QuizInteractive";

export default function QuizContent() {
  const [techStacks, setTechStacks] = useState<BackendTechStack[]>([]);
  const [selectedTechStack, setSelectedTechStack] = useState<string>("");
  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [quiz, setQuiz] = useState<GenerateQuizResponse | null>(null);
  const [showQuiz, setShowQuiz] = useState(false);

  useEffect(() => {
    loadTechStacks();
  }, []);

  const loadTechStacks = async () => {
    try {
      const stacks = await getTechStacks();
      const activeStacks = stacks.filter((s) => s.is_active);
      setTechStacks(activeStacks);
      if (activeStacks.length > 0) {
        setSelectedTechStack(activeStacks[0].name);
      }
    } catch (err) {
      console.error("Error loading tech stacks:", err);
      setError("Failed to load tech stacks");
    }
  };

  const handleGenerate = async () => {
    if (!selectedTechStack) {
      setError("Please select a tech stack");
      return;
    }

    setIsGenerating(true);
    setError("");
    setQuiz(null);
    setShowQuiz(false);

    try {
      const response = await generateQuiz({
        tech_stack: selectedTechStack,
        rating: selectedRating,
      });
      setQuiz(response);
      setShowQuiz(true);
    } catch (err: any) {
      console.error("Error generating quiz:", err);
      setError(err.message || "Failed to generate quiz");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuizComplete = (score: number) => {
    setShowQuiz(false);
    setQuiz(null);
  };

  const handleBack = () => {
    setShowQuiz(false);
    setQuiz(null);
  };

  if (showQuiz && quiz) {
    // Convert to Quiz format expected by QuizInteractive
    const quizForComponent = {
      title: quiz.title,
      tech_stack: quiz.tech_stack,
      estimated_time: quiz.estimated_time,
      questions: quiz.questions.map((q) => ({
        question: q.question,
        options: q.options,
        correct_answer: q.correct_answer,
        explanation: q.explanation,
      })),
    };

    return (
      <QuizInteractive
        quiz={quizForComponent}
        onComplete={handleQuizComplete}
        onBack={handleBack}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        Interactive Quiz
      </h1>
      <p className="text-gray-600 mb-8">
        Generate and take a personalized quiz for any tech stack
      </p>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Tech Stack
            </label>
            <select
              value={selectedTechStack}
              onChange={(e) => setSelectedTechStack(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">Select a tech stack</option>
              {techStacks.map((stack) => (
                <option key={stack.id} value={stack.name}>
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
            onClick={handleGenerate}
            disabled={isGenerating || !selectedTechStack}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {isGenerating ? "Generating Quiz..." : "Generate Quiz"}
          </button>
        </div>
      </div>

      {isGenerating && (
        <div className="mt-6 bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-center space-x-2">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            <p className="text-gray-600">Generating quiz...</p>
          </div>
        </div>
      )}
    </div>
  );
}
