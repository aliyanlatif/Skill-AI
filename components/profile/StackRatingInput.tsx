"use client";

import { StackRating, TechStack } from "@/lib/api";

interface StackRatingInputProps {
  stack: StackRating;
  techStacks: TechStack[];
  index: number;
  onStackChange: (index: number, stack: string) => void;
  onRatingChange: (index: number, rating: number) => void;
  onRemove: (index: number) => void;
  isLoading?: boolean;
  showError?: boolean;
}

export default function StackRatingInput({
  stack,
  techStacks,
  index,
  onStackChange,
  onRatingChange,
  onRemove,
  isLoading = false,
  showError = false,
}: StackRatingInputProps) {
  const handleRatingClick = (rating: number) => {
    onRatingChange(index, rating);
  };

  const isInvalid =
    showError && (!stack.stack.trim() || !stack.rating || stack.rating < 1);

  return (
    <div
      className={`bg-white rounded-lg border p-4 ${
        isInvalid ? "border-red-300 bg-red-50/30" : "border-gray-200"
      }`}
    >
      <div className="flex items-end gap-4">
        {/* Stack Name Dropdown */}
        <div className="flex-1">
          <label className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase">
            Stack Name
          </label>
          <select
            value={stack.stack}
            onChange={(e) => onStackChange(index, e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14b8a6] focus:border-transparent text-sm ${
              isInvalid || !stack.stack ? "border-red-300" : "border-gray-300"
            }`}
            disabled={isLoading}
          >
            <option value="">Select stack</option>
            {techStacks
              .filter((tech) => tech.is_active)
              .map((tech) => (
                <option key={tech.id} value={tech.name}>
                  {tech.name}
                </option>
              ))}
          </select>
        </div>

        {/* Current Rating */}
        <div className="flex-shrink-0">
          <label className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase">
            Current Rating
          </label>
          <div className="flex items-center gap-2">
            {/* Visual Rating Dots */}
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => handleRatingClick(rating)}
                  className={`w-4 h-4 rounded-full transition-colors ${
                    rating <= stack.rating ? "bg-[#14b8a6]" : "bg-gray-200"
                  } hover:opacity-80`}
                  aria-label={`Rating ${rating}`}
                />
              ))}
            </div>
            {/* Numerical Rating */}
            <span className="text-sm font-medium text-[#14b8a6] min-w-[3rem]">
              {stack.rating}/10
            </span>
          </div>
        </div>

        {/* Remove Button */}
        <div className="flex-shrink-0">
          <button
            type="button"
            onClick={() => onRemove(index)}
            className="flex items-center gap-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-2 rounded-lg transition-colors"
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
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
