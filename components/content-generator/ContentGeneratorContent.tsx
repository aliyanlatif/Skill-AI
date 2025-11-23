"use client";

import { useState, useEffect } from "react";
import {
  generateLearningContent,
  getTechStacks,
  BackendTechStack,
} from "@/lib/backend-api";

export default function ContentGeneratorContent() {
  const [techStacks, setTechStacks] = useState<BackendTechStack[]>([]);
  const [selectedTechStack, setSelectedTechStack] = useState<string>("");
  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [generatedContent, setGeneratedContent] = useState<string>("");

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
    setGeneratedContent("");

    try {
      const response = await generateLearningContent({
        tech_stack: selectedTechStack,
        rating: selectedRating,
      });

      // Check if the content is an error message
      if (
        response.content &&
        (response.content.toLowerCase().includes("error") ||
          response.content.toLowerCase().includes("unavailable") ||
          response.content.toLowerCase().includes("unable"))
      ) {
        setError(response.content);
        setGeneratedContent("");
      } else {
        setGeneratedContent(response.content);
        setError("");
      }
    } catch (err: any) {
      console.error("Error generating content:", err);
      const errorMessage = err.message || "Failed to generate content";
      setError(errorMessage);
      setGeneratedContent("");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        Content Generator
      </h1>
      <p className="text-gray-600 mb-8">
        Generate personalized learning content for any tech stack
      </p>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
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
            {isGenerating ? "Generating Content..." : "Generate Content"}
          </button>
        </div>
      </div>

      {isGenerating && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-center space-x-2">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            <p className="text-gray-600">Generating content...</p>
          </div>
        </div>
      )}

      {generatedContent && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">
              Generated Content
            </h2>
            <button
              onClick={() => {
                navigator.clipboard.writeText(generatedContent);
              }}
              className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Copy
            </button>
          </div>
          <div className="prose max-w-none">
            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <pre className="whitespace-pre-wrap text-gray-700 font-sans text-sm leading-relaxed">
                {generatedContent}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
