"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarPlus2,
  Calendar,
  Clock,
  Clock2,
  CalendarFold,
  CalendarX2,
  Webhook,
  Nfc,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Specialization =
  | "Anxiety"
  | "Depression"
  | "Stress"
  | "Relationships"
  | "Academic"
  | "Trauma"
  | "LGBTQ+"
  | "Addiction";

type Modality = "In-person" | "Video" | "Phone" | "Chat";

type ReminderChannel = "email" | "sms" | "push";

export type Counselor = {
  id: string;
  name: string;
  pronouns?: string;
  photoUrl: string;
  specializations: Specialization[];
  modalities: Modality[];
  rating: number; // 0-5
  reviewsCount: number;
  nextAvailabilities: string[]; // e.g., "10:30", "14:00"
};

export type Session = {
  id: string;
  counselorName: string;
  date: string; // ISO date
  time: string; // "HH:mm"
  modality: Modality;
  videoLink?: string;
  notes?: string;
  goals?: string[];
  progress?: string;
  canJoin?: boolean;
  isPast?: boolean;
};

interface CounselingBookingProps {
  className?: string;
  counselors?: Counselor[];
  upcomingSessions?: Session[];
  pastSessions?: Session[];
  onBookAppointment?: (payload: {
    counselorId: string;
    date: string;
    time: string;
    recurring: boolean;
    frequency?: "weekly" | "biweekly" | "monthly";
    reminderChannels: ReminderChannel[];
    modality: Modality;
    videoEnabled?: boolean;
    recordConsent?: boolean;
  }) => Promise<void> | void;
  onSubmitPreSession?: (payload: {
    mood: "very-low" | "low" | "neutral" | "high" | "very-high";
    concerns: string[];
    focusNotes: string;
    shareWithCounselor: boolean;
  }) => Promise<void> | void;
  onPaymentsSave?: (payload: {
    method: "insurance" | "self-pay";
    insuranceProvider?: string;
    memberId?: string;
    slidingScale?: number;
    lastMinuteNotifications: boolean;
  }) => Promise<void> | void;
}

const DEFAULT_COUNSELORS: Counselor[] = [
  {
    id: "c1",
    name: "Dr. A.",
    pronouns: "she/her",
    photoUrl:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=800&auto=format&fit=crop",
    specializations: ["Anxiety", "Academic", "Stress"],
    modalities: ["Video", "In-person"],
    rating: 4.8,
    reviewsCount: 128,
    nextAvailabilities: ["10:30", "14:00", "16:30"],
  },
  {
    id: "c2",
    name: "Dr. B.",
    pronouns: "he/him",
    photoUrl:
      "https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=800&auto=format&fit=crop",
    specializations: ["Depression", "Trauma", "Addiction"],
    modalities: ["Video", "Phone"],
    rating: 4.6,
    reviewsCount: 96,
    nextAvailabilities: ["09:00", "13:15"],
  },
  {
    id: "c3",
    name: "Mx. C.",
    pronouns: "they/them",
    photoUrl:
      "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?q=80&w=800&auto=format&fit=crop",
    specializations: ["LGBTQ+", "Relationships", "Stress"],
    modalities: ["Chat", "Video"],
    rating: 4.9,
    reviewsCount: 172,
    nextAvailabilities: ["11:00", "15:30", "18:00"],
  },
];

const DEFAULT_UPCOMING: Session[] = [
  {
    id: "s1",
    counselorName: "Dr. A.",
    date: new Date().toISOString().slice(0, 10),
    time: "14:00",
    modality: "Video",
    videoLink: "#",
    canJoin: true,
  },
  {
    id: "s2",
    counselorName: "Dr. B.",
    date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    time: "09:00",
    modality: "Phone",
    canJoin: false,
  },
];

const DEFAULT_PAST: Session[] = [
  {
    id: "p1",
    counselorName: "Dr. A.",
    date: new Date(Date.now() - 86400000 * 7).toISOString().slice(0, 10),
    time: "10:30",
    modality: "Video",
    isPast: true,
    notes:
      "Explored academic stressors, agreed on manageable study routines and sleep hygiene.",
    goals: ["Improve sleep routine", "Weekly check-in"],
    progress: "Progressing",
  },
];

const specializations: Specialization[] = [
  "Anxiety",
  "Depression",
  "Stress",
  "Relationships",
  "Academic",
  "Trauma",
  "LGBTQ+",
  "Addiction",
];

const modalities: Modality[] = ["In-person", "Video", "Phone", "Chat"];

export default function CounselingBooking({
  className,
  counselors = DEFAULT_COUNSELORS,
  upcomingSessions = DEFAULT_UPCOMING,
  pastSessions = DEFAULT_PAST,
  onBookAppointment,
  onSubmitPreSession,
  onPaymentsSave,
}: CounselingBookingProps) {
  const [activeCounselor, setActiveCounselor] = useState<string | null>(null);
  const [filterSpec, setFilterSpec] = useState<string | undefined>(undefined);
  const [filterModality, setFilterModality] = useState<string | undefined>(
    undefined
  );
  const [search, setSearch] = useState("");
  const [dateByCounselor, setDateByCounselor] = useState<Record<string, string>>(
    {}
  );
  const [timeByCounselor, setTimeByCounselor] = useState<Record<string, string>>(
    {}
  );
  const [recurringByCounselor, setRecurringByCounselor] = useState<
    Record<string, boolean>
  >({});
  const [freqByCounselor, setFreqByCounselor] = useState<
    Record<string, "weekly" | "biweekly" | "monthly" | undefined>
  >({});
  const [channelsByCounselor, setChannelsByCounselor] = useState<
    Record<string, ReminderChannel[]>
  >({});
  const [modalityByCounselor, setModalityByCounselor] = useState<
    Record<string, Modality | undefined>
  >({});
  const [videoByCounselor, setVideoByCounselor] = useState<
    Record<string, boolean>
  >({});
  const [recordConsentByCounselor, setRecordConsentByCounselor] = useState<
    Record<string, boolean>
  >({});
  const [lastMinuteNotifications, setLastMinuteNotifications] = useState(true);

  // Pre-session state
  const [mood, setMood] = useState<
    "very-low" | "low" | "neutral" | "high" | "very-high"
  >("neutral");
  const [concerns, setConcerns] = useState<string[]>([]);
  const [focusNotes, setFocusNotes] = useState("");
  const [shareWithCounselor, setShareWithCounselor] = useState(true);

  // Payments state
  const [payMethod, setPayMethod] = useState<"insurance" | "self-pay">(
    "self-pay"
  );
  const [provider, setProvider] = useState<string | undefined>(undefined);
  const [memberId, setMemberId] = useState("");
  const [slidingScale, setSlidingScale] = useState(60);

  const filteredCounselors = useMemo(() => {
    return counselors.filter((c) => {
      const matchesSpec = filterSpec
        ? c.specializations.includes(filterSpec as Specialization)
        : true;
      const matchesMod = filterModality
        ? c.modalities.includes(filterModality as Modality)
        : true;
      const matchesSearch = search
        ? [c.name, c.specializations.join(" ")].join(" ").toLowerCase().includes(search.toLowerCase())
        : true;
      return matchesSpec && matchesMod && matchesSearch;
    });
  }, [counselors, filterSpec, filterModality, search]);

  function toggleChannel(cid: string, ch: ReminderChannel) {
    setChannelsByCounselor((prev) => {
      const current = prev[cid] ?? ["email"];
      const next = current.includes(ch)
        ? current.filter((x) => x !== ch)
        : [...current, ch];
      return { ...prev, [cid]: next };
    });
  }

  async function handleBook(c: Counselor) {
    const date = dateByCounselor[c.id] || new Date().toISOString().slice(0, 10);
    const time = timeByCounselor[c.id] || c.nextAvailabilities[0];
    const recurring = !!recurringByCounselor[c.id];
    const frequency = freqByCounselor[c.id];
    const reminderChannels = channelsByCounselor[c.id] ?? ["email"];
    const modality = modalityByCounselor[c.id] ?? c.modalities[0];
    const videoEnabled = videoByCounselor[c.id] ?? modality === "Video";
    const recordConsent = recordConsentByCounselor[c.id] ?? false;

    if (!date || !time) {
      toast.error("Please select a date and time.");
      return;
    }
    try {
      if (onBookAppointment) {
        await onBookAppointment({
          counselorId: c.id,
          date,
          time,
          recurring,
          frequency,
          reminderChannels,
          modality,
          videoEnabled,
          recordConsent,
        });
      }
      toast.success("Appointment requested. You'll receive a confirmation shortly.");
      setActiveCounselor(null);
    } catch (e) {
      toast.error("Unable to book right now. Please try again.");
    }
  }

  async function handlePreSessionSubmit() {
    try {
      if (onSubmitPreSession) {
        await onSubmitPreSession({
          mood,
          concerns,
          focusNotes,
          shareWithCounselor,
        });
      }
      toast.success("Pre-session check-in saved.");
      setFocusNotes("");
    } catch {
      toast.error("Could not save check-in. Please retry.");
    }
  }

  async function handlePaymentsSave() {
    try {
      if (onPaymentsSave) {
        await onPaymentsSave({
          method: payMethod,
          insuranceProvider: provider,
          memberId: memberId || undefined,
          slidingScale: payMethod === "self-pay" ? slidingScale : undefined,
          lastMinuteNotifications,
        });
      }
      toast.success("Preferences saved.");
    } catch {
      toast.error("Unable to save payment preferences.");
    }
  }

  return (
    <section
      className={[
        "w-full max-w-full",
        "bg-card text-card-foreground",
        "rounded-lg border",
        "shadow-sm",
        "p-4 sm:p-6",
        className || "",
      ].join(" ")}
      aria-label="Counseling booking and management"
    >
      <header className="w-full max-w-full">
        <div className="flex flex-col gap-3 sm:gap-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg sm:text-xl md:text-2xl font-heading font-semibold tracking-tight">
              Professional Counseling
            </h2>
            <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
              <CalendarFold className="h-4 w-4" aria-hidden />
              <span className="truncate">Private & HIPAA-compliant</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground max-w-prose">
            Book confidential sessions, track progress, and access urgent support. Your identity is always protected in reviews and feedback.
          </p>
        </div>

        <div className="mt-4">
          <Card className="bg-secondary">
            <CardContent className="py-3 sm:py-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <CalendarX2 className="h-5 w-5 text-primary" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-sm font-medium">Need help now?</p>
                    <p className="text-xs text-muted-foreground">
                      View counselors available immediately or access campus resources.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Button
                    onClick={() =>
                      toast.message("Immediate availability", {
                        description:
                          "We're checking who can see you in the next hour.",
                      })
                    }
                    className="w-full sm:w-auto"
                    variant="default"
                  >
                    <Clock2 className="h-4 w-4 mr-2" aria-hidden />
                    See Immediate Availability
                  </Button>
                  <Button
                    onClick={() =>
                      toast.info("Emergency contacts", {
                        description:
                          "Campus safety: (000) 000-0000 • National hotline: 988",
                      })
                    }
                    variant="secondary"
                    className="w-full sm:w-auto"
                  >
                    <Webhook className="h-4 w-4 mr-2" aria-hidden />
                    Emergency Contacts
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </header>

      <div className="mt-6">
        <Tabs defaultValue="find">
          <TabsList className="grid grid-cols-2 sm:inline-flex overflow-x-auto">
            <TabsTrigger value="find">Find Counselor</TabsTrigger>
            <TabsTrigger value="sessions">My Sessions</TabsTrigger>
            <TabsTrigger value="pre">Pre-Session</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
          </TabsList>

          <TabsContent value="find" className="focus-visible:outline-none">
            <div className="flex flex-col gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Search & Filters</CardTitle>
                  <CardDescription>
                    Tailor your search by expertise, modality, and more.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3 sm:grid-cols-4">
                  <div className="sm:col-span-2">
                    <label htmlFor="search" className="text-xs font-medium text-muted-foreground">
                      Search
                    </label>
                    <Input
                      id="search"
                      placeholder="Name, topic, or keyword"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">
                      Specialization
                    </label>
                    <Select
                      onValueChange={(v) => setFilterSpec(v)}
                      value={filterSpec}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Any" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Specializations</SelectLabel>
                          {specializations.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">
                      Modality
                    </label>
                    <Select
                      onValueChange={(v) => setFilterModality(v)}
                      value={filterModality}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Any" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Modality</SelectLabel>
                          {modalities.map((m) => (
                            <SelectItem key={m} value={m}>
                              {m}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-muted-foreground">
                    Tip: You can keep your identity private while leaving feedback.
                  </div>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setFilterSpec(undefined);
                      setFilterModality(undefined);
                      setSearch("");
                    }}
                  >
                    Clear filters
                  </Button>
                </CardFooter>
              </Card>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCounselors.map((c) => {
                  const expanded = activeCounselor === c.id;
                  return (
                    <Card
                      key={c.id}
                      className="flex flex-col overflow-hidden"
                      aria-label={`Counselor card for ${c.name}`}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start gap-3">
                          <div className="relative h-12 w-12 rounded-md overflow-hidden bg-muted flex-shrink-0">
                            <img
                              src={c.photoUrl}
                              alt={`${c.name} portrait`}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <CardTitle className="text-base leading-tight truncate">
                              {c.name}
                            </CardTitle>
                            <CardDescription className="text-xs">
                              {c.pronouns ? `${c.pronouns} • ` : ""}
                              {c.modalities.join(" • ")}
                            </CardDescription>
                            <div className="mt-2 text-xs text-muted-foreground">
                              Anonymous rating: {c.rating.toFixed(1)} / 5 ({c.reviewsCount})
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="flex flex-wrap gap-1.5">
                          {c.specializations.map((s) => (
                            <span
                              key={s}
                              className="text-[11px] px-2 py-0.5 rounded-full bg-accent text-accent-foreground"
                            >
                              {s}
                            </span>
                          ))}
                        </div>

                        <div className="mt-3">
                          <div className="text-xs font-medium text-muted-foreground mb-2">
                            Next availability
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {c.nextAvailabilities.map((t) => (
                              <button
                                key={t}
                                type="button"
                                onClick={() =>
                                  setTimeByCounselor((prev) => ({
                                    ...prev,
                                    [c.id]: t,
                                  }))
                                }
                                className={[
                                  "px-2.5 py-1 rounded-md border text-xs",
                                  timeByCounselor[c.id] === t
                                    ? "bg-primary text-primary-foreground border-primary"
                                    : "bg-secondary text-foreground hover:bg-accent",
                                ].join(" ")}
                                aria-pressed={timeByCounselor[c.id] === t}
                              >
                                <Clock className="inline h-3.5 w-3.5 mr-1 -mt-0.5" aria-hidden />
                                {t}
                              </button>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                      <CardFooter className="mt-auto flex items-center justify-between gap-2">
                        <Button
                          variant={expanded ? "secondary" : "default"}
                          onClick={() =>
                            setActiveCounselor(expanded ? null : c.id)
                          }
                          aria-expanded={expanded}
                        >
                          <CalendarPlus2 className="h-4 w-4 mr-2" aria-hidden />
                          {expanded ? "Close" : "Book"}
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() =>
                            toast.message("Anonymous reviews", {
                              description:
                                "Reviews are anonymized to protect your privacy.",
                            })
                          }
                        >
                          <Calendar className="h-4 w-4 mr-2" aria-hidden />
                          Reviews
                        </Button>
                      </CardFooter>

                      {expanded && (
                        <div className="px-6 pb-5 pt-2 border-t mt-2">
                          <div className="grid gap-3">
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label
                                  htmlFor={`date-${c.id}`}
                                  className="text-xs font-medium text-muted-foreground"
                                >
                                  Date
                                </label>
                                <Input
                                  id={`date-${c.id}`}
                                  type="date"
                                  value={
                                    dateByCounselor[c.id] ||
                                    new Date().toISOString().slice(0, 10)
                                  }
                                  onChange={(e) =>
                                    setDateByCounselor((prev) => ({
                                      ...prev,
                                      [c.id]: e.target.value,
                                    }))
                                  }
                                  className="mt-1"
                                />
                              </div>
                              <div>
                                <label className="text-xs font-medium text-muted-foreground">
                                  Modality
                                </label>
                                <Select
                                  value={
                                    modalityByCounselor[c.id] || c.modalities[0]
                                  }
                                  onValueChange={(v) =>
                                    setModalityByCounselor((prev) => ({
                                      ...prev,
                                      [c.id]: v as Modality,
                                    }))
                                  }
                                >
                                  <SelectTrigger className="mt-1">
                                    <SelectValue placeholder="Select modality" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectGroup>
                                      <SelectLabel>Available</SelectLabel>
                                      {c.modalities.map((m) => (
                                        <SelectItem key={m} value={m}>
                                          {m}
                                        </SelectItem>
                                      ))}
                                    </SelectGroup>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-3 rounded-md bg-secondary p-3">
                              <div className="min-w-0">
                                <p className="text-sm font-medium">
                                  Recurring sessions
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  Set up a weekly cadence with reminders.
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Switch
                                  checked={!!recurringByCounselor[c.id]}
                                  onCheckedChange={(v) =>
                                    setRecurringByCounselor((prev) => ({
                                      ...prev,
                                      [c.id]: !!v,
                                    }))
                                  }
                                  aria-label="Enable recurring"
                                />
                                <Select
                                  value={freqByCounselor[c.id]}
                                  onValueChange={(v) =>
                                    setFreqByCounselor((prev) => ({
                                      ...prev,
                                      [c.id]: v as
                                        | "weekly"
                                        | "biweekly"
                                        | "monthly",
                                    }))
                                  }
                                >
                                  <SelectTrigger
                                    className="w-36"
                                    disabled={!recurringByCounselor[c.id]}
                                  >
                                    <SelectValue placeholder="Frequency" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="weekly">Weekly</SelectItem>
                                    <SelectItem value="biweekly">
                                      Every 2 weeks
                                    </SelectItem>
                                    <SelectItem value="monthly">
                                      Monthly
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                              <div className="rounded-md border p-3">
                                <p className="text-sm font-medium mb-2">
                                  Reminders
                                </p>
                                <div className="flex flex-wrap gap-3">
                                  {(["email", "sms", "push"] as ReminderChannel[]).map(
                                    (ch) => {
                                      const selected =
                                        (channelsByCounselor[c.id] ?? ["email"]).includes(
                                          ch
                                        );
                                      return (
                                        <label
                                          key={ch}
                                          className="flex items-center gap-2 text-sm"
                                        >
                                          <Checkbox
                                            checked={selected}
                                            onCheckedChange={() =>
                                              toggleChannel(c.id, ch)
                                            }
                                            aria-label={`Enable ${ch} reminders`}
                                          />
                                          <span className="capitalize">{ch}</span>
                                        </label>
                                      );
                                    }
                                  )}
                                </div>
                              </div>
                              <div className="rounded-md border p-3">
                                <p className="text-sm font-medium mb-2 flex items-center">
                                  <Nfc className="h-4 w-4 mr-2" aria-hidden />
                                  Remote session
                                </p>
                                <div className="space-y-2">
                                  <label className="flex items-center gap-2 text-sm">
                                    <Switch
                                      checked={
                                        videoByCounselor[c.id] ??
                                        (modalityByCounselor[c.id] ?? c.modalities[0]) ===
                                          "Video"
                                      }
                                      onCheckedChange={(v) =>
                                        setVideoByCounselor((prev) => ({
                                          ...prev,
                                          [c.id]: !!v,
                                        }))
                                      }
                                      aria-label="Enable video call"
                                    />
                                    Video call (HIPAA-compliant)
                                  </label>
                                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <Checkbox
                                      checked={!!recordConsentByCounselor[c.id]}
                                      onCheckedChange={(v) =>
                                        setRecordConsentByCounselor((prev) => ({
                                          ...prev,
                                          [c.id]: !!v,
                                        }))
                                      }
                                      aria-label="Consent to recording"
                                    />
                                    Optionally allow session recording for personal review.
                                  </label>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                onClick={() => setActiveCounselor(null)}
                              >
                                Cancel
                              </Button>
                              <Button onClick={() => handleBook(c)}>
                                <CalendarPlus2 className="h-4 w-4 mr-2" aria-hidden />
                                Request Appointment
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>

              {filteredCounselors.length === 0 && (
                <div className="text-center text-sm text-muted-foreground py-10">
                  No counselors match your filters. Try adjusting your search.
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="sessions">
            <div className="grid gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Upcoming</CardTitle>
                  <CardDescription>
                    Join video sessions or manage appointments.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {upcomingSessions.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-start justify-between gap-3 rounded-md border p-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-primary" aria-hidden />
                          <p className="text-sm font-medium break-words">
                            {s.counselorName} • {s.date} at {s.time} ({s.modality})
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          Reschedule up to 24 hours prior to avoid a fee.
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {s.canJoin && s.modality === "Video" ? (
                          <Button
                            onClick={() =>
                              toast.success("Launching secure video room...")
                            }
                          >
                            <Clock className="h-4 w-4 mr-2" aria-hidden />
                            Join
                          </Button>
                        ) : (
                          <Button
                            variant="secondary"
                            onClick={() => toast.message("Details", { description: "Session details updated." })}
                          >
                            Details
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          onClick={() => toast.info("Reschedule requested")}
                        >
                          Reschedule
                        </Button>
                      </div>
                    </div>
                  ))}
                  {upcomingSessions.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      You have no upcoming sessions.
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">History & Progress</CardTitle>
                  <CardDescription>
                    Track notes, goals, and leave private feedback.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {pastSessions.map((s) => (
                    <div key={s.id} className="rounded-md border p-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Clock2 className="h-4 w-4 text-primary" aria-hidden />
                          <p className="text-sm font-medium">
                            {s.counselorName} • {s.date} at {s.time} ({s.modality})
                          </p>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {s.progress || "Completed"}
                        </span>
                      </div>
                      {s.notes && (
                        <p className="text-sm mt-2">{s.notes}</p>
                      )}
                      {s.goals && s.goals.length > 0 && (
                        <ul className="mt-2 text-sm list-disc pl-5">
                          {s.goals.map((g, i) => (
                            <li key={i}>{g}</li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-3 grid sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-1">
                          <label className="text-xs font-medium text-muted-foreground">
                            Private rating
                          </label>
                          <Select
                            onValueChange={(v) =>
                              toast.success(`Thanks for rating ${v}/5`)
                            }
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue placeholder="Select 1–5" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">1</SelectItem>
                              <SelectItem value="2">2</SelectItem>
                              <SelectItem value="3">3</SelectItem>
                              <SelectItem value="4">4</SelectItem>
                              <SelectItem value="5">5</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-xs font-medium text-muted-foreground">
                            Anonymous feedback
                          </label>
                          <div className="flex gap-2 mt-1">
                            <Input
                              placeholder="Share what helped most..."
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  toast.success("Feedback submitted anonymously.");
                                }
                              }}
                            />
                            <Button
                              variant="secondary"
                              onClick={() => toast.success("Feedback submitted anonymously.")}
                            >
                              Send
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {pastSessions.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      No past sessions to show yet.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="pre">
            <div className="grid gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Mood check-in</CardTitle>
                  <CardDescription>
                    Helps your counselor prepare and tailor the session.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-3">
                  <div className="grid sm:grid-cols-5 gap-2">
                    {[
                      { key: "very-low", label: "Very low" },
                      { key: "low", label: "Low" },
                      { key: "neutral", label: "Neutral" },
                      { key: "high", label: "High" },
                      { key: "very-high", label: "Very high" },
                    ].map((m) => (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => setMood(m.key as typeof mood)}
                        className={[
                          "px-3 py-2 rounded-md border text-sm",
                          mood === m.key
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-secondary hover:bg-accent",
                        ].join(" ")}
                        aria-pressed={mood === m.key}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <div>
                    <p className="text-sm font-medium mb-2">What would you like to focus on?</p>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {[
                        "Academic stress",
                        "Sleep",
                        "Relationships",
                        "Anxiety",
                        "Mood",
                        "Substance use",
                        "Self-esteem",
                        "Other",
                      ].map((item) => (
                        <label key={item} className="flex items-center gap-2 text-sm">
                          <Checkbox
                            checked={concerns.includes(item)}
                            onCheckedChange={() =>
                              setConcerns((prev) =>
                                prev.includes(item)
                                  ? prev.filter((i) => i !== item)
                                  : [...prev, item]
                              )
                            }
                            aria-label={item}
                          />
                          <span className="min-w-0 truncate">{item}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="focus-notes" className="text-sm font-medium">
                      Notes for your counselor
                    </label>
                    <Textarea
                      id="focus-notes"
                      placeholder="Optional: any context you'd like to share ahead of time."
                      value={focusNotes}
                      onChange={(e) => setFocusNotes(e.target.value)}
                      className="mt-1"
                    />
                    <label className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                      <Checkbox
                        checked={shareWithCounselor}
                        onCheckedChange={(v) => setShareWithCounselor(!!v)}
                        aria-label="Share with counselor"
                      />
                      Share check-in with counselor before session
                    </label>
                  </div>
                </CardContent>
                <CardFooter className="flex items-center justify-end gap-2">
                  <Button variant="ghost" onClick={() => {
                    setConcerns([]);
                    setFocusNotes("");
                    setMood("neutral");
                    setShareWithCounselor(true);
                  }}>Reset</Button>
                  <Button onClick={handlePreSessionSubmit}>
                    <Webhook className="h-4 w-4 mr-2" aria-hidden />
                    Save Check-in
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="payments">
            <div className="grid gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Payment & Insurance</CardTitle>
                  <CardDescription>
                    Choose your payment method and notification preferences.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                  <div className="grid sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-medium text-muted-foreground">
                        Method
                      </label>
                      <Select
                        value={payMethod}
                        onValueChange={(v) =>
                          setPayMethod(v as "insurance" | "self-pay")
                        }
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select method" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="self-pay">Self-pay</SelectItem>
                          <SelectItem value="insurance">Insurance</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="sm:col-span-2">
                      {payMethod === "insurance" ? (
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs font-medium text-muted-foreground">
                              Provider
                            </label>
                            <Select
                              value={provider}
                              onValueChange={(v) => setProvider(v)}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Select provider" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="BlueCross">
                                  Blue Cross
                                </SelectItem>
                                <SelectItem value="Aetna">Aetna</SelectItem>
                                <SelectItem value="Cigna">Cigna</SelectItem>
                                <SelectItem value="United">
                                  United Healthcare
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <label
                              htmlFor="member-id"
                              className="text-xs font-medium text-muted-foreground"
                            >
                              Member ID
                            </label>
                            <Input
                              id="member-id"
                              placeholder="ABC123456"
                              value={memberId}
                              onChange={(e) => setMemberId(e.target.value)}
                              className="mt-1"
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="grid gap-2">
                          <label className="text-xs font-medium text-muted-foreground">
                            Sliding scale (per session)
                          </label>
                          <div className="flex items-center gap-3">
                            <input
                              type="range"
                              min={20}
                              max={120}
                              step={5}
                              value={slidingScale}
                              onChange={(e) =>
                                setSlidingScale(Number(e.target.value))
                              }
                              className="w-full"
                              aria-label="Sliding scale"
                            />
                            <div className="text-sm font-medium tabular-nums">
                              ${slidingScale}
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            We offer sliding scale options to support accessibility.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="rounded-md border p-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">Waitlist & last-minute openings</p>
                      <p className="text-xs text-muted-foreground">
                        Get notified when earlier times become available.
                      </p>
                    </div>
                    <Switch
                      checked={lastMinuteNotifications}
                      onCheckedChange={(v) => setLastMinuteNotifications(!!v)}
                      aria-label="Enable last-minute notifications"
                    />
                  </div>
                </CardContent>
                <CardFooter className="flex items-center justify-end gap-2">
                  <Button variant="ghost" onClick={() => {
                    setPayMethod("self-pay");
                    setProvider(undefined);
                    setMemberId("");
                    setSlidingScale(60);
                    setLastMinuteNotifications(true);
                  }}>Reset</Button>
                  <Button onClick={handlePaymentsSave}>
                    <Nfc className="h-4 w-4 mr-2" aria-hidden />
                    Save Preferences
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <footer className="mt-6">
        <div className="rounded-md bg-secondary p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-medium">Privacy first</p>
              <p className="text-xs text-muted-foreground">
                Manasmitra uses secure, HIPAA-compliant technology. Your data is encrypted and your reviews are anonymous.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                onClick={() =>
                  toast.message("Privacy & security", {
                    description:
                      "Your information is protected using industry best practices.",
                  })
                }
              >
                <CalendarFold className="h-4 w-4 mr-2" aria-hidden />
                Learn more
              </Button>
            </div>
          </div>
        </div>
      </footer>
    </section>
  );
}