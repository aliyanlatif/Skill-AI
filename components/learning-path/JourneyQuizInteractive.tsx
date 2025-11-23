"use client";

import { useState, useEffect } from "react";
import { JourneyStage } from "@/lib/backend-api";

interface JourneyQuizInteractiveProps {
  stage: JourneyStage;
  onComplete: (score: number) => void;
  onBack: () => void;
}

const QUESTION_TIME_LIMIT = 60; // 60 seconds per question

export default function JourneyQuizInteractive({
  stage,
  onComplete,
  onBack,
}: JourneyQuizInteractiveProps) {
  const quizzes = stage.quizzes || [];
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [timeRemaining, setTimeRemaining] = useState(QUESTION_TIME_LIMIT);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const currentQuiz = quizzes[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === quizzes.length - 1;

  // Timer effect
  useEffect(() => {
    if (showResults || isSubmitted || !currentQuiz) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleNext();
          return QUESTION_TIME_LIMIT;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentQuestionIndex, showResults, isSubmitted, currentQuiz]);

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const handleNext = () => {
    if (isLastQuestion) {
      handleSubmit();
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setTimeRemaining(QUESTION_TIME_LIMIT);
    }
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
    setShowResults(true);
  };

  const calculateScore = () => {
    let correct = 0;
    quizzes.forEach((quiz, idx) => {
      // correct_option is a number (index) or string (answer text)
      let correctIndex: number;
      if (typeof quiz.correct_option === "number") {
        correctIndex = quiz.correct_option;
      } else {
        correctIndex = quiz.options.findIndex(
          (opt) => opt === quiz.correct_option
        );
      }
      if (selectedAnswers[idx] === correctIndex) {
        correct++;
      }
    });
    return Math.round((correct / quizzes.length) * 100);
  };

  if (quizzes.length === 0) {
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
          <p className="text-gray-600">No quiz available for this stage.</p>
        </div>
      </div>
    );
  }

  if (showResults) {
    const score = calculateScore();
    const passed = score >= 60;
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
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Quiz Results
            </h2>
            <div
              className={`text-4xl font-bold mb-2 ${
                passed ? "text-green-600" : "text-red-600"
              }`}
            >
              {score}%
            </div>
            <p className="text-gray-600">
              You got{" "}
              {
                quizzes.filter((quiz, idx) => {
                  let correctIndex: number;
                  if (typeof quiz.correct_option === "number") {
                    correctIndex = quiz.correct_option;
                  } else {
                    correctIndex = quiz.options.findIndex(
                      (opt) => opt === quiz.correct_option
                    );
                  }
                  return selectedAnswers[idx] === correctIndex;
                }).length
              }{" "}
              out of {quizzes.length} questions correct
            </p>
            {passed ? (
              <p className="text-green-600 font-semibold mt-2">
                Congratulations! You passed the quiz!
              </p>
            ) : (
              <p className="text-red-600 font-semibold mt-2">
                You need at least 60% to pass. Please try again.
              </p>
            )}
          </div>

          <div className="space-y-4">
            {quizzes.map((quiz, idx) => {
              const userAnswer = selectedAnswers[idx];
              let correctIndex: number;
              if (typeof quiz.correct_option === "number") {
                correctIndex = quiz.correct_option;
              } else {
                correctIndex = quiz.options.findIndex(
                  (opt) => opt === quiz.correct_option
                );
              }
              const isCorrect = userAnswer === correctIndex;

              return (
                <div
                  key={idx}
                  className={`border-2 rounded-lg p-4 ${
                    isCorrect
                      ? "border-green-200 bg-green-50"
                      : "border-red-200 bg-red-50"
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <p className="font-semibold text-gray-900">
                      {idx + 1}. {quiz.question}
                    </p>
                    {isCorrect ? (
                      <span className="text-green-600 font-bold">
                        ✓ Correct
                      </span>
                    ) : (
                      <span className="text-red-600 font-bold">
                        ✗ Incorrect
                      </span>
                    )}
                  </div>
                  <div className="space-y-2 mb-3">
                    {quiz.options.map((option, optIdx) => {
                      const isSelected = userAnswer === optIdx;
                      const isCorrectOption = optIdx === correctIndex;

                      return (
                        <div
                          key={optIdx}
                          className={`p-2 rounded ${
                            isCorrectOption
                              ? "bg-green-100 border border-green-300"
                              : isSelected
                              ? "bg-red-100 border border-red-300"
                              : "bg-gray-50"
                          }`}
                        >
                          <span className="text-sm text-gray-700">
                            {option}
                          </span>
                          {isCorrectOption && (
                            <span className="ml-2 text-xs text-green-700 font-semibold">
                              (Correct Answer)
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {passed ? (
            <button
              onClick={() => onComplete(score)}
              className="w-full mt-6 bg-gradient-to-r from-purple-500 to-blue-500 text-white py-3 px-6 rounded-lg font-medium hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-opacity"
            >
              Continue
            </button>
          ) : (
            <button
              onClick={() => {
                setCurrentQuestionIndex(0);
                setSelectedAnswers([]);
                setTimeRemaining(QUESTION_TIME_LIMIT);
                setIsSubmitted(false);
                setShowResults(false);
              }}
              className="w-full mt-6 bg-gradient-to-r from-purple-500 to-blue-500 text-white py-3 px-6 rounded-lg font-medium hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-opacity"
            >
              Retry Quiz
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!currentQuiz) return null;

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
        {/* Progress and Timer */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-sm text-gray-600">
              Question {currentQuestionIndex + 1} of {quizzes.length}
            </p>
            <div className="w-48 bg-gray-200 rounded-full h-2 mt-2">
              <div
                className="bg-purple-600 h-2 rounded-full transition-all"
                style={{
                  width: `${
                    ((currentQuestionIndex + 1) / quizzes.length) * 100
                  }%`,
                }}
              ></div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600 mb-1">Time Remaining</p>
            <div
              className={`text-2xl font-bold ${
                timeRemaining <= 10 ? "text-red-600" : "text-gray-900"
              }`}
            >
              {Math.floor(timeRemaining / 60)}:
              {(timeRemaining % 60).toString().padStart(2, "0")}
            </div>
          </div>
        </div>

        {/* Question */}
        <div className="mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">
            {currentQuiz.question}
          </h3>
          <div className="space-y-3">
            {currentQuiz.options.map((option, optIdx) => (
              <button
                key={optIdx}
                onClick={() => handleAnswerSelect(optIdx)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                  selectedAnswers[currentQuestionIndex] === optIdx
                    ? "border-purple-500 bg-purple-50"
                    : "border-gray-200 hover:border-purple-300 hover:bg-purple-50"
                }`}
              >
                <span className="text-gray-900">{option}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex gap-3">
          {currentQuestionIndex > 0 && (
            <button
              onClick={() => {
                setCurrentQuestionIndex(currentQuestionIndex - 1);
                setTimeRemaining(QUESTION_TIME_LIMIT);
              }}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Previous
            </button>
          )}
          <button
            onClick={handleNext}
            disabled={selectedAnswers[currentQuestionIndex] === undefined}
            className="flex-1 bg-gradient-to-r from-purple-500 to-blue-500 text-white py-2 px-6 rounded-lg font-medium hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
          >
            {isLastQuestion ? "Submit Quiz" : "Next Question"}
          </button>
        </div>
      </div>
    </div>
  );
}
