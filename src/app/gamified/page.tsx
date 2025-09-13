"use client";

import { useEffect, useState } from "react";

interface JournalEntry {
  content: string;
  lastSaved: number;
}

export default function Page(): JSX.Element {
  return (
    <div className="min-h-screen">
      <div className="container max-w-5xl mx-auto px-4 py-8">
        <div className="relative">
          {/* Decorative blur blobs */}
          <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
            <div className="absolute left-0 right-0 top-0 h-[500px] bg-gradient-to-br from-blue-100/50 via-purple-100/50 to-pink-100/50 blur-3xl animate-pulse"></div>
            <div className="absolute left-1/4 bottom-0 h-[400px] w-[400px] bg-gradient-to-tr from-indigo-100/40 to-blue-100/40 rounded-full blur-3xl animate-pulse"></div>
          </div>

          {/* Header */}
          <header className="mb-8">
            <div className="flex justify-between items-start gap-4">
              <div>
                <h1 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-2">
                  Wellness Journey
                </h1>
                <p className="text-muted-foreground max-w-2xl">
                  Daily journaling, uplifting quotes, empowering messages, and rewards to keep you motivated.
                </p>
              </div>
              <StreakPill />
            </div>
          </header>

          {/* Content sections */}
          <div className="space-y-6">
            <QuoteCard />
            <JournalCard />
            <RewardsCard />
          </div>
        </div>
      </div>
    </div>
  );
}

const StreakPill: React.FC = () => {
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const calculateStreak = () => {
      const today = new Date();
      const entries = JSON.parse(localStorage.getItem("mm.journal") || "{}");
      let currentStreak = 0;

      for (let i = 0; i < 30; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const dateKey = date.toISOString().split("T")[0];
        
        if (entries[dateKey]) {
          currentStreak++;
        } else {
          if (i === 0) continue;
          break;
        }
      }
      setStreak(currentStreak);
    };

    calculateStreak();
    window.addEventListener("storage", calculateStreak);
    return () => window.removeEventListener("storage", calculateStreak);
  }, []);

  return (
    <div className="bg-card border rounded-full px-4 py-2 flex items-center gap-2 shadow-sm">
      <div className="text-2xl">🔥</div>
      <div>
        <div className="text-sm font-medium text-foreground">{streak} day</div>
        <div className="text-xs text-muted-foreground">streak</div>
      </div>
    </div>
  );
};

interface QuoteMessage {
  text: string;
  author?: string;
}

interface DailyContentProps {
  quotes: QuoteMessage[];
  messages: string[];
}

const QuoteCard: React.FC = () => {
  const quotes: QuoteMessage[] = [
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "You are never too old to set another goal or to dream a new dream.", author: "C.S. Lewis" },
    { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
    { text: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
    { text: "Success is not final, failure is not fatal: It is the courage to continue that counts.", author: "Winston Churchill" },
    { text: "Your limitation—it's only your imagination." },
    { text: "Push yourself, because no one else is going to do it for you." },
    { text: "Great things never come from comfort zones." }
  ];

  const messages = [
    "You've got this! Today is a new opportunity.",
    "Your journey matters. Keep moving forward.",
    "Every small step counts towards your progress.",
    "You are stronger than you think.",
    "Celebrate the progress you've made today.",
    "Your well-being is worth the investment.",
    "Take a deep breath—you're doing great.",
    "Small actions today create big changes tomorrow."
  ];

  const [quoteIndex, setQuoteIndex] = useState(0);
  const [messageIndex, setMessageIndex] = useState(0);
  const [isMounted, setIsMounted] = useState(false);

  const getDateKey = () => new Date().toISOString().split("T")[0];

  const loadContent = () => {
    const today = getDateKey();
    const storageQuote = localStorage.getItem("mm.quoteIndex");
    const storageMessage = localStorage.getItem("mm.messageIndex");
    const lastOpen = localStorage.getItem("mm.lastOpen");

    if (lastOpen !== today) {
      const baseQuote = (Date.now() + today.charCodeAt(0)) % quotes.length;
      const baseMessage = (Date.now() + today.charCodeAt(1)) % messages.length;
      setQuoteIndex(baseQuote);
      setMessageIndex(baseMessage);
      localStorage.setItem("mm.quoteIndex", String(baseQuote));
      localStorage.setItem("mm.messageIndex", String(baseMessage));
      localStorage.setItem("mm.lastOpen", today);
    } else {
      setQuoteIndex(parseInt(storageQuote || "0", 10));
      setMessageIndex(parseInt(storageMessage || "0", 10));
    }
    setIsMounted(true);
  };

  useEffect(() => {
    loadContent();
  }, []);

  const handleRefresh = () => {
    const newQuote = (quoteIndex + 1) % quotes.length;
    const newMessage = (messageIndex + 1) % messages.length;
    setQuoteIndex(newQuote);
    setMessageIndex(newMessage);
    localStorage.setItem("mm.quoteIndex", String(newQuote));
    localStorage.setItem("mm.messageIndex", String(newMessage));
  };

  const currentQuote = quotes[quoteIndex];
  const currentMessage = messages[messageIndex];

  return (
    <div className={`bg-card border rounded-xl shadow-sm p-6 transition-all duration-500 ${isMounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-xl font-heading font-semibold text-foreground">Daily Inspiration</h2>
        <button
          onClick={handleRefresh}
          aria-label="Refresh daily content"
          className="w-8 h-8 flex items-center justify-center rounded-md border hover:bg-accent transition-colors"
        >
          ↻
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Quote of the Day</h3>
          <blockquote className="space-y-2">
            <p className="text-foreground font-medium">"{currentQuote.text}"</p>
            {currentQuote.author && (
              <cite className="text-sm text-muted-foreground not-italic">— {currentQuote.author}</cite>
            )}
          </blockquote>
        </div>

        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Empowering Message</h3>
          <p className="text-foreground font-medium">{currentMessage}</p>
        </div>
      </div>
    </div>
  );
};

interface JournalHistoryItem {
  date: string;
  preview: string;
}

const JournalCard: React.FC = () => {
  const [content, setContent] = useState("");
  const [lastSaved, setLastSaved] = useState<number | null>(null);
  const [history, setHistory] = useState<JournalHistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const getDateKey = () => new Date().toISOString().split("T")[0];

  const loadEntries = () => {
    const entriesKey = "mm.journal";
    const entries = JSON.parse(localStorage.getItem(entriesKey) || "{}");
    
    const today = getDateKey();
    if (entries[today]) {
      setContent(entries[today].content);
      setLastSaved(entries[today].lastSaved);
    }

    const pastDays = [];
    for (let i = 1; i <= 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split("T")[0];
      if (entries[dateKey]) {
        const preview = entries[dateKey].content.substring(0, 32) + "...";
        pastDays.push({ date: dateKey, preview });
      }
    }
    setHistory(pastDays);
  };

  useEffect(() => {
    loadEntries();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    const dateKey = getDateKey();
    const entries = JSON.parse(localStorage.getItem("mm.journal") || "{}");
    
    entries[dateKey] = {
      content,
      lastSaved: Date.now()
    };

    localStorage.setItem("mm.journal", JSON.stringify(entries));
    
    // Dispatch custom event for other components to listen to (e.g., for streak calculation)
    window.dispatchEvent(new Event("storage"));
    
    setLastSaved(Date.now());
    loadEntries(); // Reload to update history
    
    setIsSaving(false);
  };

  const handleHistoryItemClick = (dateKey: string) => {
    const entries = JSON.parse(localStorage.getItem("mm.journal") || "{}");
    const entry = entries[dateKey];
    if (entry) {
      setContent(entry.content);
      setLastSaved(entry.lastSaved);
    }
  };

  const formatDate = (isoDate: string) => {
    const [y, m, d] = isoDate.split("-").map(Number);
    const d2 = new Date(y, m - 1, d); // months are 0-indexed
    return d2.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const dateKey = getDateKey();

  return (
    <div className="bg-card border rounded-xl shadow-sm p-6 transition-all duration-300">
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-xl font-heading font-semibold text-foreground">Daily Journal</h2>
        <div className="text-sm text-muted-foreground">
          {content.length}/1000
        </div>
      </div>

      <label htmlFor="journal-textarea" className="block text-sm text-muted-foreground mb-2">
        {lastSaved && (
          <span>Last saved: {new Date(lastSaved).toLocaleTimeString()}</span>
        )}
      </label>
      <textarea
        id="journal-textarea"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        maxLength={1000}
        placeholder="How are you feeling today? What are you grateful for?"
        className="w-full min-h-[160px] px-3 py-2 rounded-md bg-transparent border border-input focus:ring-2 focus:ring-ring focus:outline-hidden resize-none"
      />

      <div className="flex flex-wrap items-center gap-3 mt-4">
        <button
          onClick={handleSave}
          disabled={isSaving || content.trim() === ""}
          aria-label="Save journal entry"
          className="px-4 py-2 rounded-md bg-[var(--color-primary)] text-[var(--color-primary-foreground)] hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {isSaving ? "Saving…" : "Save Entry"}
        </button>
        <button
          onClick={() => setIsHistoryOpen(!isHistoryOpen)}
          aria-label="Toggle journal history"
          className="px-4 py-2 rounded-md border border-primary/20 text-foreground hover:bg-accent transition-colors"
        >
          History
        </button>
      </div>

      {lastSaved && (
        <div className="mt-3 text-sm text-muted-foreground flex items-center gap-2 animate-fade-in">
          ✓ Saved today
        </div>
      )}

      {isHistoryOpen && (
        <div className="mt-4 space-y-2 max-h-48 overflow-y-auto rounded-md border bg-muted p-3">
          <h4 className="text-sm font-medium text-foreground">Recent entries</h4>
          {history.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recent entries found.</p>
          ) : (
            history.map((item) => (
              <button
                key={item.date}
                onClick={() => handleHistoryItemClick(item.date)}
                className="w-full text-left px-3 py-2 rounded-md hover:bg-accent transition-colors text-sm"
              >
                <div className="font-medium text-foreground">{formatDate(item.date)}</div>
                <div className="text-muted-foreground">{item.preview}</div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

const RewardsCard: React.FC = () => {
  const [weeklyCompletion, setWeeklyCompletion] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [badges, setBadges] = useState<string[]>([]);

  const getPastDays = (count: number) => {
    const dates = [];
    for (let i = 0; i < count; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      dates.push(date.toISOString().split("T")[0]);
    }
    return dates;
  };

  const calculateCompletion = () => {
    const journalEntries = JSON.parse(localStorage.getItem("mm.journal") || "{}");
    const pastDays = getPastDays(7);
    let completedDays = 0;

    for (const day of pastDays) {
      if (journalEntries[day]) {
        completedDays++;
      }
    }

    const completion = Math.round((completedDays / 7) * 100);
    setWeeklyCompletion(completion);

    // Calculate current streak
    let streak = 0;
    let today = new Date();
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split("T")[0];

      if (journalEntries[dateKey]) {
        streak++;
      } else {
        if (i === 0) continue;
        break;
      }
    }
    setCurrentStreak(streak);

    // Award badges
    const badgesUnlocked = [];
    if (streak >= 3) badgesUnlocked.push("🔥 3-Day Streak");
    if (streak >= 7) badgesUnlocked.push("🎯 Week Warrior");
    if (completion >= 100) badgesUnlocked.push("🎉 Perfect Week");

    setBadges(badgesUnlocked);
  };

  useEffect(() => {
    calculateCompletion();
    window.addEventListener("storage", calculateCompletion);
    return () => window.removeEventListener("storage", calculateCompletion);
  }, []);

  const daysWithEntries = Math.floor((weeklyCompletion / 100) * 7);

  return (
    <div className="bg-card border rounded-xl shadow-sm p-6 transition-all duration-300">
      <h2 className="text-xl font-heading font-semibold text-foreground mb-6">Rewards & Streaks</h2>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-4">Weekly Progress</h3>
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20 mx-auto md:mx-0">
              <div 
                className="w-full h-full rounded-full flex items-center justify-center"
                style={{ background: `conic-gradient(var(--color-primary) ${weeklyCompletion}%, var(--color-muted) ${weeklyCompletion}%)` }}
              >
                <div className="w-16 h-16 rounded-full bg-card flex items-center justify-center">
                  <span className="text-2xl font-bold text-foreground">{weeklyCompletion}%</span>
                </div>
              </div>
            </div>
            <div className="flex-1 space-y-2">
              <p className="text-sm text-foreground">{daysWithEntries}/7 days completed</p>
              <div className="grid grid-cols-7 gap-1">
                {
                  getPastDays(7).slice().reverse().map((date, i) => {
                    const hasEntry = !!JSON.parse(localStorage.getItem("mm.journal") || "{}")[date];
                    return (
                      <div
                        key={date}
                        className={`w-full h-2 rounded ${hasEntry ? "bg-[var(--color-primary)]" : "bg-muted"}`}
                        title={new Date(date).toLocaleDateString(undefined, { weekday: 'short' })}
                      ></div>
                    );
                  })
                }
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium text-muted-foreground mb-4">Badges Unlocked</h3>
          <div className="space-y-2">
            {badges.length === 0 ? (
              <p className="text-sm text-muted-foreground">Keep journaling to unlock badges!</p>
            ) : (
              badges.map((badge) => (
                <div key={badge} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent text-accent-foreground text-sm">
                  {badge}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Daily reward */}
      <div className="mt-6 p-4 rounded-lg bg-accent/30 border border-accent text-center">
        <p className="text-sm text-foreground">
          {currentStreak >= 1 ? 
            `Great job maintaining your ${currentStreak}-day streak!` : 
            `Start your streak today by journaling and earning rewards!`
          }
        </p>
      </div>
    </div>
  );
};