"use client";

import { useState, useEffect } from "react";
import {
  UserProfile,
  StackRating,
  TechStack,
  fetchJobRoles,
  fetchTechStacks,
  saveUserProfile,
  getUserId,
} from "@/lib/api";
import StackSection from "./StackSection";

interface ProfileFormProps {
  initialProfile?: UserProfile | null;
  onSave?: (profile: UserProfile) => void;
  isEditable?: boolean;
}

export default function ProfileForm({
  initialProfile,
  onSave,
  isEditable: initialEditable = false,
}: ProfileFormProps) {
  const [isEditing, setIsEditing] = useState(initialEditable);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [showStackErrors, setShowStackErrors] = useState(false);
  const [jobRoles, setJobRoles] = useState<string[]>([]);
  const [techStacks, setTechStacks] = useState<TechStack[]>([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(true);

  const [formData, setFormData] = useState<UserProfile>({
    name: "",
    current_role: "",
    current_stacks: [],
    target_stacks: [],
  });

  useEffect(() => {
    if (initialProfile) {
      setFormData(initialProfile);
    }
  }, [initialProfile]);

  useEffect(() => {
    async function loadOptions() {
      setIsLoadingOptions(true);
      try {
        const [roles, stacks] = await Promise.all([
          fetchJobRoles(),
          fetchTechStacks(),
        ]);
        setJobRoles(roles);
        setTechStacks(stacks);
      } catch (error) {
        console.error("Error loading options:", error);
      } finally {
        setIsLoadingOptions(false);
      }
    }

    loadOptions();
  }, []);

  const handleAddStack = (
    stacks: StackRating[],
    setStacks: (stacks: StackRating[]) => void
  ) => {
    const newStack: StackRating = { stack: "", rating: 5 };
    setStacks([...stacks, newStack]);
  };

  const handleUpdateStack = (
    stacks: StackRating[],
    setStacks: (stacks: StackRating[]) => void,
    index: number,
    field: "stack" | "rating",
    value: string | number
  ) => {
    const updated = [...stacks];
    updated[index] = { ...updated[index], [field]: value };
    setStacks(updated);
    // Clear error state when user starts fixing issues
    if (showStackErrors) {
      setShowStackErrors(false);
      setError("");
    }
  };

  const handleRemoveStack = (
    stacks: StackRating[],
    setStacks: (stacks: StackRating[]) => void,
    index: number
  ) => {
    setStacks(stacks.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setError("");

    if (!formData.name.trim()) {
      setError("Name is required");
      return;
    }

    if (!formData.current_role) {
      setError("Current role is required");
      return;
    }

    // Validate current stacks
    const invalidCurrentStacks = formData.current_stacks.filter(
      (stack) => !stack.stack.trim() || !stack.rating || stack.rating < 1
    );
    if (invalidCurrentStacks.length > 0) {
      setShowStackErrors(true);
      setError(
        "Please ensure all current stacks have both a stack name and rating selected."
      );
      return;
    }

    // Validate target stacks
    const invalidTargetStacks = formData.target_stacks.filter(
      (stack) => !stack.stack.trim() || !stack.rating || stack.rating < 1
    );
    if (invalidTargetStacks.length > 0) {
      setShowStackErrors(true);
      setError(
        "Please ensure all target stacks have both a stack name and rating selected."
      );
      return;
    }

    setShowStackErrors(false);

    setIsSaving(true);
    try {
      // Filter out empty stacks before saving
      const profileToSave = {
        ...formData,
        current_stacks: formData.current_stacks.filter(
          (stack) => stack.stack.trim() && stack.rating >= 1
        ),
        target_stacks: formData.target_stacks.filter(
          (stack) => stack.stack.trim() && stack.rating >= 1
        ),
      };

      const success = await saveUserProfile(profileToSave);
      if (success) {
        setIsEditing(false);
        if (onSave) {
          onSave(profileToSave);
        }
      } else {
        setError("Failed to save profile. Please try again.");
      }
    } catch (err) {
      setError("An error occurred while saving. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (initialProfile) {
      setFormData(initialProfile);
    } else {
      setFormData({
        name: "",
        current_role: "",
        current_stacks: [],
        target_stacks: [],
      });
    }
    setIsEditing(false);
    setError("");
  };

  if (!isEditing && initialProfile && initialProfile.name) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Profile</h2>
          <button
            onClick={() => setIsEditing(true)}
            className="px-4 py-2 bg-[#14b8a6] text-white rounded-lg hover:opacity-90 transition-opacity"
          >
            Edit
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Name</label>
            <div className="mt-1 flex items-center gap-2">
              <p className="text-gray-900">{formData.name}</p>
              {getUserId() && (
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  ID: {getUserId()}
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              Current Role
            </label>
            <p className="mt-1 text-gray-900">{formData.current_role}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              Current Stacks
            </label>
            {formData.current_stacks.length > 0 ? (
              <div className="mt-2 space-y-2">
                {formData.current_stacks.map((stack, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded"
                  >
                    <span className="text-gray-900">{stack.stack}</span>
                    <span className="text-sm text-gray-600">
                      Rating: {stack.rating}/10
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-gray-500">No stacks added</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">
              Target Stacks
            </label>
            {formData.target_stacks.length > 0 ? (
              <div className="mt-2 space-y-2">
                {formData.target_stacks.map((stack, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded"
                  >
                    <span className="text-gray-900">{stack.stack}</span>
                    <span className="text-sm text-gray-600">
                      Rating: {stack.rating}/10
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-gray-500">No stacks added</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {initialProfile?.name ? "Edit Profile" : "Complete Your Profile"}
      </h2>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14b8a6] focus:border-transparent"
            placeholder="Enter your name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Current Role <span className="text-red-500">*</span>
          </label>
          <select
            value={formData.current_role}
            onChange={(e) =>
              setFormData({ ...formData, current_role: e.target.value })
            }
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#14b8a6] focus:border-transparent"
            required
            disabled={isLoadingOptions}
          >
            <option value="">Select role</option>
            {jobRoles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </div>

        <StackSection
          title="Current Stacks"
          stacks={formData.current_stacks}
          techStacks={techStacks}
          onAdd={() =>
            handleAddStack(formData.current_stacks, (stacks) =>
              setFormData({ ...formData, current_stacks: stacks })
            )
          }
          onStackChange={(idx, stack) =>
            handleUpdateStack(
              formData.current_stacks,
              (stacks) => setFormData({ ...formData, current_stacks: stacks }),
              idx,
              "stack",
              stack
            )
          }
          onRatingChange={(idx, rating) =>
            handleUpdateStack(
              formData.current_stacks,
              (stacks) => setFormData({ ...formData, current_stacks: stacks }),
              idx,
              "rating",
              rating
            )
          }
          onRemove={(idx) =>
            handleRemoveStack(
              formData.current_stacks,
              (stacks) => setFormData({ ...formData, current_stacks: stacks }),
              idx
            )
          }
          isLoading={isLoadingOptions}
          showErrors={showStackErrors}
        />

        <StackSection
          title="Target Stacks"
          stacks={formData.target_stacks}
          techStacks={techStacks}
          onAdd={() =>
            handleAddStack(formData.target_stacks, (stacks) =>
              setFormData({ ...formData, target_stacks: stacks })
            )
          }
          onStackChange={(idx, stack) =>
            handleUpdateStack(
              formData.target_stacks,
              (stacks) => setFormData({ ...formData, target_stacks: stacks }),
              idx,
              "stack",
              stack
            )
          }
          onRatingChange={(idx, rating) =>
            handleUpdateStack(
              formData.target_stacks,
              (stacks) => setFormData({ ...formData, target_stacks: stacks }),
              idx,
              "rating",
              rating
            )
          }
          onRemove={(idx) =>
            handleRemoveStack(
              formData.target_stacks,
              (stacks) => setFormData({ ...formData, target_stacks: stacks }),
              idx
            )
          }
          isLoading={isLoadingOptions}
          showErrors={showStackErrors}
        />

        <div className="flex gap-3 pt-4">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 bg-gradient-to-r from-blue-500 to-[#14b8a6] text-white py-2.5 px-4 rounded-lg font-medium hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#14b8a6] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
          {initialProfile?.name && (
            <button
              onClick={handleCancel}
              disabled={isSaving}
              className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
