import React from "react";
import { Button } from "@/components/ui/button";
import { Bot, Sparkles, BookOpen, Users, Headphones, Activity, X } from "lucide-react";
import { cn } from "@/lib/utils";

type AppTab = "dashboard" | "chat" | "resources" | "community" | "counseling" | "progress";

interface MobileNavProps {
  isOpen: boolean;
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  onClose: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  isOpen,
  activeTab,
  onTabChange,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-x-0 top-16 z-50 bg-background/95 backdrop-blur-md shadow-lg md:hidden">
      <div className="flex flex-col space-y-1 p-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => { onTabChange("dashboard"); onClose(); }}
          className={cn(
            "justify-start",
            activeTab === "dashboard" ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Sparkles className="mr-2 h-4 w-4" />
          Dashboard
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => { onTabChange("chat"); onClose(); }}
          className={cn(
            "justify-start",
            activeTab === "chat" ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Bot className="mr-2 h-4 w-4" />
          AI Companion
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => { onTabChange("resources"); onClose(); }}
          className={cn(
            "justify-start",
            activeTab === "resources" ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <BookOpen className="mr-2 h-4 w-4" />
          Resources
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => { onTabChange("community"); onClose(); }}
          className={cn(
            "justify-start",
            activeTab === "community" ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Users className="mr-2 h-4 w-4" />
          Community
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => { onTabChange("counseling"); onClose(); }}
          className={cn(
            "justify-start",
            activeTab === "counseling" ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Headphones className="mr-2 h-4 w-4" />
          Counseling
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => { onTabChange("progress"); onClose(); }}
          className={cn(
            "justify-start",
            activeTab === "progress" ? "text-primary" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Activity className="mr-2 h-4 w-4" />
          Progress
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="self-end mt-2"
          onClick={onClose}
        >
          <X className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
};