"use client";

import { StackRating, TechStack } from "@/lib/api";
import StackRatingInput from "./StackRatingInput";

interface StackSectionProps {
  title: string;
  stacks: StackRating[];
  techStacks: TechStack[];
  onAdd: () => void;
  onStackChange: (index: number, stack: string) => void;
  onRatingChange: (index: number, rating: number) => void;
  onRemove: (index: number) => void;
  isLoading?: boolean;
  showErrors?: boolean;
}

export default function StackSection({
  title,
  stacks,
  techStacks,
  onAdd,
  onStackChange,
  onRatingChange,
  onRemove,
  isLoading = false,
  showErrors = false,
}: StackSectionProps) {
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-semibold text-gray-900">
          {title}{" "}
          <span className="text-[#14b8a6] font-normal">
            ({stacks.length} {stacks.length === 1 ? "skill" : "skills"})
          </span>
        </h3>
        <button
          type="button"
          onClick={onAdd}
          className="text-sm font-medium text-[#14b8a6] hover:text-[#0d9488] transition-colors"
        >
          + Add Stack
        </button>
      </div>

      <div className="space-y-3">
        {stacks.length === 0 ? (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
            <p className="text-sm text-gray-500">No stacks added yet</p>
          </div>
        ) : (
          stacks.map((stack, idx) => (
            <StackRatingInput
              key={idx}
              stack={stack}
              techStacks={techStacks}
              index={idx}
              onStackChange={onStackChange}
              onRatingChange={onRatingChange}
              onRemove={onRemove}
              isLoading={isLoading}
              showError={showErrors}
            />
          ))
        )}
      </div>
    </div>
  );
}
