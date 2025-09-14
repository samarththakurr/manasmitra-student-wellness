"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Brain, Heart, Users, BookOpen, Headphones, Sparkles, Check, ArrowRight, Menu, X, Bot, Activity, Calendar, ChevronRight } from "lucide-react";
import { PersonalizedOnboarding } from "@/components/PersonalizedOnboarding";
// import { TherapistDirectory } from "@/components/therapist-directory";
import { ResourceLibrary } from "@/components/resource-library";
import { PeerGroups } from "@/components/peer-groups";
import { StudentDashboard } from "@/components/student-dashboard";
import { MobileNav } from "@/components/mobile-nav";

type AppTab = "dashboard" | "chat" | "resources" | "community" | "counseling" | "progress";

interface HomeAppProps {
  onOnboardingComplete?: () => void;
  openCounseling?: () => void;
}

export const HomeApp = ({ onOnboardingComplete, openCounseling }: HomeAppProps = {}) => {
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showTherapists, setShowTherapists] = useState(false);

  const handleOnboardingComplete = useCallback(async () => {
    setIsOnboarding(false);
    onOnboardingComplete?.();
  }, [onOnboardingComplete]);

  const handleCounselingClick = useCallback(() => {
    setActiveTab("counseling");
    setShowTherapists(true);
    openCounseling?.();
  }, [openCounseling]);

  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      {/* Onboarding Overlay */}
      {isOnboarding && (
        <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm">
          <PersonalizedOnboarding onComplete={handleOnboardingComplete} />
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="rounded-lg bg-gradient-to-br from-primary to-blue-600 p-2">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <span className="font-heading text-xl font-bold text-foreground">Manasmitra</span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden items-center space-x-1 md:flex">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveTab("dashboard")}
                className={cn(
                  "font-medium transition-colors",
                  activeTab === "dashboard" ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Dashboard
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveTab("chat")}
                className={cn(
                  "font-medium transition-colors",
                  activeTab === "chat" ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Bot className="mr-2 h-4 w-4" />
                AI Companion
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveTab("resources")}
                className={cn(
                  "font-medium transition-colors",
                  activeTab === "resources" ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <BookOpen className="mr-2 h-4 w-4" />
                Resources
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveTab("community")}
                className={cn(
                  "font-medium transition-colors",
                  activeTab === "community" ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Users className="mr-2 h-4 w-4" />
                Community
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveTab("counseling")}
                className={cn(
                  "font-medium transition-colors",
                  activeTab === "counseling" ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Headphones className="mr-2 h-4 w-4" />
                Counseling
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveTab("progress")}
                className={cn(
                  "font-medium transition-colors",
                  activeTab === "progress" ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Activity className="mr-2 h-4 w-4" />
                Progress
              </Button>
            </nav>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <MobileNav
          isOpen={isMobileMenuOpen}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onClose={() => setIsMobileMenuOpen(false)}
        />
      </header>

      {/* Main Content */}
      <main className="container mx-auto flex-1 space-y-6 p-4 sm:p-6 lg:p-8">
        {/* Welcome Section */}
        {!isOnboarding && (
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-blue-50 to-purple-50 p-6 md:p-8">
            <div className="relative z-10">
              <h1 className="mb-2 font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                Welcome back, Student! 👋
              </h1>
              <p className="mb-4 text-lg text-muted-foreground">
                How are you feeling today? Let's continue your mental wellness journey together.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={() => setActiveTab("chat")}
                  className="bg-gradient-to-r from-primary to-blue-600 text-white shadow-lg transition-all hover:shadow-xl"
                >
                  <Bot className="mr-2 h-4 w-4" />
                  Chat with AI
                </Button>
                <Button
                  onClick={handleCounselingClick}
                  variant="outline"
                  className="border-primary/30 text-primary hover:bg-primary/10"
                >
                  <Headphones className="mr-2 h-4 w-4" />
                  Book Therapy
                </Button>
                <Button
                  onClick={() => setActiveTab("resources")}
                  variant="ghost"
                  className="text-muted-foreground hover:text-foreground"
                >
                  <BookOpen className="mr-2 h-4 w-4" />
                  Resources
                </Button>
              </div>
            </div>
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-bl from-primary/20 to-transparent md:-right-4 md:-top-4" />
          </div>
        )}

        {/* Tabs Content */}
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as AppTab)}>
          <TabsContent value="dashboard" className="mt-0 space-y-6">
            <StudentDashboard />
          </TabsContent>

          <TabsContent value="chat" className="mt-0 space-y-6">
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <Card className="h-[500px] border-dashed border-border/50 p-6">
                  <div className="flex h-full flex-col items-center justify-center space-y-4 text-center">
                    <Bot className="h-12 w-12 text-primary/60" />
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">AI Mental Health Companion</h3>
                      <p className="text-muted-foreground">Chat interface coming soon...</p>
                    </div>
                  </div>
                </Card>
              </div>
              <div className="space-y-4">
                <Card className="p-4">
                  <div className="flex items-center space-x-3">
                    <div className="rounded-lg bg-green-100 p-2">
                      <Check className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Available 24/7</p>
                      <p className="text-sm text-muted-foreground">Always here to listen</p>
                    </div>
                  </div>
                </Card>
                <Card className="p-4">
                  <div className="flex items-center space-x-3">
                    <div className="rounded-lg bg-blue-100 p-2">
                      <Heart className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Empathetic AI</p>
                      <p className="text-sm text-muted-foreground">Trained for mental health</p>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="resources" className="mt-0 space-y-6">
            <ResourceLibrary />
          </TabsContent>

          <TabsContent value="community" className="mt-0 space-y-6">
            <PeerGroups />
          </TabsContent>

          <TabsContent value="progress" className="mt-0 space-y-6">
          <Card className="p-6">Progress Tracking Coming Soon...</Card>
          </TabsContent>

          <TabsContent value="counseling" className="mt-0 space-y-6">
            {showTherapists ? (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowTherapists(false)}
                  className="mb-4"
                >
                  <ArrowRight className="mr-2 h-4 w-4 rotate-180" />
                  Back to Options
                </Button>
                <TherapistDirectory />
              </>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card className="p-6 hover:shadow-lg transition-shadow">
                  <div className="mb-4 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 p-3">
                    <Headphones className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="mb-2 font-heading text-lg font-semibold">Book a Session</h3>
                  <p className="mb-4 text-muted-foreground">Connect with certified mental health professionals</p>
                  <Button onClick={() => setShowTherapists(true)} className="w-full">
                    Browse Therapists
                  </Button>
                </Card>

                <Card className="p-6 hover:shadow-lg transition-shadow">
                  <div className="mb-4 rounded-lg bg-gradient-to-br from-green-500 to-green-600 p-3">
                    <Calendar className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="mb-2 font-heading text-lg font-semibold">Schedule Consultation</h3>
                  <p className="mb-4 text-muted-foreground">Flexible scheduling that fits your study routine</p>
                  <Button variant="outline" className="w-full">View Calendar</Button>
                </Card>

                <Card className="p-6 hover:shadow-lg transition-shadow">
                  <div className="mb-4 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 p-3">
                    <Activity className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="mb-2 font-heading text-lg font-semibold">Anonymous Helpline</h3>
                  <p className="mb-4 text-muted-foreground">24/7 anonymous support whenever you need it</p>
                  <Button variant="outline" className="w-full">Call Now</Button>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Quick Actions */}
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Sparkles, title: "Daily Check-in", color: "blue", action: () => console.log("Check-in") },
            { icon: Heart, title: "Mood Tracker", color: "pink", action: () => console.log("Mood") },
            { icon: Users, title: "Support Groups", color: "purple", action: () => setActiveTab("community") },
            { icon: BookOpen, title: "Resources", color: "green", action: () => setActiveTab("resources") },
          ].map((action, index) => (
            <Button
              key={index}
              onClick={action.action}
              variant="outline"
              className="h-auto justify-start space-x-3 p-4 hover:border-primary/50 hover:bg-primary/5"
            >
              <div
                className={cn(
                  "rounded-lg p-2",
                  action.color === "blue" && "bg-blue-100 text-blue-600",
                  action.color === "pink" && "bg-pink-100 text-pink-600",
                  action.color === "purple" && "bg-purple-100 text-purple-600",
                  action.color === "green" && "bg-green-100 text-green-600"
                )}
              >
                <action.icon className="h-5 w-5" />
              </div>
              <span className="font-medium">{action.title}</span>
            </Button>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t bg-secondary/30">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col items-center justify-between space-y-4 md:flex-row md:space-y-0">
            <div className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-muted-foreground" />
              <span className="font-medium text-muted-foreground">Manasmitra - Your Mental Health Companion</span>
            </div>
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <button className="hover:text-foreground">Privacy Policy</button>
              <button className="hover:text-foreground">Terms of Service</button>
              <button className="hover:text-foreground">Contact Support</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};