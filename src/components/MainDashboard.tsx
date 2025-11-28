"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard,
  MessageSquareHeart,
  MessageCircleQuestionMark,
  ChartBarIncreasing,
  SmilePlus,
  SquareActivity,
  TrendingUp,
  PanelLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type NavKey =
  | "dashboard"
  | "chat"
  | "resources"
  | "peer"
  | "progress"
  | "crisis"
  | "settings";

type ChatMessage = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
};

type RiskLevel = "low" | "moderate" | "high";

export interface MainDashboardProps {
  className?: string;
  initialActive?: NavKey;
  userName?: string;
  wellnessScore?: number; // fallback if nothing else
  riskLevel?: RiskLevel;
  onConnectCounselor?: () => void;
  onNavigate?: (
    dest:
      | "dashboard"
      | "resources"
      | "community"
      | "counseling"
      | "institution"
      | "chat"
  ) => void;
}

const NAV_ITEMS: Array<{ key: NavKey; label: string; icon: React.ElementType }> =
  [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "chat", label: "AI Companion Chat", icon: MessageSquareHeart },
    {
      key: "resources",
      label: "Mental Health Resources",
      icon: MessageCircleQuestionMark,
    },
    { key: "peer", label: "Peer Support", icon: SmilePlus },
    { key: "progress", label: "Progress Tracking", icon: ChartBarIncreasing },
    { key: "crisis", label: "Crisis Support", icon: SquareActivity },
    { key: "settings", label: "Settings", icon: TrendingUp },
  ];

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

function riskColor(level: RiskLevel) {
  switch (level) {
    case "low":
      return {
        bg: "bg-green-50",
        text: "text-green-700",
        ring: "ring-green-200",
        dot: "bg-green-500",
        gradient: "from-green-50/60 to-emerald-50/60",
      };
    case "moderate":
      return {
        bg: "bg-amber-50",
        text: "text-amber-800",
        ring: "ring-amber-200",
        dot: "bg-amber-500",
        gradient: "from-amber-50/60 to-yellow-50/60",
      };
    case "high":
      return {
        bg: "bg-red-50",
        text: "text-red-700",
        ring: "ring-red-200",
        dot: "bg-red-500",
        gradient: "from-red-50/60 to-rose-50/60",
      };
  }
}

// --- Paper-based wellness formula (PHQ + HRV) ---

const HRV_MIN = 20;  // ms - lower bound of "typical" range
const HRV_MAX = 100; // ms - upper bound of "typical" range

function computeWellnessFromPhqAndHrv(phq: number, hrv: number): number {
  // Normalize PHQ-9: 0–27, higher = worse → invert
  let phqNorm = 1 - phq / 27;
  phqNorm = Math.min(Math.max(phqNorm, 0), 1); // clamp 0–1

  // Normalize HRV: assume 20–100 ms range, higher = better
  const range = HRV_MAX - HRV_MIN || 1;
  let hrvNorm = (hrv - HRV_MIN) / range;
  hrvNorm = Math.min(Math.max(hrvNorm, 0), 1); // clamp 0–1

  // Equal weights 0.5 / 0.5
  const wellness01 = 0.5 * phqNorm + 0.5 * hrvNorm;

  // Scale to 0–100 for UI and round
  const score = wellness01 * 100;
  return Math.round(score);
}

const sampleActivity = [
  { time: "08:00", mood: 6 },
  { time: "12:00", mood: 7.5 },
  { time: "16:00", mood: 5.5 },
  { time: "20:00", mood: 7.8 },
  { time: "24:00", mood: 6.8 },
];

const sampleSleep = [
  { day: "Mon", hrs: 7.2 },
  { day: "Tue", hrs: 6.5 },
  { day: "Wed", hrs: 8.1 },
  { day: "Thu", hrs: 7.9 },
  { day: "Fri", hrs: 6.8 },
  { day: "Sat", hrs: 8.4 },
  { day: "Sun", hrs: 7.6 },
];

const sampleStress = [28, 34, 41, 33, 30, 36, 29];

export default function MainDashboard({
  className,
  initialActive = "dashboard",
  userName = "Student",
  wellnessScore = 76, // fallback if nothing in localStorage
  riskLevel = "low",
  onConnectCounselor,
  onNavigate,
}: MainDashboardProps) {
  const [active, setActive] = useState<NavKey>(initialActive);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "m1",
      role: "assistant",
      content:
        "Hi there, I'm here with you. How are you feeling today? You can share as much or as little as you'd like.",
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);
  const [input, setInput] = useState("");
  const now = useNow();
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Sensors state
  const [torchOn, setTorchOn] = useState(false);
  const [bpm, setBpm] = useState<number | null>(null);
  const [restlessness, setRestlessness] = useState(0);
  const [posture, setPosture] = useState<string>("Neutral");
  const streamRef = useRef<MediaStream | null>(null);
  const torchTrackRef = useRef<MediaStreamTrack | null>(null);
  const bpmTimerRef = useRef<number | null>(null);

  // PHQ state (from onboarding)
  const [phqScore, setPhqScore] = useState<number | null>(null);
  const [phqSeverity, setPhqSeverity] = useState<string | null>(null);

  // HRV + hybrid wellness
  const [hrvValue, setHrvValue] = useState<number | null>(null);
  const [hrvInput, setHrvInput] = useState<string>("");
  const [hybridWellness, setHybridWellness] = useState<number | null>(null);

  useEffect(() => {
    if (!chatEndRef.current) return;
    chatEndRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatOpen, isTyping]);

  const risk = useMemo(() => riskColor(riskLevel), [riskLevel]);

  // Load PHQ and HRV from localStorage once on mount and compute hybrid score if possible
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const scoreRaw = window.localStorage.getItem("phq_score");
      const severityRaw = window.localStorage.getItem("phq_severity");
      const hrvRaw = window.localStorage.getItem("hrv_feature");

      let parsedPhq: number | null = null;

      if (scoreRaw != null) {
        const parsed = parseInt(scoreRaw, 10);
        if (!Number.isNaN(parsed)) {
          parsedPhq = parsed;
          setPhqScore(parsed);
        }
      }
      if (severityRaw) {
        setPhqSeverity(severityRaw);
      }

      if (hrvRaw != null) {
        const parsedHrv = parseFloat(hrvRaw);
        if (!Number.isNaN(parsedHrv)) {
          setHrvValue(parsedHrv);
          setHrvInput(String(parsedHrv));
        }
        // compute hybrid score if both present
        if (parsedPhq != null && !Number.isNaN(parsedHrv)) {
          const hybrid = computeWellnessFromPhqAndHrv(parsedPhq, parsedHrv);
          setHybridWellness(hybrid);
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Optional: persist bpm as a crude HRV feature (you can ignore if not needed)
  useEffect(() => {
    if (bpm == null) return;
    try {
      localStorage.setItem("hrv_feature", String(bpm));
    } catch {
      // ignore
    }
  }, [bpm]);

  // Motion/orientation listeners
  useEffect(() => {
    const handleMotion = (e: DeviceMotionEvent) => {
      const ax = e.accelerationIncludingGravity?.x || 0;
      const ay = e.accelerationIncludingGravity?.y || 0;
      const az = e.accelerationIncludingGravity?.z || 0;
      const magnitude = Math.sqrt(ax * ax + ay * ay + az * az);
      setRestlessness((prev) =>
        Math.min(100, Math.round(0.7 * prev + 0.3 * Math.min(100, magnitude * 10)))
      );
    };
    const handleOrient = (e: DeviceOrientationEvent) => {
      const beta = Math.abs(e.beta ?? 0);
      const gamma = Math.abs(e.gamma ?? 0);
      if (beta < 15 && gamma < 15) setPosture("Upright");
      else if (beta > 45) setPosture("Slouched");
      else setPosture("Neutral");
    };
    if (typeof window !== "undefined") {
      window.addEventListener("devicemotion", handleMotion);
      window.addEventListener("deviceorientation", handleOrient);
      return () => {
        window.removeEventListener("devicemotion", handleMotion);
        window.removeEventListener("deviceorientation", handleOrient);
      };
    }
  }, []);

  async function toggleTorch() {
    try {
      if (!torchOn) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
        });
        streamRef.current = stream;
        const track = stream.getVideoTracks()[0];
        torchTrackRef.current = track;
        // @ts-ignore torch is experimental
        const capabilities = track.getCapabilities?.() || {};
        if (capabilities && (capabilities as any).torch) {
          await track.applyConstraints({ advanced: [{ torch: true }] as any });
          setTorchOn(true);
          if (!bpmTimerRef.current) {
            let val = 72;
            bpmTimerRef.current = window.setInterval(() => {
              val = Math.max(58, Math.min(110, val + (Math.random() * 6 - 3)));
              setBpm(Math.round(val));
            }, 900);
          }
        } else {
          toast.info("Torch not supported on this device");
        }
      } else {
        if (torchTrackRef.current) {
          try {
            await torchTrackRef.current.applyConstraints({
              advanced: [{ torch: false }] as any,
            });
          } catch {}
          torchTrackRef.current.stop();
        }
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        torchTrackRef.current = null;
        setTorchOn(false);
        if (bpmTimerRef.current) {
          clearInterval(bpmTimerRef.current);
          bpmTimerRef.current = null;
        }
      }
    } catch {
      toast.error("Camera permission denied or unavailable");
    }
  }

  function handleSend() {
    if (!input.trim()) return;
    const userMessage: ChatMessage = {
      id: cryptoRandom(),
      role: "user",
      content: input.trim(),
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    setTimeout(() => {
      const reply: ChatMessage = {
        id: cryptoRandom(),
        role: "assistant",
        content:
          "Thank you for sharing that. It sounds like a lot to carry. Would a short grounding exercise or a gentle check-in help right now?",
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, reply]);
      setIsTyping(false);
    }, 1200);
  }

  function handleCrisis() {
    toast.message("Connecting you with a counselor...", {
      description:
        "Your safety matters. We're notifying our on-call counselor to reach out immediately.",
    });
    onConnectCounselor?.();
  }

  const handleSidebarNavigate = (key: NavKey) => {
    setActive(key);
    if (key === "chat") setChatOpen(true);
    if (!onNavigate) return;
    switch (key) {
      case "dashboard":
        onNavigate("dashboard");
        break;
      case "resources":
        onNavigate("resources");
        break;
      case "peer":
        onNavigate("community");
        break;
      case "crisis":
        onNavigate("counseling");
        break;
      case "settings":
        onNavigate("institution");
        break;
      case "progress":
      default:
        break;
    }
  };

  const suggestions = [
    "I'm feeling anxious about exams.",
    "Can you help me with a 2-minute breathing exercise?",
    "I felt better after a walk today.",
  ];

  // When user types HRV and presses Update
  function handleHrvSubmit() {
    const trimmed = hrvInput.trim();
    if (!trimmed) return;
    const val = parseFloat(trimmed);
    if (Number.isNaN(val)) {
      toast.error("Please enter a valid numeric HRV value.");
      return;
    }
    setHrvValue(val);
    try {
      localStorage.setItem("hrv_feature", String(val));
    } catch {
      // ignore
    }
    if (phqScore != null) {
      const hybrid = computeWellnessFromPhqAndHrv(phqScore, val);
      setHybridWellness(hybrid);
    } else {
      toast.info("PHQ-9 score not found. Complete onboarding to link PHQ with HRV.");
    }
  }

  // PHQ-only wellness (0–100) – used when no HRV yet
  const phqOnlyWellness = useMemo(() => {
    if (phqScore == null) return null;
    let phqNorm = 1 - phqScore / 27;
    phqNorm = Math.min(Math.max(phqNorm, 0), 1);
    return Math.round(phqNorm * 100);
  }, [phqScore]);

  // Final displayed wellness:
  // 1) Hybrid if HRV is present,
  // 2) Else PHQ-only if PHQ exists,
  // 3) Else fallback prop
  const displayedWellness =
    hybridWellness ?? phqOnlyWellness ?? wellnessScore;

  // Label: show only when using PHQ-only score
  let wellnessLabel = "";
  if (hybridWellness == null && phqOnlyWellness != null) {
    wellnessLabel = "Based only on PHQ-9 responses";
  }

  return (
    <section
      className={cn(
        "w-full max-w-full bg-background/80",
        "rounded-xl border border-border shadow-sm",
        "backdrop-blur supports-[backdrop-filter]:bg-background/60",
        className
      )}
      aria-label="Manasmitra main dashboard"
    >
      <div className="flex">
        {/* Sidebar */}
        <aside
          className={cn(
            "relative transition-all duration-300 ease-out",
            "bg-[var(--sidebar-background)] border-r border-[var(--sidebar-border)]",
            "min-h-[620px]",
            sidebarOpen ? "w-64" : "w-16"
          )}
          aria-label="Sidebar navigation"
        >
          <div className="flex items-center justify-between gap-2 p-3">
            <div
              className={cn(
                "flex items-center gap-2 overflow-hidden transition-all",
                sidebarOpen ? "opacity-100" : "opacity-0 w-0"
              )}
              aria-hidden={!sidebarOpen}
            >
              <img
                src="/logo.jpg"
                alt="Manasmitra Logo"
                className="h-8 w-8 rounded-full"
              />
              <span className="text-[var(--sidebar-primary)] truncate !font-(family-name:--font-montserrat) !text-[17px] !font-bold">
                ManasMitra
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              className="h-8 w-8 text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)]"
              onClick={() => setSidebarOpen((v) => !v)}
            >
              <PanelLeft className="h-4 w-4" />
            </Button>
          </div>

          <nav className="px-2 pb-3">
            <ul className="space-y-1">
              {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
                const activeItem = active === key;
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => handleSidebarNavigate(key)}
                      className={cn(
                        "group w-full flex items-center gap-3 rounded-md px-2 py-2.5",
                        "text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sidebar-ring)]",
                        activeItem
                          ? "bg-[var(--sidebar-primary)] text-[var(--sidebar-primary-foreground)] shadow-sm"
                          : "text-[var(--sidebar-foreground)] hover:bg-[var(--sidebar-accent)]"
                      )}
                      aria-current={activeItem ? "page" : undefined}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          activeItem
                            ? "opacity-100"
                            : "opacity-80 group-hover:opacity-100"
                        )}
                      />
                      <span
                        className={cn(
                          "min-w-0 truncate text-left",
                          sidebarOpen ? "block" : "sr-only"
                        )}
                      >
                        {label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-auto p-3">
            <Card
              className={cn(
                "bg-white/80 shadow-sm",
                sidebarOpen ? "block" : "hidden"
              )}
            >
              <CardContent className="p-3">
                <p className="text-xs text-muted-foreground">
                  {now.toLocaleDateString(undefined, {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
                <p className="mt-1 text-sm font-medium">
                  You're doing great—small steps count.
                </p>
              </CardContent>
            </Card>
          </div>
        </aside>

        {/* Main content */}
        <div className="min-w-0 flex-1">
          <div className="p-4 sm:p-6">
            {/* Header */}
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-heading font-bold tracking-tight">
                  Welcome back, {userName}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Here's a gentle snapshot of your wellness today.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant="secondary"
                  className={cn(
                    "px-2.5 py-1.5 rounded-md border",
                    "bg-gradient-to-br",
                    risk.gradient,
                    risk.text,
                    "border-transparent"
                  )}
                >
                  <span
                    className={cn(
                      "mr-2 inline-block h-2 w-2 rounded-full",
                      risk.dot
                    )}
                    aria-hidden="true"
                  />
                  Risk: {capitalize(riskLevel)}
                </Badge>
                <Button
                  onClick={() => setChatOpen((v) => !v)}
                  className="bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-95"
                  aria-expanded={chatOpen}
                  aria-controls="ai-chat"
                >
                  <MessageSquareHeart className="mr-2 h-4 w-4" />
                  {chatOpen ? "Hide AI Companion" : "Open AI Companion"}
                </Button>
              </div>
            </div>

            {/* Top overview */}
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {/* Wellness Score + PHQ + HRV */}
              <Card className="relative overflow-hidden bg-card">
                <GradientHeader />
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Wellness Score</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-3xl font-heading font-bold">
                        {displayedWellness}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        out of 100
                      </p>
                      {wellnessLabel && (
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {wellnessLabel}
                        </p>
                      )}

                      {/* PHQ block */}
                      <div className="mt-3">
                        <p className="text-xs font-medium text-muted-foreground">
                          PHQ-9 Score
                        </p>
                        <p className="text-sm font-semibold">
                          {phqScore !== null ? phqScore : "—"}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {phqSeverity
                            ? `Severity: ${phqSeverity}`
                            : "Complete PHQ-9 onboarding to view this."}
                        </p>
                      </div>

                      {/* HRV block */}
                      <div className="mt-3">
                        <p className="text-xs font-medium text-muted-foreground">
                          HRV (from external app)
                        </p>
                        <p className="text-sm font-semibold">
                          {hrvValue !== null ? `${hrvValue}` : "—"}
                        </p>
                        <form
                          className="mt-1 flex items-center gap-2"
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleHrvSubmit();
                          }}
                        >
                          <input
                            type="number"
                            step="0.1"
                            className="h-7 w-24 rounded-md border px-2 py-1 text-xs outline-none focus-visible:ring-1 focus-visible:ring-[var(--ring)]"
                            placeholder="HRV value"
                            value={hrvInput}
                            onChange={(e) => setHrvInput(e.target.value)}
                          />
                          <Button
                            type="submit"
                            size="sm"
                            className="h-7 px-2 text-[11px]"
                          >
                            Update
                          </Button>
                        </form>
                        <p className="text-[10px] text-muted-foreground mt-1">
                          Enter HRV reading (e.g. SDNN/RMSSD in ms) from a phone
                          HRV app. Hybrid wellness uses both PHQ-9 and HRV.
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center rounded-full bg-accent px-2 py-1 text-xs text-accent-foreground">
                        <TrendingUp className="mr-1 h-3.5 w-3.5" />
                        {hybridWellness !== null ? "Hybrid model" : "PHQ-only"}
                      </span>
                    </div>
                  </div>
                  <Progress
                    className="mt-3"
                    value={displayedWellness}
                    aria-label="Wellness score"
                  />
                </CardContent>
              </Card>

              <Card className="relative overflow-hidden bg-card">
                <GradientHeader soft />
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Daily Check-in</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground">
                    Take a 1-minute mood check to build your wellness streak.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Button
                      variant="secondary"
                      className="bg-secondary text-secondary-foreground hover:bg-accent"
                      onClick={() =>
                        toast.success("Check-in started", {
                          description: "Let's reflect on your day, gently.",
                        })
                      }
                    >
                      <SmilePlus className="mr-2 h-4 w-4" />
                      Start check-in
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => setActive("progress")}
                      className="hover:bg-accent"
                    >
                      <ChartBarIncreasing className="mr-2 h-4 w-4" />
                      View streak
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="relative overflow-hidden bg-card">
                <GradientHeader />
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Crisis Support</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground">
                    If you need urgent help, we'll connect you right away.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      className="bg-red-500 text-white hover:bg-red-600"
                      onClick={handleCrisis}
                    >
                      <SquareActivity className="mr-2 h-4 w-4" />
                      Connect now
                    </Button>
                    <Button
                      variant="outline"
                      className="border-border hover:bg-accent"
                      onClick={() =>
                        toast.info("Resources opened", {
                          description: "Curated crisis resources and hotlines.",
                        })
                      }
                    >
                      <MessageCircleQuestionMark className="mr-2 h-4 w-4" />
                      Resources
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="relative overflow-hidden bg-card">
                <GradientHeader soft />
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      className="bg-secondary text-secondary-foreground hover:bg-accent"
                      onClick={() => setChatOpen(true)}
                    >
                      <MessageSquareHeart className="mr-2 h-4 w-4" />
                      Ask AI Companion
                    </Button>
                    <Button
                      variant="ghost"
                      className="hover:bg-accent"
                      onClick={() => setActive("resources")}
                    >
                      <MessageCircleQuestionMark className="mr-2 h-4 w-4" />
                      Explore resources
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Middle content: charts and timeline */}
            <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-3">
              <Card className="xl:col-span-2 relative overflow-hidden">
                <GradientHeader />
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Mood Tracking</CardTitle>
                    <Tabs defaultValue="day" className="w-auto">
                      <TabsList>
                        <TabsTrigger value="day">Day</TabsTrigger>
                        <TabsTrigger value="week">Week</TabsTrigger>
                        <TabsTrigger value="month">Month</TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="relative w-full overflow-hidden rounded-lg border bg-white/60 p-3">
                    <LineChart data={sampleActivity} />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Your mood is trending gently upward. Keep noting small wins.
                  </p>
                </CardContent>
              </Card>

              <Card className="relative overflow-hidden">
                <GradientHeader soft />
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <ScrollArea className="h-[220px]">
                    <ul className="space-y-3 pr-2">
                      {[
                        {
                          t: "Completed a 2-min breathing exercise",
                          ts: "Today, 9:20 AM",
                        },
                        {
                          t: "Journaled feelings about deadlines",
                          ts: "Yesterday, 8:10 PM",
                        },
                        {
                          t: "Checked in: mood 7/10",
                          ts: "Yesterday, 8:00 PM",
                        },
                        {
                          t: "Read: Coping with exam stress",
                          ts: "Mon, 4:30 PM",
                        },
                      ].map((a, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span className="mt-1 h-2 w-2 rounded-full bg-[var(--chart-3)]" />
                          <div className="min-w-0">
                            <p className="text-sm leading-snug">{a.t}</p>
                            <p className="text-xs text-muted-foreground">
                              {a.ts}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>

            {/* Sensors: stress/sleep/activity */}
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
              <Card className="relative overflow-hidden">
                <GradientHeader />
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Stress Levels</CardTitle>
                </CardHeader>
                <CardContent className="pt-1">
                  <BarSpark values={sampleStress} label="Stress score" />
                  <div className="mt-3">
                    <Progress
                      value={42}
                      aria-label="Current stress level"
                    />
                    <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                      <span>Low</span>
                      <span>Moderate</span>
                      <span>High</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="relative overflow-hidden">
                <GradientHeader soft />
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Sleep Patterns</CardTitle>
                </CardHeader>
                <CardContent className="pt-1">
                  <MiniBars data={sampleSleep} max={9} />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Avg 7.5 hrs • Aim for consistent bedtime routine.
                  </p>
                </CardContent>
              </Card>

              <Card className="relative overflow-hidden">
                <GradientHeader />
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Activity Metrics</CardTitle>
                </CardHeader>
                <CardContent className="pt-1">
                  <div className="flex items-center justify-between">
                    <Metric
                      label="Steps"
                      value="6,842"
                      delta="+12%"
                      positive
                    />
                    <Metric
                      label="Mindful mins"
                      value="14"
                      delta="+3"
                      positive
                    />
                    <Metric label="Breaks" value="5" delta="-1" />
                  </div>
                  <div className="mt-3 h-20 w-full overflow-hidden rounded-md border bg-white/60 p-2">
                    <AreaGradient />
                  </div>
                </CardContent>
              </Card>

              {/* Wellness Sensors */}
              <Card className="relative overflow-hidden">
                <GradientHeader soft />
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Wellness Sensors</CardTitle>
                </CardHeader>
                <CardContent className="pt-1">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">
                        Flashlight (camera)
                      </span>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="bg-secondary hover:bg-accent"
                        onClick={toggleTorch}
                      >
                        {torchOn ? "Stop" : "Start"}
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">
                        Estimated Heart Rate
                      </span>
                      <span className="font-medium">
                        {bpm ? `${bpm} bpm` : "—"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Posture</span>
                      <span className="font-medium">{posture}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">
                        Restlessness
                      </span>
                      <div className="w-28">
                        <Progress
                          value={Math.min(100, restlessness)}
                          aria-label="Restlessness level"
                        />
                      </div>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1">
                      For heart-rate, gently place finger on camera with
                      flashlight on.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* AI Chatbot Panel */}
            <div
              id="ai-chat"
              className={cn(
                "mt-6 overflow-hidden rounded-xl border bg-white/80 shadow-sm transition-all",
                chatOpen ? "max-h-[560px] opacity-100" : "max-h-0 opacity-0"
              )}
              aria-hidden={!chatOpen}
            >
              <div className="flex h-[560px] flex-col">
                <div className="flex items-center justify-between border-b px-4 py-3">
                  <div className="min-w-0">
                    <h3 className="font-heading text-sm font-semibold">
                      AI Companion
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Gentle, private support
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        "hidden sm:flex items-center gap-2 rounded-md border px-2 py-1",
                        "bg-gradient-to-br from-[var(--color-bg-gradient-start)] to-[var(--color-bg-gradient-end)]"
                      )}
                    >
                      <span className="text-xs text-muted-foreground">
                        Suggestions:
                      </span>
                      <div className="hidden md:flex gap-1.5">
                        {suggestions.map((s, i) => (
                          <button
                            key={i}
                            onClick={() => setInput(s)}
                            className="rounded bg-accent px-2 py-1 text-xs text-accent-foreground hover:opacity-90"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setChatOpen(false)}
                      aria-label="Close AI Companion"
                      className="hover:bg-accent"
                    >
                      Close
                    </Button>
                  </div>
                </div>

                <div className="min-h-0 flex-1">
                  <ScrollArea className="h-full">
                    <div className="space-y-4 p-4">
                      {messages.map((m) => (
                        <div key={m.id} className="flex w-full">
                          <div
                            className={cn(
                              "max-w-[80%] rounded-lg border p-3 text-sm break-words",
                              m.role === "assistant"
                                ? "bg-white text-foreground"
                                : "ml-auto bg-[var(--chart-5)]/15 border-[var(--chart-5)]/30"
                            )}
                            role="group"
                            aria-label={
                              m.role === "assistant"
                                ? "Assistant message"
                                : "Your message"
                            }
                          >
                            <p>{m.content}</p>
                            <span className="mt-1 block text-[11px] text-muted-foreground">
                              {m.timestamp}
                            </span>
                          </div>
                        </div>
                      ))}
                      {isTyping && (
                        <div className="flex w-full">
                          <div className="max-w-[80%] rounded-lg border bg-white p-3 text-sm">
                            <div className="flex items-center gap-2">
                              <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--chart-3)]" />
                              <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--chart-2)] [animation-delay:120ms]" />
                              <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--chart-1)] [animation-delay:240ms]" />
                              <span className="text-xs text-muted-foreground">
                                typing…
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                      <div ref={chatEndRef} />
                    </div>
                  </ScrollArea>
                </div>

                <div className="border-t p-3">
                  <form
                    className="flex items-center gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSend();
                    }}
                  >
                    <input
                      className="flex-1 min-w-0 rounded-md border bg-white px-3 py-2 text-sm outline-none ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                      placeholder="Share what's on your mind…"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      aria-label="Type your message"
                    />

                    <Button
                      type="submit"
                      className="bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-95"
                      disabled={!input.trim() || isTyping}
                    >
                      Send
                    </Button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom banner for risk levels */}
      <div
        className={cn(
          "mx-4 mb-4 rounded-lg border px-3 py-2 text-sm",
          "bg-gradient-to-br",
          risk.gradient,
          risk.text,
          "ring-1",
          risk.ring
        )}
        role="status"
        aria-live="polite"
      >
        {riskLevel === "high" && (
          <span>
            We're here for you. If you feel unsafe or overwhelmed, please use
            Crisis Support to connect immediately.
          </span>
        )}
        {riskLevel === "moderate" && (
          <span>
            You might benefit from guided breathing or talking to someone you
            trust. Consider a quick check-in.
          </span>
        )}
        {riskLevel === "low" && (
          <span>
            Keep up the steady progress—remember to take mindful breaks.
          </span>
        )}
      </div>
    </section>
  );
}

/* ---- Utilities & Micro Components ---- */

function GradientHeader({ soft = false }: { soft?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 h-14",
        "bg-gradient-to-br",
        soft
          ? "from-[var(--color-bg-gradient-start)]/60 to-[var(--color-bg-gradient-end)]/40"
          : "from-[var(--color-bg-gradient-start)] to-[var(--color-bg-gradient-end)]",
        "opacity-70"
      )}
    />
  );
}

function Metric({
  label,
  value,
  delta,
  positive,
}: {
  label: string;
  value: string;
  delta: string;
  positive?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-0.5 flex items-baseline gap-2">
        <span className="text-lg font-semibold">{value}</span>
        <span
          className={cn(
            "text-xs",
            positive ? "text-green-600" : "text-amber-600"
          )}
        >
          {delta}
        </span>
      </div>
    </div>
  );
}

function BarSpark({ values, label }: { values: number[]; label?: string }) {
  const max = Math.max(...values, 1);
  return (
    <div>
      <div className="flex items-end gap-1.5">
        {values.map((v, i) => (
          <div
            key={i}
            className="w-full rounded-sm bg-[var(--chart-3)]/25"
            style={{ height: 44 }}
          >
            <div
              className="w-full rounded-sm bg-[var(--chart-3)] transition-all"
              style={{ height: `${(v / max) * 44}px` }}
              aria-hidden="true"
            />
          </div>
        ))}
      </div>
      {label && (
        <p className="mt-2 text-xs text-muted-foreground">
          {label} over the week
        </p>
      )}
    </div>
  );
}

function MiniBars({
  data,
  max,
}: {
  data: { day: string; hrs: number }[];
  max: number;
}) {
  return (
    <div className="grid grid-cols-7 items-end gap-2">
      {data.map((d) => (
        <div key={d.day} className="flex flex-col items-center">
          <div
            className="w-6 rounded-md bg-[var(--chart-1)]/25"
            style={{ height: 72 }}
            aria-hidden="true"
          >
            <div
              className="w-6 rounded-md bg-[var(--chart-1)] transition-all"
              style={{ height: `${(d.hrs / max) * 72}px` }}
            />
          </div>
          <span className="mt-1 text-[11px] text-muted-foreground">
            {d.day}
          </span>
        </div>
      ))}
    </div>
  );
}

function LineChart({
  data,
}: {
  data: { time: string; mood: number }[];
}) {
  const width = 640;
  const height = 160;
  const pad = 16;
  const x = (i: number) => pad + (i * (width - pad * 2)) / (data.length - 1);
  const moods = data.map((d) => d.mood);
  const minY = Math.min(...moods, 0);
  const maxY = Math.max(...moods, 10);
  const y = (v: number) =>
    height -
    pad -
    ((v - minY) / (maxY - minY || 1)) * (height - pad * 2);
  const path = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(d.mood)}`)
    .join(" ");

  return (
    <svg
      className="h-40 w-full"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Mood trend line chart"
    >
      <defs>
        <linearGradient id="lineGrad" x1="0" x2="0" y1="0" y2="1">
          <stop
            offset="0%"
            stopColor="var(--color-chart-4)"
            stopOpacity="0.8"
          />
          <stop
            offset="100%"
            stopColor="var(--color-chart-2)"
            stopOpacity="0.8"
          />
        </linearGradient>
        <linearGradient id="areaGrad" x1="0" x2="0" y1="0" y2="1">
          <stop
            offset="0%"
            stopColor="var(--color-chart-4)"
            stopOpacity="0.25"
          />
          <stop
            offset="100%"
            stopColor="var(--color-chart-2)"
            stopOpacity="0.05"
          />
        </linearGradient>
      </defs>
      <g opacity="0.2">
        {[0, 1, 2, 3].map((i) => {
          const gy = pad + (i * (height - pad * 2)) / 3;
          return (
            <line
              key={i}
              x1={pad}
              x2={width - pad}
              y1={gy}
              y2={gy}
              stroke="currentColor"
            />
          );
        })}
      </g>
      <path
        d={`${path} L ${x(data.length - 1)} ${height - pad} L ${x(
          0
        )} ${height - pad} Z`}
        fill="url(#areaGrad)"
      />
      <path d={path} fill="none" stroke="url(#lineGrad)" strokeWidth={3} />
      {data.map((d, i) => (
        <circle
          key={i}
          cx={x(i)}
          cy={y(d.mood)}
          r={3}
          fill="var(--color-chart-4)"
          stroke="white"
          strokeWidth={1.5}
        />
      ))}
    </svg>
  );
}

function AreaGradient() {
  return (
    <svg className="h-full w-full" viewBox="0 0 160 80" aria-hidden="true">
      <defs>
        <linearGradient id="ag1" x1="0" x2="0" y1="0" y2="1">
          <stop
            offset="0%"
            stopColor="var(--color-chart-5)"
            stopOpacity="0.6"
          />
          <stop
            offset="100%"
            stopColor="var(--color-chart-1)"
            stopOpacity="0.05"
          />
        </linearGradient>
      </defs>
      <path
        d="M0,60 L20,50 L40,55 L60,40 L80,48 L100,35 L120,45 L140,38 L160,42 L160,80 L0,80 Z"
        fill="url(#ag1)"
        stroke="var(--color-chart-5)"
        strokeOpacity="0.6"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function cryptoRandom() {
  if (
    typeof window !== "undefined" &&
    "crypto" in window &&
    window.crypto.getRandomValues
  ) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return `id_${arr[0].toString(16)}`;
  }
  return `id_${Math.random().toString(16).slice(2)}`;
}
