"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Users,
  ShieldCheck,
  MonitorCheck,
  Settings2,
  Grid2x2Plus,
  BadgeCheck,
  StepForward,
  CircleChevronLeft,
  CheckCheck,
  List,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";

type OnboardingData = {
  // demographics
  name?: string;
  ageRange?: string;
  gender?: string;
  country?: string;
  // mental health screeners (PHQ-2 + GAD-2)
  phq2?: { q1?: string; q2?: string; skipped?: boolean };
  gad2?: { q1?: string; q2?: string; skipped?: boolean };
  // sensors
  sensors?: {
    motion?: boolean;
    camera?: boolean;
    gyroscope?: boolean;
    granted?: {
      motion?: boolean | null;
      camera?: boolean | null;
      gyroscope?: boolean | null;
    };
  };
  // notifications
  notifications?: {
    enabled?: boolean;
    frequency?: "low" | "medium" | "high";
    quietHours?: string;
    channels?: { push?: boolean; email?: boolean; sms?: boolean };
  };
  // personalization
  persona?: "supportive" | "practical" | "cheerful";
  tone?: "gentle" | "direct" | "curious";
  goals?: string[];
};

interface OnboardingFlowProps {
  className?: string;
  initialStep?: number;
  onComplete?: (data: OnboardingData) => void;
}

const stepsMeta = [
  {
    key: "welcome",
    title: "Welcome to Manasmitra",
    description:
      "Your gentle companion for mental wellness. We’ll take a few minutes to personalize your experience.",
    icon: List,
  },
  {
    key: "demographics",
    title: "About You",
    description:
      "Basic details help us tailor insights to your background. You’re always in control.",
    icon: Users,
  },
  {
    key: "screeners",
    title: "Check-in",
    description:
      "Quick, validated questions used by psychologists to understand how you’ve been feeling.",
    icon: ShieldCheck,
  },
  {
    key: "sensors",
    title: "Sensor Setup",
    description:
      "Optional signals like motion or camera status can power gentle nudges and context awareness.",
    icon: MonitorCheck,
  },
  {
    key: "notifications",
    title: "Notifications",
    description:
      "Choose how often and when we should check in, respecting your quiet time.",
    icon: Settings2,
  },
  {
    key: "personalize",
    title: "Personalize",
    description:
      "Shape your AI companion’s personality and communication style.",
    icon: Grid2x2Plus,
  },
  {
    key: "preview",
    title: "You’re all set",
    description:
      "A quick preview of your dashboard and what happens next.",
    icon: BadgeCheck,
  },
] as const;

const totalSteps = stepsMeta.length;

export default function OnboardingFlow({
  className,
  initialStep = 0,
  onComplete,
}: OnboardingFlowProps) {
  const [step, setStep] = useState<number>(Math.min(Math.max(initialStep, 0), totalSteps - 1));
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState<OnboardingData>({
    phq2: { q1: undefined, q2: undefined, skipped: false },
    gad2: { q1: undefined, q2: undefined, skipped: false },
    sensors: {
      motion: true,
      camera: false,
      gyroscope: true,
      granted: { motion: null, camera: null, gyroscope: null },
    },
    notifications: {
      enabled: true,
      frequency: "medium",
      quietHours: "21:00-08:00",
      channels: { push: true, email: false, sms: false },
    },
    persona: "supportive",
    tone: "gentle",
    goals: [],
  });

  // Progress as percent
  const progress = useMemo(() => {
    const pct = Math.round(((step + 1) / totalSteps) * 100);
    return Math.min(100, Math.max(0, pct));
  }, [step]);

  // Validation per step
  const validateStep = useCallback((): { valid: boolean; message?: string } => {
    if (step === 1) {
      // demographics: require name and ageRange minimally
      if (!data.name || !data.ageRange) {
        return { valid: false, message: "Please enter your name and select your age range." };
      }
    }
    if (step === 2) {
      // screeners require answer or skip
      const phqOk = data.phq2?.skipped || (data.phq2?.q1 && data.phq2?.q2);
      const gadOk = data.gad2?.skipped || (data.gad2?.q1 && data.gad2?.q2);
      if (!phqOk || !gadOk) {
        return { valid: false, message: "Answer both questions for each screener or choose Skip." };
      }
    }
    if (step === 4) {
      // notifications if enabled need frequency
      if (data.notifications?.enabled && !data.notifications?.frequency) {
        return { valid: false, message: "Please select a notification frequency." };
      }
    }
    // other steps optional
    return { valid: true };
  }, [step, data]);

  const next = useCallback(() => {
    const { valid, message } = validateStep();
    if (!valid) {
      if (message) toast.message(message);
      return;
    }
    setBusy(true);
    // micro delay to feel smooth
    setTimeout(() => {
      setBusy(false);
      setStep((s) => Math.min(totalSteps - 1, s + 1));
    }, 200);
  }, [validateStep]);

  const back = useCallback(() => {
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      setStep((s) => Math.max(0, s - 1));
    }, 150);
  }, []);

  const complete = useCallback(() => {
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      toast.success("Welcome aboard! Your Manasmitra is ready.");
      onComplete?.(data);
    }, 350);
  }, [data, onComplete]);

  // Permission handlers (safe browser API access)
  const requestMotion = async () => {
    if (typeof window === "undefined") return;
    try {
      // iOS motion permission pattern
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const DMS: any = (window as unknown as { DeviceMotionEvent?: any }).DeviceMotionEvent;
      if (DMS?.requestPermission) {
        const res = await DMS.requestPermission();
        setData((prev) => ({
          ...prev,
          sensors: { ...(prev.sensors || {}), granted: { ...(prev.sensors?.granted || {}), motion: res === "granted" } },
        }));
        toast[res === "granted" ? "success" : "message"](
          res === "granted" ? "Motion access granted" : "Motion access denied"
        );
      } else {
        // Fallback: assume available
        setData((prev) => ({
          ...prev,
          sensors: { ...(prev.sensors || {}), granted: { ...(prev.sensors?.granted || {}), motion: true } },
        }));
        toast.success("Motion access available");
      }
    } catch {
      setData((prev) => ({
        ...prev,
        sensors: { ...(prev.sensors || {}), granted: { ...(prev.sensors?.granted || {}), motion: false } },
      }));
      toast.message("We couldn't verify motion permissions on this device.");
    }
  };

  const requestGyro = async () => {
    if (typeof window === "undefined") return;
    try {
      // No standard permission prompt for gyro except via motion
      setData((prev) => ({
        ...prev,
        sensors: { ...(prev.sensors || {}), granted: { ...(prev.sensors?.granted || {}), gyroscope: true } },
      }));
      toast.success("Gyroscope access available");
    } catch {
      setData((prev) => ({
        ...prev,
        sensors: { ...(prev.sensors || {}), granted: { ...(prev.sensors?.granted || {}), gyroscope: false } },
      }));
      toast.message("Gyroscope access not available.");
    }
  };

  const requestCamera = async () => {
    if (typeof window === "undefined") return;
    try {
      if (navigator?.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        // stop tracks immediately to be respectful
        stream.getTracks().forEach((t) => t.stop());
        setData((prev) => ({
          ...prev,
          sensors: { ...(prev.sensors || {}), granted: { ...(prev.sensors?.granted || {}), camera: true } },
        }));
        toast.success("Camera permission granted");
      } else {
        throw new Error("No mediaDevices");
      }
    } catch {
      setData((prev) => ({
        ...prev,
        sensors: { ...(prev.sensors || {}), granted: { ...(prev.sensors?.granted || {}), camera: false } },
      }));
      toast.message("Camera permission denied or unavailable.");
    }
  };

  // Helpers
  const currentMeta = stepsMeta[step];
  const canGoBack = step > 0;

  return (
    <Card
      className={cn(
        "w-full max-w-full bg-card relative overflow-hidden border border-border",
        "shadow-sm",
        className
      )}
      aria-live="polite"
    >
      {/* Decorative gradient header */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-[var(--color-bg-gradient-start)] via-[var(--color-secondary)] to-[var(--color-bg-gradient-end)] opacity-70"
      />
      <CardHeader className="relative">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="text-xl sm:text-2xl md:text-3xl font-heading tracking-tight break-words">
              {currentMeta.title}
            </CardTitle>
            <CardDescription className="mt-2 text-sm sm:text-base text-muted-foreground">
              {currentMeta.description}
            </CardDescription>
          </div>
          <div className="shrink-0 rounded-full bg-accent p-2 border border-border">
            <currentMeta.icon className="h-5 w-5 text-primary" aria-hidden="true" />
          </div>
        </div>

        {/* Progress */}
        <div className="mt-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Step {step + 1} of {totalSteps}</span>
            <span className="text-xs font-medium">{progress}%</span>
          </div>
          <Progress className="mt-2" value={progress} />
        </div>
      </CardHeader>

      <CardContent className="relative">
        {/* Slide container */}
        <div className="relative min-h-[280px] sm:min-h-[300px]">
          {/* Welcome */}
          {step === 0 && (
            <SectionSlide>
              <div className="grid gap-6">
                <div className="rounded-xl bg-secondary p-4 sm:p-6 border border-border">
                  <p className="text-base sm:text-lg leading-relaxed">
                    Hi, I’m your Manasmitra—an empathetic, always-on companion.
                    We’ll personalize your support with a few quick steps. You can skip anything sensitive.
                  </p>
                </div>
                <div className="flex items-start gap-3 rounded-lg bg-accent p-3 border border-border">
                  <ShieldCheck className="h-5 w-5 text-primary mt-0.5" aria-hidden="true" />
                  <p className="text-sm text-muted-foreground">
                    Your responses are protected. Data is used only to improve your wellbeing experience.
                  </p>
                </div>
                <div className="relative overflow-hidden rounded-lg">
                  <img
                    src="https://images.unsplash.com/photo-1527137342181-19aab11a8ee8?q=80&w=1600&auto=format&fit=crop"
                    alt="Gentle abstract calming gradient"
                    className="w-full h-40 sm:h-56 object-cover rounded-lg"
                  />
                </div>
              </div>
            </SectionSlide>
          )}

          {/* Demographics */}
          {step === 1 && (
            <SectionSlide>
              <div className="grid gap-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Preferred name</Label>
                    <Input
                      id="name"
                      placeholder="e.g., Aanya"
                      value={data.name || ""}
                      onChange={(e) => setData((prev) => ({ ...prev, name: e.target.value }))}
                      aria-required="true"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="ageRange">Age range</Label>
                    <Select
                      onValueChange={(v) => setData((prev) => ({ ...prev, ageRange: v }))}
                      value={data.ageRange}
                    >
                      <SelectTrigger id="ageRange" aria-required="true">
                        <SelectValue placeholder="Select age range" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="13-17">13–17</SelectItem>
                        <SelectItem value="18-24">18–24</SelectItem>
                        <SelectItem value="25-34">25–34</SelectItem>
                        <SelectItem value="35-44">35–44</SelectItem>
                        <SelectItem value="45+">45+</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Select
                      onValueChange={(v) => setData((prev) => ({ ...prev, gender: v }))}
                      value={data.gender}
                    >
                      <SelectTrigger id="gender">
                        <SelectValue placeholder="Choose an option" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="nonbinary">Non-binary</SelectItem>
                        <SelectItem value="prefer-not">Prefer not to say</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="country">Country/Region</Label>
                    <Input
                      id="country"
                      placeholder="e.g., India"
                      value={data.country || ""}
                      onChange={(e) => setData((prev) => ({ ...prev, country: e.target.value }))}
                    />
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  You can update these any time in Settings.
                </p>
              </div>
            </SectionSlide>
          )}

          {/* Screeners */}
          {step === 2 && (
            <SectionSlide>
              <div className="grid gap-6">
                <div className="rounded-lg border border-border p-4 bg-secondary">
                  <p className="text-sm text-muted-foreground">
                    These 2-minute screeners help us understand your recent mood and anxiety. Your answers are private.
                  </p>
                </div>

                <ScreenerCard
                  title="PHQ‑2 (Mood)"
                  questions={[
                    "Little interest or pleasure in doing things",
                    "Feeling down, depressed, or hopeless",
                  ]}
                  values={[data.phq2?.q1, data.phq2?.q2]}
                  onChange={(i, val) =>
                    setData((prev) => ({
                      ...prev,
                      phq2: { ...(prev.phq2 || {}), skipped: false, [i === 0 ? "q1" : "q2"]: val },
                    }))
                  }
                  skipped={!!data.phq2?.skipped}
                  onSkip={() =>
                    setData((prev) => ({ ...prev, phq2: { q1: undefined, q2: undefined, skipped: true } }))
                  }
                />

                <ScreenerCard
                  title="GAD‑2 (Anxiety)"
                  questions={[
                    "Feeling nervous, anxious, or on edge",
                    "Not being able to stop or control worrying",
                  ]}
                  values={[data.gad2?.q1, data.gad2?.q2]}
                  onChange={(i, val) =>
                    setData((prev) => ({
                      ...prev,
                      gad2: { ...(prev.gad2 || {}), skipped: false, [i === 0 ? "q1" : "q2"]: val },
                    }))
                  }
                  skipped={!!data.gad2?.skipped}
                  onSkip={() =>
                    setData((prev) => ({ ...prev, gad2: { q1: undefined, q2: undefined, skipped: true } }))
                  }
                />

                <p className="text-xs text-muted-foreground">
                  If you skip now, you can complete them later from your dashboard.
                </p>
              </div>
            </SectionSlide>
          )}

          {/* Sensors */}
          {step === 3 && (
            <SectionSlide>
              <div className="grid gap-6">
                <div className="rounded-lg border border-border p-4 bg-secondary">
                  <p className="text-sm text-muted-foreground">
                    Sensors are optional. We never record raw audio or video; only signals like “available for a check‑in.”
                  </p>
                </div>

                <div className="grid gap-4">
                  <SensorToggle
                    label="Motion (accelerometer)"
                    checked={!!data.sensors?.motion}
                    granted={data.sensors?.granted?.motion}
                    onChange={(v) =>
                      setData((prev) => ({ ...prev, sensors: { ...(prev.sensors || {}), motion: v } }))
                    }
                    onRequest={requestMotion}
                  />
                  <SensorToggle
                    label="Gyroscope"
                    checked={!!data.sensors?.gyroscope}
                    granted={data.sensors?.granted?.gyroscope}
                    onChange={(v) =>
                      setData((prev) => ({ ...prev, sensors: { ...(prev.sensors || {}), gyroscope: v } }))
                    }
                    onRequest={requestGyro}
                  />
                  <SensorToggle
                    label="Camera status"
                    checked={!!data.sensors?.camera}
                    granted={data.sensors?.granted?.camera}
                    onChange={(v) =>
                      setData((prev) => ({ ...prev, sensors: { ...(prev.sensors || {}), camera: v } }))
                    }
                    onRequest={requestCamera}
                  />
                </div>

                <div className="flex items-start gap-3 rounded-lg bg-accent p-3 border border-border">
                  <ShieldCheck className="h-5 w-5 text-primary mt-0.5" aria-hidden="true" />
                  <p className="text-sm text-muted-foreground">
                    You can disable permissions at any time. Manasmitra only uses derived insights to support you.
                  </p>
                </div>
              </div>
            </SectionSlide>
          )}

          {/* Notifications */}
          {step === 4 && (
            <SectionSlide>
              <div className="grid gap-6">
                <div className="flex items-center justify-between rounded-lg border border-border p-4 bg-secondary">
                  <div className="space-y-1">
                    <p className="font-medium">Enable notifications</p>
                    <p className="text-sm text-muted-foreground">
                      Let us send supportive check‑ins and reminders.
                    </p>
                  </div>
                  <Switch
                    checked={!!data.notifications?.enabled}
                    onCheckedChange={(v) =>
                      setData((prev) => ({ ...prev, notifications: { ...(prev.notifications || {}), enabled: v } }))
                    }
                    aria-label="Enable notifications"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Frequency</Label>
                    <RadioGroup
                      className="grid grid-cols-3 gap-2"
                      value={data.notifications?.frequency}
                      onValueChange={(v: "low" | "medium" | "high") =>
                        setData((prev) => ({
                          ...prev,
                          notifications: { ...(prev.notifications || {}), frequency: v },
                        }))
                      }
                      disabled={!data.notifications?.enabled}
                    >
                      <RadioCard value="low" label="Low" helper="1–2/wk" />
                      <RadioCard value="medium" label="Balanced" helper="3–4/wk" />
                      <RadioCard value="high" label="Frequent" helper="Daily" />
                    </RadioGroup>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="quiet">Quiet hours</Label>
                    <Input
                      id="quiet"
                      placeholder="e.g., 21:00-08:00"
                      value={data.notifications?.quietHours || ""}
                      onChange={(e) =>
                        setData((prev) => ({
                          ...prev,
                          notifications: { ...(prev.notifications || {}), quietHours: e.target.value },
                        }))
                      }
                      disabled={!data.notifications?.enabled}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <ChannelCheckbox
                    label="Push"
                    checked={!!data.notifications?.channels?.push}
                    onChange={(v) =>
                      setData((prev) => ({
                        ...prev,
                        notifications: {
                          ...(prev.notifications || {}),
                          channels: { ...(prev.notifications?.channels || {}), push: v },
                        },
                      }))
                    }
                    disabled={!data.notifications?.enabled}
                  />
                  <ChannelCheckbox
                    label="Email"
                    checked={!!data.notifications?.channels?.email}
                    onChange={(v) =>
                      setData((prev) => ({
                        ...prev,
                        notifications: {
                          ...(prev.notifications || {}),
                          channels: { ...(prev.notifications?.channels || {}), email: v },
                        },
                      }))
                    }
                    disabled={!data.notifications?.enabled}
                  />
                  <ChannelCheckbox
                    label="SMS"
                    checked={!!data.notifications?.channels?.sms}
                    onChange={(v) =>
                      setData((prev) => ({
                        ...prev,
                        notifications: {
                          ...(prev.notifications || {}),
                          channels: { ...(prev.notifications?.channels || {}), sms: v },
                        },
                      }))
                    }
                    disabled={!data.notifications?.enabled}
                  />
                </div>
              </div>
            </SectionSlide>
          )}

          {/* Personalization */}
          {step === 5 && (
            <SectionSlide>
              <div className="grid gap-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Companion personality</Label>
                    <RadioGroup
                      value={data.persona}
                      onValueChange={(v: "supportive" | "practical" | "cheerful") =>
                        setData((prev) => ({ ...prev, persona: v }))
                      }
                      className="grid gap-2"
                    >
                      <PersonaCard
                        value="supportive"
                        title="Supportive"
                        desc="Warm, validating, and gentle encouragement."
                      />
                      <PersonaCard
                        value="practical"
                        title="Practical"
                        desc="Action‑oriented with clear next steps."
                      />
                      <PersonaCard
                        value="cheerful"
                        title="Cheerful"
                        desc="Upbeat tone with positive reinforcement."
                      />
                    </RadioGroup>
                  </div>

                  <div className="grid gap-2">
                    <Label>Communication style</Label>
                    <RadioGroup
                      value={data.tone}
                      onValueChange={(v: "gentle" | "direct" | "curious") =>
                        setData((prev) => ({ ...prev, tone: v }))
                      }
                      className="grid gap-2"
                    >
                      <PersonaCard value="gentle" title="Gentle" desc="Soft and empathetic phrasing." />
                      <PersonaCard value="direct" title="Direct" desc="Clear and concise guidance." />
                      <PersonaCard value="curious" title="Curious" desc="Reflective questions and exploration." />
                    </RadioGroup>
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label>Focus areas (optional)</Label>
                  <div className="grid sm:grid-cols-3 gap-2">
                    {[
                      "Stress management",
                      "Sleep",
                      "Study focus",
                      "Social connection",
                      "Mood tracking",
                      "Mindfulness",
                    ].map((g) => (
                      <GoalPill
                        key={g}
                        label={g}
                        checked={data.goals?.includes(g)}
                        onToggle={() =>
                          setData((prev) => {
                            const goals = new Set(prev.goals || []);
                            goals.has(g) ? goals.delete(g) : goals.add(g);
                            return { ...prev, goals: Array.from(goals) };
                          })
                        }
                      />
                    ))}
                  </div>
                </div>
              </div>
            </SectionSlide>
          )}

          {/* Preview */}
          {step === 6 && (
            <SectionSlide>
              <div className="grid gap-6">
                <div className="rounded-xl overflow-hidden relative">
                  <img
                    src="https://images.unsplash.com/photo-1516542076529-1ea3854896e1?q=80&w=1600&auto=format&fit=crop"
                    alt="Calm dashboard preview background"
                    className="w-full h-40 sm:h-56 object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <div className="rounded-lg bg-card/90 backdrop-blur border border-border p-3">
                      <p className="font-medium">
                        Hi {data.name || "friend"}, let’s begin with a gentle check‑in today.
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Your companion is {data.persona} with a {data.tone} tone.
                      </p>
                      {data.goals && data.goals.length > 0 && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Focus areas: {data.goals.join(", ")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid gap-3">
                  <div className="flex items-center gap-2">
                    <CheckCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                    <p className="text-sm">
                      Screeners:{" "}
                      <span className="text-muted-foreground">
                        {data.phq2?.skipped || data.gad2?.skipped ? "Skipped for now" : "Completed"}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <MonitorCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                    <p className="text-sm">
                      Sensors enabled:{" "}
                      <span className="text-muted-foreground break-words">
                        {[
                          data.sensors?.motion ? "Motion" : null,
                          data.sensors?.gyroscope ? "Gyroscope" : null,
                          data.sensors?.camera ? "Camera" : null,
                        ]
                          .filter(Boolean)
                          .join(", ") || "None"}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Settings2 className="h-4 w-4 text-primary" aria-hidden="true" />
                    <p className="text-sm">
                      Notifications:{" "}
                      <span className="text-muted-foreground">
                        {data.notifications?.enabled
                          ? `On (${data.notifications?.frequency})`
                          : "Off"}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-secondary p-4">
                  <p className="text-sm text-muted-foreground">
                    You can revisit any of these choices in Settings. We’ll gently guide you through the dashboard next.
                  </p>
                </div>
              </div>
            </SectionSlide>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={back}
            disabled={!canGoBack || busy}
            className="gap-1"
          >
            <CircleChevronLeft className="h-4 w-4" aria-hidden="true" />
            Back
          </Button>
        </div>
        <div className="flex items-center gap-2">
          {step < totalSteps - 1 ? (
            <Button
              type="button"
              onClick={next}
              disabled={busy}
              className="gap-2"
            >
              Continue
              <StepForward className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={complete}
              disabled={busy}
              className="gap-2"
            >
              Finish
              <BadgeCheck className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}

/* ---------- Subcomponents ---------- */

function SectionSlide({ children }: { children: React.ReactNode }) {
  // simple fade/slide-in
  return (
    <div
      className={cn(
        "min-w-0",
        "animate-in fade-in-50 slide-in-from-right-4 duration-300"
      )}
    >
      {children}
    </div>
  );
}

function ScreenerCard({
  title,
  questions,
  values,
  onChange,
  skipped,
  onSkip,
}: {
  title: string;
  questions: [string, string];
  values: (string | undefined)[];
  onChange: (index: 0 | 1, value: string) => void;
  skipped: boolean;
  onSkip: () => void;
}) {
  const scale = [
    { v: "0", l: "Not at all" },
    { v: "1", l: "Several days" },
    { v: "2", l: "More than half the days" },
    { v: "3", l: "Nearly every day" },
  ] as const;

  return (
    <div className="rounded-xl border border-border p-4 sm:p-5 bg-card">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">{title}</h3>
        <Button variant="secondary" size="sm" onClick={onSkip} className="h-8">
          Skip
        </Button>
      </div>
      <div className={cn("mt-4 grid gap-4", skipped && "opacity-60 pointer-events-none")}>
        {questions.map((q, idx) => (
          <div key={q} className="grid gap-2">
            <Label className="text-sm">{q} (past 2 weeks)</Label>
            <RadioGroup
              value={values[idx] ?? undefined}
              onValueChange={(v) => onChange(idx as 0 | 1, v)}
              className="grid sm:grid-cols-4 gap-2"
            >
              {scale.map((s) => (
                <RadioCard key={s.v} value={s.v} label={s.l} />
              ))}
            </RadioGroup>
          </div>
        ))}
      </div>
      {skipped && (
        <p className="mt-3 text-xs text-muted-foreground">
          Skipped. You can complete this anytime from your dashboard.
        </p>
      )}
    </div>
  );
}

function RadioCard({
  value,
  label,
  helper,
}: {
  value: string;
  label: string;
  helper?: string;
}) {
  const id = `rc-${value}-${label}`.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="relative">
      <RadioGroupItem id={id} value={value} className="peer sr-only" />
      <Label
        htmlFor={id}
        className={cn(
          "block cursor-pointer rounded-lg border border-border bg-card p-3",
          "hover:border-primary/40 hover:bg-accent transition-colors",
          "peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-accent"
        )}
      >
        <div className="text-sm font-medium">{label}</div>
        {helper && <div className="text-xs text-muted-foreground">{helper}</div>}
      </Label>
    </div>
  );
}

function PersonaCard({
  value,
  title,
  desc,
}: {
  value: string;
  title: string;
  desc: string;
}) {
  const id = `persona-${value}`;
  return (
    <div className="relative">
      <RadioGroupItem id={id} value={value} className="peer sr-only" />
      <Label
        htmlFor={id}
        className={cn(
          "block cursor-pointer rounded-lg border border-border bg-card p-3",
          "hover:border-primary/40 hover:bg-accent transition-colors",
          "peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-accent"
        )}
      >
        <div className="font-medium">{title}</div>
        <div className="text-sm text-muted-foreground">{desc}</div>
      </Label>
    </div>
  );
}

function SensorToggle({
  label,
  checked,
  granted,
  onChange,
  onRequest,
}: {
  label: string;
  checked: boolean;
  granted: boolean | null | undefined;
  onChange: (v: boolean) => void;
  onRequest: () => void | Promise<void>;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-border p-4">
      <div className="min-w-0">
        <p className="font-medium">{label}</p>
        <p className="text-sm text-muted-foreground">
          {granted === true
            ? "Permission granted"
            : granted === false
            ? "Permission not granted"
            : "Permission status unknown"}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="secondary" size="sm" onClick={onRequest} className="h-8">
          Request
        </Button>
        <Switch checked={checked} onCheckedChange={onChange} aria-label={`Enable ${label}`} />
      </div>
    </div>
  );
}

function ChannelCheckbox({
  label,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  const id = `channel-${label}`.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className={cn("flex items-center gap-2 rounded-lg border border-border p-3 bg-card", disabled && "opacity-60")}>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(v) => onChange(Boolean(v))}
        disabled={disabled}
      />
      <Label htmlFor={id} className="text-sm">{label}</Label>
    </div>
  );
}

function GoalPill({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "px-3 py-2 text-sm rounded-full border transition-colors",
        checked
          ? "bg-accent border-primary text-primary"
          : "bg-card border-border hover:bg-secondary"
      )}
      aria-pressed={checked}
      aria-label={label}
    >
      {label}
    </button>
  );
}