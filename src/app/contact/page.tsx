"use client";

import { useState } from "react";
import { Send, Mail } from "lucide-react";
import { toast } from "sonner";

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate form submission
    setTimeout(() => {
      toast.success("Message sent successfully! We'll get back to you soon.");
      setFormData({ name: "", email: "", message: "" });
      setIsSubmitting(false);
    }, 1500);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <a 
          href="/" 
          className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 flex items-center gap-2"
        >
          <span>←</span> Back to Home
        </a>
      </div>
      
      <h1 className="font-heading text-3xl md:text-4xl font-bold tracking-tight mb-2 bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
        Contact Support
      </h1>
      <p className="text-muted-foreground mb-8 text-lg">We're here to help. Reach out and we'll get back to you soon.</p>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="group rounded-xl border bg-card p-6 transition-all duration-300 hover:shadow-lg hover:border-primary/20">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-2 text-foreground group-hover:text-primary transition-colors">
                Email
              </h2>
              <p className="text-muted-foreground">support@manasmitra.app</p>
            </div>
          </div>
        </div>

        <div className="group rounded-xl border bg-card p-6 transition-all duration-300 hover:shadow-lg hover:border-primary/20">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-primary/10 p-2 text-primary">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-semibold mb-2 text-foreground group-hover:text-primary transition-colors">
                Office Hours
              </h2>
              <p className="text-muted-foreground">Mon–Fri, 9:00 AM – 6:00 PM (IST)</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 rounded-xl border bg-card p-8 shadow-sm">
        <h2 className="text-2xl font-semibold mb-6 text-foreground flex items-center gap-2">
          <Send className="w-5 h-5 text-primary" />
          Message Us
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <input 
              type="text" 
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Your name" 
              required
              className="w-full h-12 rounded-lg border px-4 text-sm bg-background transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent placeholder:text-muted-foreground" 
            />
          </div>
          
          <div className="space-y-2">
            <input 
              type="email" 
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Your email" 
              required
              className="w-full h-12 rounded-lg border px-4 text-sm bg-background transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent placeholder:text-muted-foreground" 
            />
          </div>
          
          <div className="space-y-2">
            <textarea 
              name="message"
              value={formData.message}
              onChange={handleInputChange}
              placeholder="How can we help?" 
              rows={5}
              required
              className="w-full rounded-lg border px-4 py-3 text-sm bg-background transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-vertical min-h-[120px] placeholder:text-muted-foreground"
            />
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            className="inline-flex h-12 items-center justify-center rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Sending...
              </>
            ) : (
              <>
                Send Message
                <Send className="ml-2 w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </>
            )}
          </button>
        </form>
        
        <p className="mt-6 text-xs text-muted-foreground text-center">
          Note: This is a demo form. For urgent support, email us directly.
        </p>
      </div>
    </div>
  );
}