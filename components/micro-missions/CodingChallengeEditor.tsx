"use client";

import { useState } from "react";
import { CodingChallenge, evaluateChallenge } from "@/lib/backend-api";

interface CodingChallengeEditorProps {
  challenge: CodingChallenge;
  onComplete: (passed: boolean, score: number, code: string) => void;
  onBack: () => void;
}

export default function CodingChallengeEditor({
  challenge,
  onComplete,
  onBack,
}: CodingChallengeEditorProps) {
  const [code, setCode] = useState("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [evaluationResult, setEvaluationResult] = useState<{
    passed: boolean;
    score: number;
    feedback: string;
    issues: string[];
    suggestions: string[];
  } | null>(null);

  const handleSubmit = async () => {
    if (!code.trim()) {
      setError("Please write some code before submitting.");
      return;
    }

    setIsEvaluating(true);
    setError(null);
    try {
      const result = await evaluateChallenge(
        challenge.description + "\n\n" + challenge.instructions,
        code,
        challenge.tech_stack
      );
      setEvaluationResult(result);
    } catch (error) {
      console.error("Error evaluating code:", error);
      let errorMessage = "Failed to evaluate code. Please try again.";

      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      // Check if it's a network error
      if (
        errorMessage.includes("fetch") ||
        errorMessage.includes("network") ||
        errorMessage.includes("Failed to fetch")
      ) {
        errorMessage =
          "Unable to connect to the server. Please make sure the backend is running.";
      }

      setError(errorMessage);
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleContinue = () => {
    if (evaluationResult) {
      onComplete(evaluationResult.passed, evaluationResult.score, code);
    }
  };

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
        <span>Back</span>
      </button>

      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            {challenge.title}
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            {challenge.tech_stack} • {challenge.difficulty} •{" "}
            {challenge.estimated_time}
          </p>
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <h3 className="font-semibold text-gray-900 mb-2">Instructions:</h3>
            <p className="text-sm text-gray-700 whitespace-pre-line">
              {challenge.instructions}
            </p>
          </div>
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm text-gray-700">
              <span className="font-semibold">Hint:</span>{" "}
              {challenge.example_solution_hint}
            </p>
          </div>
        </div>

        {!evaluationResult ? (
          <>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Write your code here:
              </label>
              <textarea
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setError(null);
                }}
                className="w-full h-64 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                placeholder={`// Write your ${challenge.tech_stack} code here...`}
                spellCheck={false}
              />
            </div>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={isEvaluating || !code.trim()}
              className="w-full bg-gradient-to-r from-blue-500 to-[#14b8a6] text-white py-3 px-6 rounded-lg font-medium hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
            >
              {isEvaluating ? "Evaluating..." : "Submit Code"}
            </button>
          </>
        ) : (
          <div className="space-y-4">
            <div
              className={`rounded-lg p-4 border-2 ${
                evaluationResult.passed
                  ? "bg-green-50 border-green-200"
                  : "bg-red-50 border-red-200"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3
                  className={`text-lg font-bold ${
                    evaluationResult.passed ? "text-green-700" : "text-red-700"
                  }`}
                >
                  {evaluationResult.passed ? "✓ Passed!" : "✗ Failed"}
                </h3>
                <span
                  className={`text-2xl font-bold ${
                    evaluationResult.passed ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {evaluationResult.score}%
                </span>
              </div>
              <p className="text-sm text-gray-700 mb-3">
                {evaluationResult.feedback}
              </p>

              {evaluationResult.issues.length > 0 && (
                <div className="mb-3">
                  <h4 className="font-semibold text-gray-900 mb-1">Issues:</h4>
                  <ul className="list-disc list-inside text-sm text-gray-700">
                    {evaluationResult.issues.map((issue, idx) => (
                      <li key={idx}>{issue}</li>
                    ))}
                  </ul>
                </div>
              )}

              {evaluationResult.suggestions.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-1">
                    Suggestions:
                  </h4>
                  <ul className="list-disc list-inside text-sm text-gray-700">
                    {evaluationResult.suggestions.map((suggestion, idx) => (
                      <li key={idx}>{suggestion}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setEvaluationResult(null);
                  setCode("");
                  setError(null);
                }}
                className="flex-1 px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={handleContinue}
                className="flex-1 bg-gradient-to-r from-blue-500 to-[#14b8a6] text-white py-2 px-6 rounded-lg font-medium hover:opacity-90 transition-opacity"
              >
                Continue
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
