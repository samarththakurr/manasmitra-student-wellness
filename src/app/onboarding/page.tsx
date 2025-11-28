"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Heart, Shield, Smile } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { motion, AnimatePresence } from "motion/react";

const ONBOARDING_QUESTIONS = [
  {
    id: "concern",
    title: "What's on your mind today?",
    subtitle: "Choose what best describes how you're feeling",
    icon: Heart,
    options: [
      { value: "stress", label: "Academic stress" },
      { value: "anxiety", label: "Anxiety or worry" },
      { value: "loneliness", label: "Feeling alone" },
      { value: "motivation", label: "Low motivation" },
      { value: "self", label: "Self-discovery" },
      { value: "other", label: "Something else" },
    ],
  },
  {
    id: "intensity",
    title: "How much is this affecting you right now?",
    subtitle: "Be honest - there are no wrong answers",
    icon: Shield,
    options: [
      { value: "1", label: "A little - I can handle it" },
      { value: "2", label: "Somewhat - It's challenging" },
      { value: "3", label: "Frequently - It concerns me" },
      { value: "4", label: "Constantly - I need relief" },
    ],
  },
  {
    id: "support",
    title: "What kind of support would feel helpful?",
    subtitle: "Think about what you might enjoy or find useful",
    icon: Smile,
    options: [
      { value: "chat", label: "Talking with someone anytime" },
      { value: "tools", label: "Stress management tools" },
      { value: "journal", label: "Personal reflection space" },
      { value: "resources", label: "Curated wellness content" },
      { value: "community", label: "Peer support communities" },
    ],
  },

  // ------- PHQ-9 QUESTIONS START HERE -------

  {
    id: "phq1",
    title: "Little interest or pleasure in doing things",
    subtitle:
      "Over the last 2 weeks, how often have you been bothered by this problem?",
    icon: Heart,
    options: [
      { value: "0", label: "Not at all" },
      { value: "1", label: "Several days" },
      { value: "2", label: "More than half the days" },
      { value: "3", label: "Nearly every day" },
    ],
  },
  {
    id: "phq2",
    title: "Feeling down, depressed, or hopeless",
    subtitle:
      "Over the last 2 weeks, how often have you been bothered by this problem?",
    icon: Heart,
    options: [
      { value: "0", label: "Not at all" },
      { value: "1", label: "Several days" },
      { value: "2", label: "More than half the days" },
      { value: "3", label: "Nearly every day" },
    ],
  },
  {
    id: "phq3",
    title: "Trouble falling or staying asleep, or sleeping too much",
    subtitle:
      "Over the last 2 weeks, how often have you been bothered by this problem?",
    icon: Shield,
    options: [
      { value: "0", label: "Not at all" },
      { value: "1", label: "Several days" },
      { value: "2", label: "More than half the days" },
      { value: "3", label: "Nearly every day" },
    ],
  },
  {
    id: "phq4",
    title: "Feeling tired or having little energy",
    subtitle:
      "Over the last 2 weeks, how often have you been bothered by this problem?",
    icon: Shield,
    options: [
      { value: "0", label: "Not at all" },
      { value: "1", label: "Several days" },
      { value: "2", label: "More than half the days" },
      { value: "3", label: "Nearly every day" },
    ],
  },
  {
    id: "phq5",
    title: "Poor appetite or overeating",
    subtitle:
      "Over the last 2 weeks, how often have you been bothered by this problem?",
    icon: Shield,
    options: [
      { value: "0", label: "Not at all" },
      { value: "1", label: "Several days" },
      { value: "2", label: "More than half the days" },
      { value: "3", label: "Nearly every day" },
    ],
  },
  {
    id: "phq6",
    title:
      "Feeling bad about yourself, or that you are a failure or have let yourself or your family down",
    subtitle:
      "Over the last 2 weeks, how often have you been bothered by this problem?",
    icon: Heart,
    options: [
      { value: "0", label: "Not at all" },
      { value: "1", label: "Several days" },
      { value: "2", label: "More than half the days" },
      { value: "3", label: "Nearly every day" },
    ],
  },
  {
    id: "phq7",
    title:
      "Trouble concentrating on things, such as reading or watching something",
    subtitle:
      "Over the last 2 weeks, how often have you been bothered by this problem?",
    icon: Shield,
    options: [
      { value: "0", label: "Not at all" },
      { value: "1", label: "Several days" },
      { value: "2", label: "More than half the days" },
      { value: "3", label: "Nearly every day" },
    ],
  },
  {
    id: "phq8",
    title:
      "Moving or speaking so slowly that other people could have noticed, or being so fidgety or restless that you've been moving a lot more than usual",
    subtitle:
      "Over the last 2 weeks, how often have you been bothered by this problem?",
    icon: Shield,
    options: [
      { value: "0", label: "Not at all" },
      { value: "1", label: "Several days" },
      { value: "2", label: "More than half the days" },
      { value: "3", label: "Nearly every day" },
    ],
  },
  {
    id: "phq9",
    title:
      "Thoughts that you would be better off dead or of hurting yourself in some way",
    subtitle:
      "Over the last 2 weeks, how often have you been bothered by this problem?",
    icon: Heart,
    options: [
      { value: "0", label: "Not at all" },
      { value: "1", label: "Several days" },
      { value: "2", label: "More than half the days" },
      { value: "3", label: "Nearly every day" },
    ],
  },
];

// ---------- PHQ SCORING HELPERS ----------

const PHQ_KEYS = [
  "phq1",
  "phq2",
  "phq3",
  "phq4",
  "phq5",
  "phq6",
  "phq7",
  "phq8",
  "phq9",
];

function calculatePhqScore(answers: Record<string, string>): number {
  return PHQ_KEYS.reduce((sum, key) => {
    const raw = answers[key];
    const val = raw ? parseInt(raw, 10) : 0;
    return sum + (isNaN(val) ? 0 : val);
  }, 0);
}

function getPhqSeverity(score: number): string {
  if (score <= 4) return "Minimal";
  if (score <= 9) return "Mild";
  if (score <= 14) return "Moderate";
  if (score <= 19) return "Moderately severe";
  return "Severe";
}

// -----------------------------------------

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const currentQuestion = ONBOARDING_QUESTIONS[currentStep];
  const progress = ((currentStep + 1) / ONBOARDING_QUESTIONS.length) * 100;
  const isLastQuestion = currentStep === ONBOARDING_QUESTIONS.length - 1;

  const handleAnswer = (value: string) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
  };

  const handleNext = () => {
    if (!answers[currentQuestion.id]) return;

    setIsTransitioning(true);
    setTimeout(() => {
      if (isLastQuestion) {
        handleComplete();
      } else {
        setCurrentStep((prev) => prev + 1);
        setIsTransitioning(false);
      }
    }, 300);
  };

  const handlePrevious = () => {
    if (currentStep === 0) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentStep((prev) => prev - 1);
      setIsTransitioning(false);
    }, 300);
  };

  const handleComplete = () => {
    setIsCompleted(true);

    // 1) compute PHQ-9 score + severity from answers
    const phqScore = calculatePhqScore(answers);
    const phqSeverity = getPhqSeverity(phqScore);

    // 2) store flags + PHQ data for later use
    try {
      localStorage.setItem("onboarding_completed", "true");
      localStorage.setItem("phq_score", String(phqScore));
      localStorage.setItem("phq_severity", phqSeverity);
      localStorage.setItem("phq_answers", JSON.stringify(answers));
    } catch {
      // ignore storage errors
    }

    // optional debug
    console.log("PHQ-9 score:", phqScore, "severity:", phqSeverity);

    // 3) go back to homepage
    setTimeout(() => {
      router.push("/");
    }, 1500);
  };

  useEffect(() => {
    // Auto-save answers to localStorage
    if (Object.keys(answers).length > 0) {
      localStorage.setItem("onboarding_answers", JSON.stringify(answers));
    }
  }, [answers]);

  const selectedAnswer = answers[currentQuestion.id];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--color-bg-gradient-start)] to-[var(--color-bg-gradient-end)]">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
        <div className="mb-6 text-center">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight">
            Welcome to Manasmitra
          </h1>
          <p className="mt-2 text-muted-foreground">
            Answer a few empathetic questions to personalize your experience.
          </p>
        </div>

        <Card className="overflow-hidden border-none shadow-lg">
          <CardHeader className="space-y-4">
            <Progress value={progress} className="h-2" />
            <CardTitle className="flex items-center gap-3 text-2xl">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                <currentQuestion.icon className="h-5 w-5 text-primary" />
              </div>
              {currentQuestion.title}
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {currentQuestion.subtitle}
            </p>
          </CardHeader>

          <CardContent>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <RadioGroup
                  value={selectedAnswer}
                  onValueChange={handleAnswer}
                  className="space-y-3"
                >
                  {currentQuestion.options.map((option) => (
                    <div key={option.value}>
                      <RadioGroupItem
                        value={option.value}
                        id={option.value}
                        className="peer sr-only"
                      />
                      <Label
                        htmlFor={option.value}
                        className="flex cursor-pointer items-center gap-3 rounded-lg border-2 border-muted bg-white p-4 transition-all hover:border-primary/50 hover:bg-primary/5 peer-aria-checked:border-primary peer-aria-checked:bg-primary/5"
                      >
                        <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-muted-foreground peer-aria-checked:border-primary peer-aria-checked:bg-primary">
                          <ChevronRight className="h-3 w-3 opacity-0 peer-aria-checked:opacity-100 text-white" />
                        </div>
                        <span className="flex-1 text-sm font-medium">
                          {option.label}
                        </span>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 flex justify-between">
              <Button
                variant="ghost"
                onClick={handlePrevious}
                disabled={currentStep === 0 || isCompleted}
                className="transition-colors hover:bg-secondary"
              >
                Previous
              </Button>

              <Button
                onClick={handleNext}
                disabled={!selectedAnswer || isTransitioning || isCompleted}
                className="group transition-all hover:scale-105 disabled:opacity-50"
              >
                {isCompleted ? (
                  <span className="flex items-center gap-2">
                    Setting up your space...
                  </span>
                ) : isLastQuestion ? (
                  <span className="flex items-center gap-2">
                    Start your journey
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Next
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}