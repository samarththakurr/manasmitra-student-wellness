"use client";

import { useState, useMemo, useCallback } from "react";
import MainDashboard from "@/components/MainDashboard";
import OnboardingFlow from "@/components/OnboardingFlow";
import ResourceLibrary from "@/components/ResourceLibrary";
import PeerSupportCommunity from "@/components/PeerSupportCommunity";
import CounselingBooking from "@/components/CounselingBooking";
import InstitutionalDashboard from "@/components/InstitutionalDashboard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LayoutDashboard, LibraryBig, MessagesSquare, CalendarFold, Building2, SmilePlus } from "lucide-react";

type AppTab = "dashboard" | "resources" | "community" | "counseling" | "institution";

export default function HomePageClient() {
  const [onboarded, setOnboarded] = useState(true);
  const [activeTab, setActiveTab] = useState<AppTab>("dashboard");
  const [userName, setUserName] = useState("Student");
  const [preferences, setPreferences] = useState<
    Array<
      "Stress Management" |
      "Anxiety Coping" |
      "Depression Support" |
      "Academic Pressure" |
      "Relationship Issues" |
      "Self-Care Techniques">>(

    ["Stress Management", "Self-Care Techniques"]);
  const [riskLevel, setRiskLevel] = useState<"low" | "moderate" | "high">("moderate");

  const navItems = useMemo(
    () => [
    { id: "dashboard" as const, label: "Dashboard", icon: LayoutDashboard },
    { id: "resources" as const, label: "Resources", icon: LibraryBig },
    { id: "community" as const, label: "Community", icon: MessagesSquare },
    { id: "counseling" as const, label: "Counseling", icon: CalendarFold },
    { id: "institution" as const, label: "Institution", icon: Building2 }],

    []
  );

  const handleOnboardingComplete = useCallback((data: any) => {
    if (data?.name) setUserName(data.name);
    const goalToCategory: Record<string, (typeof preferences)[number]> = {
      "Stress management": "Stress Management",
      "Sleep": "Self-Care Techniques",
      "Study focus": "Academic Pressure",
      "Social connection": "Relationship Issues",
      "Mood tracking": "Depression Support",
      "Mindfulness": "Self-Care Techniques" as any
    };
    const mapped = Array.isArray(data?.goals) && data.goals.length > 0 ?
    Array.from(new Set(data.goals.map((g: string) => goalToCategory[g]).filter(Boolean))) :
    preferences;
    if (mapped.length) setPreferences(mapped as typeof preferences);
    if (data?.riskLevel) setRiskLevel(data.riskLevel);
    setOnboarded(true);
  }, [preferences]);

  const openCounseling = useCallback(() => setActiveTab("counseling"), []);

  if (!onboarded) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-6">
        <Card className="p-0 border-none shadow-none bg-transparent">
          <OnboardingFlow onComplete={handleOnboardingComplete} />
        </Card>
      </div>);

  }

  return (
    <div className="min-h-dvh w-full relative">
      {/* Animated background visuals */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-24 -left-16 h-72 w-72 rounded-full opacity-40 blur-2xl animate-pulse bg-[radial-gradient(circle_at_center,var(--color-chart-2),transparent_60%)]" />
        <div className="absolute top-1/3 -right-24 h-80 w-80 rounded-full opacity-30 blur-3xl animate-pulse bg-[radial-gradient(circle_at_center,var(--color-chart-4),transparent_60%)]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-20 border-b bg-background/70 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground grid place-items-center shadow">
                <SmilePlus className="h-5 w-5 !bg-cover !bg-center !bg-transparent" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold leading-tight truncate">Manasmitra</p>
                <p className="text-xs text-muted-foreground truncate">A gentle companion for your mental wellness</p>
              </div>
            </div>

            {/* Desktop nav as tabs (proper TabsList/Trigger nesting) */}
            <nav className="hidden md:block">
              <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as AppTab)}>
                <TabsList className="bg-muted/60">
                  {navItems.map(({ id, label, icon: Icon }) =>
                  <TabsTrigger key={id} value={id} className="gap-2">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {label}
                    </TabsTrigger>
                  )}
                </TabsList>
              </Tabs>
            </nav>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-sm text-muted-foreground truncate !w-[82px] !h-3/4 !max-w-[82px]">
                {`Welcome, ${userName}`}
              </span>
              <a
                href="/login"
                className="rounded-md border border-input bg-white px-3 py-2 text-sm text-foreground hover:bg-primary/5 !w-[83px] !h-full">

                Sign in
              </a>
              <a
                href="/onboarding"
                className="hidden sm:inline rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground">

                Start Onboarding
              </a>
              <a
                href="/gamified"
                className="hidden sm:inline rounded-md px-3 py-2 text-sm text-muted-foreground hover:text-foreground !whitespace-pre-line">Mind Space

              </a>
              <Button
                className="bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-95"
                onClick={openCounseling}>

                Book Session
              </Button>
            </div>
          </div>

          {/* Mobile nav: keep all Triggers inside a TabsList to avoid RovingFocusGroup error */}
          <div className="md:hidden mt-3">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as AppTab)}>
              <TabsList className="grid grid-cols-3 gap-2 bg-muted/60">
                {navItems.slice(0, 3).map(({ id, label, icon: Icon }) =>
                <TabsTrigger key={id} value={id} className="gap-2">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {label}
                  </TabsTrigger>
                )}
              </TabsList>
              <div className="mt-2">
                <TabsList className="grid grid-cols-2 gap-2 bg-muted/60">
                  {navItems.slice(3).map(({ id, label, icon: Icon }) =>
                  <TabsTrigger key={id} value={id} className="gap-2">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {label}
                    </TabsTrigger>
                  )}
                </TabsList>
              </div>
            </Tabs>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 !text-emerald-200">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as AppTab)}>
          <TabsContent value="dashboard" className="m-0">
            <MainDashboard
              className="w-full"
              userName={userName}
              wellnessScore={76}
              riskLevel={riskLevel}
              onConnectCounselor={openCounseling}
              onNavigate={(dest) => setActiveTab(dest as AppTab)} />

          </TabsContent>

          <TabsContent value="resources" className="m-0">
            <ResourceLibrary
              userName={userName}
              preferences={preferences}
              riskLevel={riskLevel === "moderate" ? "medium" : riskLevel}
              aiInsights="Based on your recent activity, we suggest short, restorative practices to support focus and balance." />
          </TabsContent>

          <TabsContent value="community" className="m-0">
            <PeerSupportCommunity />
          </TabsContent>

          <TabsContent value="counseling" className="m-0">
            <CounselingBooking />
          </TabsContent>

          <TabsContent value="institution" className="m-0">
            <InstitutionalDashboard />
          </TabsContent>
        </Tabs>
      </main>

      <footer className="mt-8 text-center">
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <p className="text-sm text-muted-foreground">
            We're here to support you on your journey to better mental health.
          </p>
          <div className="flex items-center gap-4 text-sm">
            <a href="/privacy" className="text-muted-foreground hover:text-foreground underline underline-offset-4">Privacy</a>
            <a href="/terms" className="text-muted-foreground hover:text-foreground underline underline-offset-4">Terms</a>
            <a href="/contact" className="text-muted-foreground hover:text-foreground underline underline-offset-4">Contact</a>
          </div>
        </div>
      </footer>
    </div>);

}