"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Lock, Mail, User, Eye, EyeOff } from "lucide-react";

export const RegisterForm = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);

    const { error } = await authClient.signUp.email({
      email,
      name,
      password,
    });

    if (error?.code) {
      const map: Record<string, string> = {
        USER_ALREADY_EXISTS: "Email already registered",
      };
      toast.error(map[error.code] || "Registration failed");
      setLoading(false);
      return;
    }

    toast.success("Account created! Please verify your email to sign in.");
    router.push("/login?registered=true");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--color-bg-gradient-start)] to-[var(--color-bg-gradient-end)] flex items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md p-8 shadow-2xl bg-white/95 backdrop-blur-sm border border-white/20">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-chart-1)] rounded-2xl mb-4">
            <User className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2 font-heading">Create your account</h1>
          <p className="text-muted-foreground">Join Manasmitra and begin your wellness journey</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="group">
            <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2 group-focus-within:text-[var(--color-primary)] transition-colors">
              Full name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-[var(--color-primary)] transition-colors" />
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-lg border border-input bg-white px-10 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-ring)] focus:border-[var(--color-ring)] transition-all duration-200 placeholder:text-muted-foreground/60"
                placeholder="Your name"
              />
            </div>
          </div>

          <div className="group">
            <label htmlFor="email" className="block text-sm font-medium text-foreground mb-2 group-focus-within:text-[var(--color-primary)] transition-colors">
              Email address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-[var(--color-primary)] transition-colors" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-input bg-white px-10 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-ring)] focus:border-[var(--color-ring)] transition-all duration-200 placeholder:text-muted-foreground/60"
                placeholder="you@email.com"
              />
            </div>
          </div>

          <div className="group">
            <label htmlFor="password" className="block text-sm font-medium text-foreground mb-2 group-focus-within:text-[var(--color-primary)] transition-colors">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-[var(--color-primary)] transition-colors" />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="off"
                className="w-full rounded-lg border border-input bg-white px-10 py-3 pr-10 text-sm outline-none focus:ring-2 focus:ring-[var(--color-ring)] focus:border-[var(--color-ring)] transition-all duration-200 placeholder:text-muted-foreground/60"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="group">
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-foreground mb-2 group-focus-within:text-[var(--color-primary)] transition-colors">
              Confirm password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-[var(--color-primary)] transition-colors" />
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                autoComplete="off"
                className="w-full rounded-lg border border-input bg-white px-10 py-3 pr-10 text-sm outline-none focus:ring-2 focus:ring-[var(--color-ring)] focus:border-[var(--color-ring)] transition-all duration-200 placeholder:text-muted-foreground/60"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-chart-1)] hover:opacity-90 transition-opacity duration-200 py-3 font-medium"
            disabled={loading}
            aria-busy={loading}
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <span className="animate-pulse">Creating account</span>
                <span className="ml-2 animate-bounce">...</span>
              </span>
            ) : (
              "Create account"
            )}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <a href="/login" className="text-[var(--color-primary)] hover:underline font-medium transition-colors">
              Sign in
            </a>
          </p>
        </div>
      </Card>
    </div>
  );
};