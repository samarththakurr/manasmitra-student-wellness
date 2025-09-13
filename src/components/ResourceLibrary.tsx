"use client"

import * as React from "react"
import { useEffect, useMemo, useState } from "react"
import {
  BrainCog,
  BookMarked,
  BookOpenCheck,
  BookText,
  GraduationCap,
  ListFilter,
  Heart,
  LibraryBig,
  Clock,
  ScreenShare,
  TextSearch,
  Brain,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Separator } from "@/components/ui/separator"

type RiskLevel = "low" | "medium" | "high"
type Difficulty = "Beginner" | "Intermediate" | "Advanced"
type Category =
  | "Stress Management"
  | "Anxiety Coping"
  | "Depression Support"
  | "Academic Pressure"
  | "Relationship Issues"
  | "Self-Care Techniques"

type ResourceType = "article" | "video" | "meditation" | "worksheet"

interface Resource {
  id: string
  type: ResourceType
  title: string
  category: Category
  difficulty: Difficulty
  durationMins: number
  image: string
  description: string
  url?: string
}

interface ResourceLibraryProps {
  className?: string
  userName?: string
  riskLevel?: RiskLevel
  preferences?: Category[]
  aiInsights?: string
  initialBookmarks?: string[]
}

const CATEGORIES: Category[] = [
  "Stress Management",
  "Anxiety Coping",
  "Depression Support",
  "Academic Pressure",
  "Relationship Issues",
  "Self-Care Techniques",
]

const DIFFICULTIES: Difficulty[] = ["Beginner", "Intermediate", "Advanced"]

const DEMO_RESOURCES: Resource[] = [
  {
    id: "res-1",
    type: "article",
    title: "Breathing Patterns to Reset Your Stress Response",
    category: "Stress Management",
    difficulty: "Beginner",
    durationMins: 6,
    image:
      "https://images.unsplash.com/photo-1511295742362-92c96b1f0e23?q=80&w=1200&auto=format&fit=crop",
    description:
      "A gentle introduction to diaphragmatic breathing with simple steps to calm your body within minutes.",
  },
  {
    id: "res-2",
    type: "video",
    title: "Grounding Techniques for Anxiety (5-4-3-2-1)",
    category: "Anxiety Coping",
    difficulty: "Beginner",
    durationMins: 5,
    image:
      "https://images.unsplash.com/photo-1469122312224-c5846569feb1?q=80&w=1200&auto=format&fit=crop",
    description:
      "Follow along with this short video to anchor your senses and reduce anxious spirals quickly.",
  },
  {
    id: "res-3",
    type: "meditation",
    title: "Guided Body Scan for Restful Sleep",
    category: "Self-Care Techniques",
    difficulty: "Intermediate",
    durationMins: 10,
    image:
      "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1200&auto=format&fit=crop",
    description:
      "Release tension with a soothing body scan designed to quiet the mind and ease into sleep.",
  },
  {
    id: "res-4",
    type: "worksheet",
    title: "CBT Thought Record: Reframing Negative Thoughts",
    category: "Depression Support",
    difficulty: "Intermediate",
    durationMins: 12,
    image:
      "https://images.unsplash.com/photo-1491841573634-28140fc7ced7?q=80&w=1200&auto=format&fit=crop",
    description:
      "A printable worksheet to capture automatic thoughts and practice healthier interpretations.",
  },
  {
    id: "res-5",
    type: "article",
    title: "Study Rhythms: Pomodoro and Self-Compassion",
    category: "Academic Pressure",
    difficulty: "Beginner",
    durationMins: 7,
    image:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=1200&auto=format&fit=crop",
    description:
      "Blend productivity with kindness—learn a rhythm that protects focus without burning out.",
  },
  {
    id: "res-6",
    type: "video",
    title: "Communicating Needs Without Guilt",
    category: "Relationship Issues",
    difficulty: "Intermediate",
    durationMins: 8,
    image:
      "https://images.unsplash.com/photo-1529336953121-ad5a0d43d0d3?q=80&w=1200&auto=format&fit=crop",
    description:
      "An assertive communication primer with real-life examples to practice respectful boundaries.",
  },
  {
    id: "res-7",
    type: "article",
    title: "Behavioral Activation: Small Steps, Real Momentum",
    category: "Depression Support",
    difficulty: "Beginner",
    durationMins: 9,
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop",
    description:
      "Rediscover motivation by scheduling meaningful, bite-sized actions that lift mood gradually.",
  },
  {
    id: "res-8",
    type: "meditation",
    title: "Calm Focus: 3-Minute Mini Reset",
    category: "Stress Management",
    difficulty: "Beginner",
    durationMins: 3,
    image:
      "https://images.unsplash.com/photo-1482192596544-9eb780fc7f66?q=80&w=1200&auto=format&fit=crop",
    description:
      "A micro-meditation to reset your nervous system between classes or tasks.",
  },
  {
    id: "res-9",
    type: "worksheet",
    title: "Values Clarification for Academic Choices",
    category: "Academic Pressure",
    difficulty: "Advanced",
    durationMins: 15,
    image:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=1200&auto=format&fit=crop",
    description:
      "Map your core values to course loads and extracurriculars to reduce internal conflict.",
  },
]

const STORAGE_KEYS = {
  bookmarks: "manasmitra:bookmarks",
  progress: "manasmitra:progress",
  history: "manasmitra:history",
  streak: "manasmitra:streak",
  lastActive: "manasmitra:lastActive",
}

export default function ResourceLibrary({
  className,
  userName = "there",
  riskLevel = "low",
  preferences = ["Stress Management", "Self-Care Techniques"],
  aiInsights = "You're most engaged with short practices. We suggest quick resets and beginner guides.",
  initialBookmarks,
}: ResourceLibraryProps) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<Category | undefined>(undefined)
  const [difficulty, setDifficulty] = useState<Difficulty | undefined>(undefined)
  const [tab, setTab] = useState<"all" | "recommended" | "bookmarked">("all")
  const [bookmarks, setBookmarks] = useState<string[]>(initialBookmarks ?? [])
  const [progressMap, setProgressMap] = useState<Record<string, number>>({})
  const [history, setHistory] = useState<string[]>([])
  const [streak, setStreak] = useState<number>(1)

  // Load persisted state after hydration
  useEffect(() => {
    try {
      const b = JSON.parse(localStorage.getItem(STORAGE_KEYS.bookmarks) || "[]")
      const p = JSON.parse(localStorage.getItem(STORAGE_KEYS.progress) || "{}")
      const h = JSON.parse(localStorage.getItem(STORAGE_KEYS.history) || "[]")
      const s = Number(localStorage.getItem(STORAGE_KEYS.streak) || "1")
      const last = localStorage.getItem(STORAGE_KEYS.lastActive)
      setBookmarks((prev) => (prev.length ? prev : Array.isArray(b) ? b : []))
      setProgressMap(typeof p === "object" && p ? p : {})
      setHistory(Array.isArray(h) ? h : [])
      // simple daily streak (local, non-critical)
      const today = new Date().toDateString()
      if (last && last !== today) {
        setStreak((curr) => (curr || s) + 1)
      } else {
        setStreak(s || 1)
      }
      localStorage.setItem(STORAGE_KEYS.lastActive, today)
    } catch {
      // noop
    }
  }, [])

  // Persist on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarks))
    } catch {}
  }, [bookmarks])
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progressMap))
    } catch {}
  }, [progressMap])
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history))
    } catch {}
  }, [history])
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.streak, String(streak))
    } catch {}
  }, [streak])

  // Sort preference based on risk/adaptive logic
  const adaptiveSorted = useMemo(() => {
    const base = [...DEMO_RESOURCES]
    const riskWeight = (r: RiskLevel, item: Resource) => {
      // prioritize shorter, lower difficulty for higher risk
      const timeScore = Math.max(0, 15 - item.durationMins)
      const diffScore =
        item.difficulty === "Beginner" ? 3 : item.difficulty === "Intermediate" ? 2 : 1
      const prefBoost = preferences.includes(item.category) ? 5 : 0
      if (r === "high") return timeScore + diffScore * 2 + prefBoost
      if (r === "medium") return timeScore / 2 + diffScore + prefBoost
      return prefBoost + (item.difficulty === "Advanced" ? 1 : 2)
    }
    return base.sort((a, b) => riskWeight(riskLevel, b) - riskWeight(riskLevel, a))
  }, [riskLevel, preferences])

  const recommended = useMemo(() => {
    // top picks with matching preferences or short duration
    return adaptiveSorted.filter(
      (r) => preferences.includes(r.category) || r.durationMins <= 6
    )
  }, [adaptiveSorted, preferences])

  const filtered = useMemo(() => {
    let list =
      tab === "recommended"
        ? recommended
        : tab === "bookmarked"
        ? adaptiveSorted.filter((r) => bookmarks.includes(r.id))
        : adaptiveSorted

    if (category) list = list.filter((r) => r.category === category)
    if (difficulty) list = list.filter((r) => r.difficulty === difficulty)
    if (query.trim()) {
      const q = query.toLowerCase()
      list = list.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q)
      )
    }
    return list
  }, [adaptiveSorted, recommended, tab, category, difficulty, query, bookmarks])

  function toggleBookmark(id: string) {
    setBookmarks((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      toast.success(prev.includes(id) ? "Removed bookmark" : "Saved to bookmarks")
      return next
    })
  }

  function markComplete(id: string) {
    setProgressMap((prev) => ({ ...prev, [id]: 100 }))
    if (!history.includes(id)) setHistory((prev) => [id, ...prev].slice(0, 50))
    toast.success("Marked as completed")
  }

  function incrementProgress(id: string, step = 25) {
    setProgressMap((prev) => {
      const curr = prev[id] ?? 0
      const next = Math.min(100, curr + step)
      if (next === 100 && !history.includes(id)) {
        setHistory((h) => [id, ...h].slice(0, 50))
      }
      return { ...prev, [id]: next }
    })
  }

  function handleShare(resource: Resource) {
    try {
      const link = `https://manasmitra.app/resources/${resource.id}`
      navigator.clipboard?.writeText(link)
      toast.success("Link copied to clipboard")
    } catch {
      toast.message("Share", { description: "Copy this link from your browser address bar." })
    }
  }

  const completedCount = Object.values(progressMap).filter((v) => v === 100).length
  const totalCount = DEMO_RESOURCES.length

  return (
    <div className={cn("w-full max-w-full", className)}>
      <Card className="bg-card border border-border shadow-sm">
        <CardHeader className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-muted-foreground text-xs sm:text-sm">
                <LibraryBig className="h-4 w-4" aria-hidden="true" />
                <span className="truncate">Psychoeducational Resource Center</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <h2 className="font-heading text-xl sm:text-2xl md:text-3xl tracking-tight">
                  Hi {userName}, explore supportive learning
                </h2>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span aria-label={`AI insights: ${aiInsights}`}>
                        <BrainCog className="h-5 w-5 text-primary" />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="max-w-xs break-words">
                      {aiInsights}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <p className="text-muted-foreground text-sm">
                Warm, guided resources tailored to your needs. Learn at your own pace.
              </p>
            </div>
            <div className="hidden sm:flex flex-col items-end gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                  <Heart className="mr-1 h-3.5 w-3.5 text-primary" />
                  Streak: {streak}d
                </Badge>
                <Badge variant="outline" className="border-border">
                  <GraduationCap className="mr-1 h-3.5 w-3.5" />
                  {completedCount}/{totalCount} completed
                </Badge>
              </div>
              <div className="w-40">
                <Progress value={(completedCount / totalCount) * 100} aria-label="Overall progress" />
              </div>
            </div>
          </div>
          <Separator />
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 min-w-0">
              <TextSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search topics, techniques, or descriptions"
                aria-label="Search resources"
                className="pl-9 bg-muted/60"
              />
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2">
                <Select
                  value={category}
                  onValueChange={(v) => setCategory(v as Category)}
                >
                  <SelectTrigger className="w-[180px] bg-muted/60" aria-label="Filter by category">
                    <SelectValue placeholder="All categories" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={difficulty}
                  onValueChange={(v) => setDifficulty(v as Difficulty)}
                >
                  <SelectTrigger className="w-[160px] bg-muted/60" aria-label="Filter by difficulty">
                    <SelectValue placeholder="All levels" />
                  </SelectTrigger>
                  <SelectContent>
                    {DIFFICULTIES.map((d) => (
                      <SelectItem key={d} value={d}>
                        {d}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <ListFilter className="h-4 w-4" />
                    Filters
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Quick filters</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setCategory(undefined)}>
                    Clear category
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setDifficulty(undefined)}>
                    Clear difficulty
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setQuery("")}>Clear search</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => {
                      setCategory(preferences[0])
                      toast.message("Personalized filter applied", {
                        description: `Focusing on ${preferences[0]}`,
                      })
                    }}
                  >
                    Focus on preferences
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="flex flex-col md:flex-row gap-3 md:items-center">
            <div className="flex items-center gap-2">
              <Badge className="bg-accent text-accent-foreground">
                <Brain className="h-3.5 w-3.5 mr-1" />
                Risk: {riskLevel}
              </Badge>
              <Badge variant="outline" className="border-border">
                <BookOpenCheck className="h-3.5 w-3.5 mr-1" />
                Adaptive learning
              </Badge>
            </div>
            <Tabs
              value={tab}
              onValueChange={(v) => setTab(v as typeof tab)}
              className="w-full"
            >
              <TabsList className="bg-muted/50">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="recommended">Recommended</TabsTrigger>
                <TabsTrigger value="bookmarked">Bookmarked</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((r) => (
              <ResourceCard
                key={r.id}
                resource={r}
                isBookmarked={bookmarks.includes(r.id)}
                progress={progressMap[r.id] ?? 0}
                onBookmark={() => toggleBookmark(r.id)}
                onShare={() => handleShare(r)}
                onStart={() => incrementProgress(r.id, r.type === "meditation" ? 50 : 25)}
                onComplete={() => markComplete(r.id)}
              />
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full text-center text-muted-foreground py-8">
                No resources found. Try adjusting filters.
              </div>
            )}
          </div>
        </CardContent>

        <CardFooter className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <BookText className="h-4 w-4" />
            <span className="min-w-0 break-words">
              Personalized picks are based on your recent activity and preferences. You can adjust
              them anytime.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              className="bg-secondary text-secondary-foreground"
              onClick={() =>
                toast.message("Learning streak", {
                  description: `Great job! You’re on a ${streak}-day streak. Keep it going!`,
                })
              }
            >
              <Heart className="h-4 w-4 mr-2 text-primary" />
              View streak
            </Button>
            <Button
              variant="default"
              className="bg-primary text-primary-foreground"
              onClick={() =>
                toast.success("Progress synced", {
                  description: "Your learning progress and bookmarks are up to date.",
                })
              }
            >
              <LibraryBig className="h-4 w-4 mr-2" />
              Sync progress
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}

function ResourceCard({
  resource,
  isBookmarked,
  progress,
  onBookmark,
  onShare,
  onStart,
  onComplete,
}: {
  resource: Resource
  isBookmarked: boolean
  progress: number
  onBookmark: () => void
  onShare: () => void
  onStart: () => void
  onComplete: () => void
}) {
  const iconByType: Record<ResourceType, React.ReactNode> = {
    article: <BookText className="h-4 w-4" />,
    video: <ScreenShare className="h-4 w-4" />,
    meditation: <Heart className="h-4 w-4 text-primary" />,
    worksheet: <BookOpenCheck className="h-4 w-4" />,
  }

  return (
    <Card className="bg-card border border-border hover:shadow-md transition-shadow">
      <CardHeader className="p-0">
        <div className="relative overflow-hidden rounded-t-lg">
          <img
            src={resource.image}
            alt={resource.title}
            className="w-full h-40 object-cover max-w-full"
            loading="lazy"
          />
          <div className="absolute inset-x-0 bottom-0 p-3 flex items-center justify-between bg-gradient-to-t from-background/80 to-transparent">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-secondary text-secondary-foreground">
                {iconByType[resource.type]}
                <span className="ml-1 capitalize">{resource.type}</span>
              </Badge>
              <Badge variant="outline" className="border-border">
                {resource.category}
              </Badge>
            </div>
            <button
              aria-label={isBookmarked ? "Remove bookmark" : "Add bookmark"}
              onClick={onBookmark}
              className={cn(
                "inline-flex items-center justify-center rounded-md border p-1.5 transition-colors",
                isBookmarked
                  ? "bg-accent text-accent-foreground border-border"
                  : "bg-card/80 text-foreground border-border hover:bg-muted"
              )}
            >
              <BookMarked className="h-4 w-4" />
            </button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="text-base sm:text-lg leading-snug break-words">
              {resource.title}
            </CardTitle>
            <CardDescription className="mt-1 text-sm line-clamp-3">
              {resource.description}
            </CardDescription>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {resource.durationMins} min
          </span>
          <span aria-hidden="true">•</span>
          <span>{resource.difficulty}</span>
        </div>

        <div className="mt-3 space-y-2">
          <Progress value={progress} aria-label="Progress" />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{progress === 100 ? "Completed" : `${progress}% complete`}</span>
            <span className="inline-flex items-center gap-1">
              <BrainCog className="h-3.5 w-3.5" />
              Skill growth
            </span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Button
            variant="default"
            className="bg-primary text-primary-foreground"
            onClick={onStart}
            aria-label={progress > 0 && progress < 100 ? "Continue" : "Start"}
          >
            {progress > 0 && progress < 100 ? "Continue" : "Start"}
          </Button>

          {resource.type === "worksheet" ? (
            <Button
              variant="outline"
              onClick={() =>
                toast.message("Download started", {
                  description: "Your worksheet is being prepared.",
                })
              }
            >
              <BookOpenCheck className="h-4 w-4 mr-2" />
              Download
            </Button>
          ) : resource.type === "meditation" ? (
            <Button
              variant="outline"
              onClick={() =>
                toast.message("Meditation player", {
                  description: "Playing guided track...",
                })
              }
            >
              <Heart className="h-4 w-4 mr-2 text-primary" />
              Play
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() =>
                toast.message("Open resource", {
                  description: "Launching in a focused reading view.",
                })
              }
            >
              <ScreenShare className="h-4 w-4 mr-2" />
              Open
            </Button>
          )}

          <Button variant="ghost" className="ml-auto" onClick={onShare} aria-label="Share">
            Share
          </Button>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="outline" className="border-border">
            <GraduationCap className="h-3.5 w-3.5 mr-1" />
            Earn badge
          </Badge>
          <span>Complete to unlock a badge and boost your streak.</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            className="bg-secondary text-secondary-foreground"
            onClick={onComplete}
          >
            <BookOpenCheck className="h-4 w-4 mr-2" />
            Mark complete
          </Button>
        </div>
      </CardFooter>
    </Card>
  )
}