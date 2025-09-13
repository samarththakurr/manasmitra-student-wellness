"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  MessageCirclePlus,
  MessageSquareHeart,
  MessageCircleX,
  MessageSquareReply,
  UsersRound,
  MessageCircle,
  MessageCircleHeart,
  Users,
  HandHelping,
  MessageSquareShare,
  MessagesSquare,
  LifeBuoy,
  ThumbsUp,
  Vote,
  ScanFace,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";

type LayoutMode = "compact" | "full";

interface PeerSupportCommunityProps {
  className?: string;
  layout?: LayoutMode;
  onCreatePost?: (payload: { category: string; content: string }) => void;
  onJoinChat?: () => void;
  onSendMessage?: (message: string) => void;
}

const CATEGORIES = [
  { id: "academic", name: "Academic Stress" },
  { id: "social", name: "Social Anxiety" },
  { id: "depression", name: "Depression Support" },
  { id: "wellness", name: "General Wellness" },
] as const;

const supportiveAdjectives = [
  "Calm",
  "Kind",
  "Brave",
  "Gentle",
  "Bright",
  "Hopeful",
  "Warm",
  "Steady",
  "Caring",
  "Peaceful",
];

const supportiveNouns = [
  "Willow",
  "River",
  "Horizon",
  "Sky",
  "Dawn",
  "Harbor",
  "Meadow",
  "Compass",
  "Cedar",
  "Aurora",
];

function randomSupportName(seed: number) {
  const adj = supportiveAdjectives[seed % supportiveAdjectives.length];
  const noun = supportiveNouns[seed % supportiveNouns.length];
  return `${adj}${noun}${(seed % 99) + 1}`;
}

function initialsFrom(name: string) {
  const parts = name.replace(/([a-z])([A-Z])/g, "$1 $2").split(/[\s_-]+/);
  const first = parts[0]?.[0] ?? "A";
  const second = parts[1]?.[0] ?? parts[0]?.[1] ?? "";
  return (first + second).toUpperCase();
}

type Thread = {
  id: string;
  category: typeof CATEGORIES[number]["id"];
  authorSeed: number;
  title: string;
  body: string;
  upvotes: number;
  replies: number;
  lastActive: string;
  helpful: number;
};

const sampleThreads: Thread[] = [
  {
    id: "t1",
    category: "academic",
    authorSeed: 3,
    title: "Anyone else feel paralyzed staring at assignments?",
    body:
      "I've been stuck on a report and the longer I wait the heavier it feels. What small steps help you get moving again?",
    upvotes: 24,
    replies: 12,
    lastActive: "2h ago",
    helpful: 10,
  },
  {
    id: "t2",
    category: "social",
    authorSeed: 7,
    title: "Introductions make my heart race",
    body:
      "Even saying my name in class gets me shaky. Grounding techniques or phrases that help?",
    upvotes: 18,
    replies: 9,
    lastActive: "1h ago",
    helpful: 7,
  },
  {
    id: "t3",
    category: "depression",
    authorSeed: 11,
    title: "Low energy week—what's one gentle win?",
    body:
      "Trying to celebrate the tiny things. Today I made my bed and had water. What about you?",
    upvotes: 31,
    replies: 20,
    lastActive: "20m ago",
    helpful: 16,
  },
  {
    id: "t4",
    category: "wellness",
    authorSeed: 2,
    title: "Share a soothing playlist or sound",
    body:
      "Nature sounds, lo-fi beats, or anything that helps you breathe easier. Let's build a calming list.",
    upvotes: 14,
    replies: 6,
    lastActive: "5h ago",
    helpful: 5,
  },
];

type ChatMessage = {
  id: string;
  seed: number;
  content: string;
  time: string;
  mine?: boolean;
  flagged?: boolean;
};

const initialChat: ChatMessage[] = [
  {
    id: "m1",
    seed: 5,
    content: "Welcome in—share what's on your mind. You're not alone here.",
    time: "10:18",
  },
  {
    id: "m2",
    seed: 8,
    content: "Having a tough morning, but taking it one breath at a time.",
    time: "10:19",
  },
];

export default function PeerSupportCommunity({
  className,
  layout = "full",
  onCreatePost,
  onJoinChat,
  onSendMessage,
}: PeerSupportCommunityProps) {
  const [activeCategory, setActiveCategory] = React.useState<(typeof CATEGORIES)[number]["id"]>("academic");
  const [composer, setComposer] = React.useState("");
  const [composerCategory, setComposerCategory] = React.useState<(typeof CATEGORIES)[number]["id"]>("academic");
  const [threads, setThreads] = React.useState<Thread[]>(sampleThreads);
  const [chat, setChat] = React.useState<ChatMessage[]>(initialChat);
  const [chatInput, setChatInput] = React.useState("");
  const [isFiltering, setIsFiltering] = React.useState(true);

  function handleCreatePost() {
    const content = composer.trim();
    if (!content) {
      toast.error("Please write something to share.");
      return;
    }
    const newThread: Thread = {
      id: `t${Date.now()}`,
      category: composerCategory,
      authorSeed: Math.floor(Math.random() * 1000),
      title: content.length > 68 ? content.slice(0, 68) + "…" : content,
      body: content,
      upvotes: 0,
      replies: 0,
      lastActive: "just now",
      helpful: 0,
    };
    setThreads((prev) => [newThread, ...prev]);
    setComposer("");
    if (onCreatePost) onCreatePost({ category: composerCategory, content });
    toast.success("Shared anonymously. Thank you for opening up.");
  }

  function handleJoinChat() {
    onJoinChat?.();
    toast("Joining peer support chat…", { description: "You can leave anytime. Be kind and stay safe." });
  }

  function handleSendChat() {
    const msg = chatInput.trim();
    if (!msg) return;
    // Simple client-side "crisis detection" demo
    const crisisKeywords = ["harm", "suicide", "kill myself", "end it", "overdose"];
    const flagged = crisisKeywords.some((k) => msg.toLowerCase().includes(k));
    const newMsg: ChatMessage = {
      id: `c${Date.now()}`,
      seed: 999, // local user
      content: msg,
      time: new Date().toTimeString().slice(0, 5),
      mine: true,
      flagged,
    };
    setChat((prev) => [...prev, newMsg]);
    setChatInput("");
    onSendMessage?.(msg);
    if (flagged) {
      toast.warning("We’re here to help", {
        description:
          "A moderator may check in. If you’re in immediate danger, contact local emergency services or a trusted professional.",
      });
    }
  }

  function handleUpvote(id: string) {
    setThreads((prev) =>
      prev.map((t) => (t.id === id ? { ...t, upvotes: t.upvotes + 1, helpful: t.helpful + 1 } : t)),
    );
  }

  const filteredThreads = threads.filter((t) => t.category === activeCategory);

  const containerPadding = layout === "compact" ? "p-3 sm:p-4" : "p-4 sm:p-6";

  return (
    <TooltipProvider delayDuration={200}>
      <section
        className={cn(
          "w-full max-w-full bg-card rounded-xl shadow-sm border",
          className,
        )}
        aria-label="Peer Support Community"
      >
        <div className={cn("border-b bg-secondary/50 rounded-t-xl", containerPadding)}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                Peer Support Community
              </h2>
              <p className="text-muted-foreground text-sm sm:text-base mt-1">
                Share anonymously, connect with peers, and find gentle support.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="secondary"
                    className="bg-accent text-accent-foreground hover:bg-accent/80"
                    onClick={() => {
                      setIsFiltering((v) => !v);
                      toast.message(isFiltering ? "AI filtering paused" : "AI filtering active", {
                        description: isFiltering
                          ? "Content visibility may include unreviewed messages."
                          : "Harmful content will be reduced and flagged.",
                      });
                    }}
                  >
                    <ScanFace className="h-4 w-4 mr-2" aria-hidden />
                    {isFiltering ? "Filtering: On" : "Filtering: Off"}
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="max-w-xs break-words">
                  AI assists by reducing harmful content and routing concerns to moderators.
                </TooltipContent>
              </Tooltip>

              <Button onClick={handleJoinChat} className="bg-primary text-primary-foreground hover:opacity-95">
                <MessagesSquare className="h-4 w-4 mr-2" aria-hidden />
                Join Chat
              </Button>
            </div>
          </div>
        </div>

        <div className={cn(containerPadding)}>
          <Tabs defaultValue="discussions" className="w-full">
            <TabsList className="grid grid-cols-2 sm:inline-flex gap-2 bg-muted p-1 rounded-lg">
              <TabsTrigger value="discussions" className="data-[state=active]:bg-card">
                <MessageCircle className="h-4 w-4 mr-2" aria-hidden />
                Discussions
              </TabsTrigger>
              <TabsTrigger value="activities" className="data-[state=active]:bg-card">
                <UsersRound className="h-4 w-4 mr-2" aria-hidden />
                Activities
              </TabsTrigger>
              <TabsTrigger value="chat" className="data-[state=active]:bg-card">
                <MessageCircleHeart className="h-4 w-4 mr-2" aria-hidden />
                Real-time Chat
              </TabsTrigger>
              <TabsTrigger value="discover" className="data-[state=active]:bg-card">
                <MessageSquareShare className="h-4 w-4 mr-2" aria-hidden />
                Discover
              </TabsTrigger>
            </TabsList>

            <TabsContent value="discussions" className="mt-6">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <Button
                    key={c.id}
                    variant={activeCategory === c.id ? "default" : "secondary"}
                    onClick={() => setActiveCategory(c.id)}
                    className={cn(
                      "rounded-full",
                      activeCategory === c.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                    )}
                    aria-pressed={activeCategory === c.id}
                    aria-label={`Show ${c.name} threads`}
                  >
                    {c.name}
                  </Button>
                ))}
              </div>

              <Card className="mt-6 bg-muted/50 border rounded-xl">
                <div className="p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="bg-accent text-accent-foreground">
                        {initialsFrom(randomSupportName(999))}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="rounded-full">
                            Anonymous
                          </Badge>
                          <Badge className="bg-secondary text-secondary-foreground rounded-full">
                            {CATEGORIES.find((c) => c.id === composerCategory)?.name}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <ScanFace className="h-3.5 w-3.5" aria-hidden />
                            AI safety enabled
                          </div>
                          <Separator orientation="vertical" className="h-4" />
                          <div className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <HandHelping className="h-3.5 w-3.5" aria-hidden />
                            Human mod ready
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 grid gap-3">
                        <div className="flex flex-wrap gap-2">
                          {CATEGORIES.map((c) => (
                            <Button
                              key={`composer-${c.id}`}
                              size="sm"
                              variant={composerCategory === c.id ? "default" : "ghost"}
                              className={cn(
                                "rounded-full h-8",
                                composerCategory === c.id
                                  ? "bg-primary text-primary-foreground"
                                  : "text-foreground hover:bg-secondary",
                              )}
                              onClick={() => setComposerCategory(c.id)}
                              aria-label={`Select ${c.name} for your post`}
                            >
                              {c.name}
                            </Button>
                          ))}
                        </div>
                        <Textarea
                          value={composer}
                          onChange={(e) => setComposer(e.target.value)}
                          placeholder="Share a thought, question, or experience…"
                          className="min-h-[84px] resize-y bg-card"
                          aria-label="Write your anonymous post"
                        />
                        <div className="flex items-center justify-between gap-3">
                          <div className="text-xs text-muted-foreground">
                            Your post uses a supportive anonymous identity.
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="secondary" onClick={() => setComposer("")}>
                              <MessageCircleX className="h-4 w-4 mr-2" aria-hidden />
                              Clear
                            </Button>
                            <Button onClick={handleCreatePost}>
                              <MessageCirclePlus className="h-4 w-4 mr-2" aria-hidden />
                              Share
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              <div className="mt-6 grid gap-4">
                {filteredThreads.length === 0 ? (
                  <div className="text-center text-muted-foreground text-sm py-8">
                    No threads yet in this category. Be the first to share.
                  </div>
                ) : (
                  filteredThreads.map((t) => {
                    const name = randomSupportName(t.authorSeed);
                    return (
                      <Card
                        key={t.id}
                        className="bg-card hover:bg-accent/20 transition-colors border rounded-xl"
                        role="article"
                        aria-label={`${t.title}`}
                      >
                        <div className="p-4 sm:p-5">
                          <div className="flex items-start gap-3">
                            <Avatar>
                              <AvatarFallback className="bg-secondary text-secondary-foreground">
                                {initialsFrom(name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2 justify-between">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-sm sm:text-base">{name}</span>
                                  <Badge variant="outline" className="rounded-full">
                                    {CATEGORIES.find((c) => c.id === t.category)?.name}
                                  </Badge>
                                </div>
                                <span className="text-xs text-muted-foreground">{t.lastActive}</span>
                              </div>
                              <h3 className="mt-2 font-semibold text-base sm:text-lg leading-snug break-words">
                                {t.title}
                              </h3>
                              <p className="mt-1 text-sm text-muted-foreground break-words">
                                {t.body}
                              </p>
                              <div className="mt-3 flex flex-wrap items-center gap-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="hover:bg-secondary"
                                  onClick={() => handleUpvote(t.id)}
                                  aria-label="Mark helpful"
                                >
                                  <ThumbsUp className="h-4 w-4 mr-1.5" aria-hidden />
                                  Helpful
                                  <span className="ml-1 text-muted-foreground">{t.upvotes}</span>
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="hover:bg-secondary"
                                  aria-label="Reply to thread"
                                  onClick={() => toast("Reply", { description: "Reply UI can open a drawer or modal." })}
                                >
                                  <MessageSquareReply className="h-4 w-4 mr-1.5" aria-hidden />
                                  Reply
                                  <span className="ml-1 text-muted-foreground">{t.replies}</span>
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="hover:bg-secondary"
                                  aria-label="React with heart"
                                  onClick={() => toast.success("Sent encouragement 💙")}
                                >
                                  <MessageSquareHeart className="h-4 w-4 mr-1.5" aria-hidden />
                                  Encourage
                                  <span className="ml-1 text-muted-foreground">{t.helpful}</span>
                                </Button>
                                <Separator orientation="vertical" className="h-5" />
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button
                                      type="button"
                                      className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                                      onClick={() =>
                                        toast.message("Escalation sent", {
                                          description: "A human moderator will review this conversation.",
                                        })
                                      }
                                      aria-label="Escalate to human moderator"
                                    >
                                      <HandHelping className="h-3.5 w-3.5 inline mr-1" aria-hidden /> Escalate
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent side="top">Notify human moderators for support.</TooltipContent>
                                </Tooltip>
                              </div>
                            </div>
                          </div>
                        </div>
                      </Card>
                    );
                  })
                )}
              </div>
            </TabsContent>

            <TabsContent value="activities" className="mt-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <Card className="bg-card border rounded-xl">
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">Gratitude Share</h3>
                      <Badge className="rounded-full">Daily</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Share one thing you’re grateful for and send a kind note to a peer.
                    </p>
                    <div className="mt-3 space-y-2">
                      <Input placeholder="Today I'm grateful for…" aria-label="Gratitude input" />
                      <div className="flex items-center justify-between">
                        <Button
                          onClick={() => toast.success("Gratitude shared. Thank you for spreading warmth.")}
                        >
                          <MessageSquareHeart className="h-4 w-4 mr-2" aria-hidden />
                          Share
                        </Button>
                        <div className="text-xs text-muted-foreground">Streak: 3 days</div>
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="bg-card border rounded-xl">
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">Mindfulness Challenge</h3>
                      <Badge variant="outline" className="rounded-full">7-day</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      5 minutes of breathing or mindful walk each day. Check in to track progress.
                    </p>
                    <div className="mt-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Progress</span>
                        <span className="text-xs text-muted-foreground">Day 4 of 7</span>
                      </div>
                      <Progress value={57} className="h-2" />
                      <div className="flex items-center gap-2">
                        <Button
                          variant="secondary"
                          onClick={() => toast("Nice work", { description: "Day checked in. Keep going!" })}
                        >
                          <Vote className="h-4 w-4 mr-2" aria-hidden />
                          Check In
                        </Button>
                        <Button
                          onClick={() =>
                            toast.success("Encouragement sent", {
                              description: "Your peer received a supportive note.",
                            })
                          }
                        >
                          <Users className="h-4 w-4 mr-2" aria-hidden />
                          Encourage a Peer
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="bg-card border rounded-xl sm:col-span-2">
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">Peer Check-ins</h3>
                      <Badge className="rounded-full">Weekly</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Set gentle intentions and invite peers to check in mid-week.
                    </p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div className="grid gap-2">
                        <Input placeholder="This week I will…" aria-label="Intention input" />
                        <Button
                          variant="secondary"
                          onClick={() => toast.success("Intention saved. You’ve got this.")}
                        >
                          <MessageSquareShare className="h-4 w-4 mr-2" aria-hidden />
                          Save Intention
                        </Button>
                      </div>
                      <div className="grid gap-2">
                        <Input placeholder="Invite an anonymous peer…" aria-label="Invite input" />
                        <Button
                          onClick={() =>
                            toast("Invite sent", { description: "A peer will receive your check-in invitation." })
                          }
                        >
                          <UsersRound className="h-4 w-4 mr-2" aria-hidden />
                          Send Invite
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="chat" className="mt-6">
              <Card className="bg-card border rounded-xl">
                <div className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2">
                      <LifeBuoy className="h-4 w-4 text-primary" aria-hidden />
                      <p className="text-sm">
                        If you’re in crisis, contact local emergency services or campus support immediately.
                      </p>
                    </div>
                    <Badge variant="outline" className="rounded-full">Safe, anonymous space</Badge>
                  </div>

                  <Separator className="my-4" />

                  <div className="grid gap-3">
                    <ScrollArea className="h-[280px] rounded-md border bg-muted/40">
                      <div className="p-3 sm:p-4 space-y-3">
                        {chat.map((m) => {
                          const name = randomSupportName(m.seed);
                          return (
                            <div
                              key={m.id}
                              className={cn(
                                "flex w-full",
                                m.mine ? "justify-end" : "justify-start",
                              )}
                            >
                              <div
                                className={cn(
                                  "max-w-[85%] sm:max-w-[70%] rounded-lg p-3 shadow-sm break-words",
                                  m.mine
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-card border text-foreground",
                                )}
                                aria-live="polite"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2 min-w-0">
                                    {!m.mine && (
                                      <Avatar className="h-6 w-6">
                                        <AvatarFallback className="bg-secondary text-secondary-foreground text-[10px]">
                                          {initialsFrom(name)}
                                        </AvatarFallback>
                                      </Avatar>
                                    )}
                                    <span className="text-xs opacity-80 truncate">
                                      {m.mine ? "You" : name}
                                    </span>
                                  </div>
                                  <span className="text-[10px] opacity-70">{m.time}</span>
                                </div>
                                <p className="text-sm mt-1">{m.content}</p>
                                {m.flagged && (
                                  <div className="mt-2 text-[11px] flex items-center gap-1 opacity-90">
                                    <LifeBuoy className="h-3.5 w-3.5" aria-hidden />
                                    Potential crisis language detected. A moderator may reach out.
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </ScrollArea>

                    <div className="flex items-center gap-2">
                      <Input
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Type a supportive message…"
                        aria-label="Chat message input"
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleSendChat();
                          }
                        }}
                      />
                      <Button onClick={handleSendChat}>
                        <MessageCircle className="h-4 w-4 mr-2" aria-hidden />
                        Send
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="discover" className="mt-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <Card className="bg-card border rounded-xl">
                  <div className="p-4 sm:p-5">
                    <h3 className="font-semibold">Find Relevant Discussions</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Explore topics and connect with peers facing similar challenges.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {CATEGORIES.map((c) => (
                        <Badge
                          key={`disc-${c.id}`}
                          variant="secondary"
                          className="rounded-full cursor-pointer hover:bg-secondary/80"
                          onClick={() => {
                            toast(`Filtering by ${c.name}`);
                            // Jump to discussions tab and apply filter
                            const el = document.querySelector('[data-state="active"][value="discussions"]');
                            (el as HTMLElement | null)?.focus?.();
                            setActiveCategory(c.id);
                          }}
                        >
                          {c.name}
                        </Badge>
                      ))}
                    </div>
                    <div className="mt-4 grid gap-3">
                      {threads.slice(0, 3).map((t) => (
                        <div
                          key={`suggest-${t.id}`}
                          className="flex items-start gap-3 p-3 rounded-lg bg-muted/40"
                        >
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-accent text-accent-foreground">
                              {initialsFrom(randomSupportName(t.authorSeed))}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-medium text-sm min-w-0 truncate">{t.title}</p>
                              <Badge variant="outline" className="rounded-full">
                                {CATEGORIES.find((c) => c.id === t.category)?.name}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                              {t.body}
                            </p>
                            <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                              <span className="inline-flex items-center gap-1">
                                <ThumbsUp className="h-3.5 w-3.5" aria-hidden /> {t.upvotes}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <MessageCircle className="h-3.5 w-3.5" aria-hidden /> {t.replies}
                              </span>
                              <span>{t.lastActive}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>

                <Card className="bg-card border rounded-xl">
                  <div className="p-4 sm:p-5">
                    <h3 className="font-semibold">Connect with Peers</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Suggested peers who share interests or challenges.
                    </p>
                    <div className="mt-4 grid gap-3">
                      {[13, 21, 33].map((seed) => {
                        const name = randomSupportName(seed);
                        return (
                          <div key={`peer-${seed}`} className="flex items-center gap-3 p-3 rounded-lg bg-muted/40">
                            <Avatar className="h-9 w-9">
                              <AvatarFallback className="bg-secondary text-secondary-foreground">
                                {initialsFrom(name)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-sm truncate">{name}</p>
                              <div className="mt-1 flex flex-wrap gap-1.5">
                                <Badge variant="secondary" className="rounded-full">Mindfulness</Badge>
                                <Badge variant="secondary" className="rounded-full">Study skills</Badge>
                                <Badge variant="secondary" className="rounded-full">Peer check-ins</Badge>
                              </div>
                            </div>
                            <Button
                              size="sm"
                              onClick={() =>
                                toast.success("Connection request sent", {
                                  description: "They’ll receive an anonymous invite to connect.",
                                })
                              }
                            >
                              <Users className="h-4 w-4 mr-2" aria-hidden />
                              Connect
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </TooltipProvider>
  );
}