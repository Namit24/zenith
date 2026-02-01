"use client";

import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { VoiceInputButton } from "@/components/VoiceInputButton";
import gsap from "gsap";
import { ArrowRight, Filter, Paperclip } from "lucide-react";

export default function DashboardPage() {
  const [query, setQuery] = useState("");
  const [creatingCampaign, setCreatingCampaign] = useState(false);
  const [targetCount, setTargetCount] = useState(5);
  const [campaigns, setCampaigns] = useState([]); // Added for loadCampaigns
  const containerRef = useRef<HTMLDivElement>(null);

  // Load data on mount
  useEffect(() => {
    loadUserInfo();
    loadCampaigns();

    // GSAP animation for initial elements
    const ctx = gsap.context(() => {
      gsap.to(".gsap-fade-in", {
        y: 0,
        opacity: 1,
        duration: 1,
        stagger: 0.15,
        ease: "power3.out"
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  const loadUserInfo = async () => {
    try {
      const res = await fetch("/api/user-info");
      const data = await res.json();

      if (data.userInfo) {
        // Profile exists, good to go
      } else {
        // Redirect to settings for onboarding
        toast.info("Please set up your profile first.");
        window.location.href = "/dashboard/settings";
      }
    } catch (error) {
      console.error("Failed to load user info:", error);
    }
  };

  const loadCampaigns = async () => {
    try {
      const res = await fetch("/api/campaigns");
      const data = await res.json();
      if (data.campaigns) {
        setCampaigns(data.campaigns);
      }
    } catch (error) {
      console.error("Failed to load campaigns:", error);
    }
  };

  const createCampaign = async () => {
    if (!query.trim()) {
      toast.error("Please enter what you're looking for");
      return;
    }
    setCreatingCampaign(true);
    toast.info("Initializing Catalyst Engine...");

    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, target_count: targetCount }),
      });
      const data = await res.json();

      if (res.ok && data.campaign) {
        toast.success("Campaign deployed.");
        setQuery("");
        window.location.href = `/dashboard/campaign/${data.campaign.id}`;
      } else {
        toast.error(data.error || "Deployment failed");
      }
    } catch (error) {
      toast.error("Error creating campaign");
    }
    setCreatingCampaign(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      createCampaign();
    }
  };

  return (
    <div ref={containerRef} className="w-full max-w-[800px] my-auto">
      {/* Header Text */}
      <div className="text-center mb-10 space-y-4">
        <h1 className="text-6xl md:text-7xl font-serif text-ink gsap-fade-in opacity-0 translate-y-5">
          Define your <span className="text-sea italic">targets</span>.
        </h1>
        <p className="text-ink/60 text-lg max-w-lg mx-auto gsap-fade-in opacity-0 translate-y-5">
          Describe your ideal prospect profile. AI will generate dorks, cross-reference your resume context, and initiate engagement.
        </p>
      </div>

      {/* Input Area */}
      <div className="glass-panel p-2 rounded-2xl gsap-fade-in opacity-0 translate-y-5 relative group">
        {/* Subtle border glow on hover */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-sea/10 to-ocean/5 rounded-2xl opacity-0 group-hover:opacity-60 transition-opacity duration-500 blur-md pointer-events-none"></div>

        <div className="relative bg-white/50 rounded-xl overflow-hidden">
          <textarea
            className="w-full h-48 bg-transparent border-0 p-6 text-xl text-ink placeholder:text-ink/30 focus:ring-0 resize-none font-display leading-relaxed glass-input focus:outline-none"
            placeholder="Find me CTOs in Series B Fintech companies who have published research on Large Language Models and have a history of contributing to PyTorch..."
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          ></textarea>

          {/* Bottom Bar inside Input */}
          <div className="absolute bottom-0 left-0 w-full p-4 flex justify-between items-center border-t border-ink/5 bg-white/40 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-white/50 rounded-lg px-2 border border-ink/5 focus-within:border-sea/50 focus-within:ring-1 focus-within:ring-sea/50 transition-all">
                <span className="text-m font-mono text-ink/70 uppercase tracking-wide whitespace-nowrap">Prospects</span>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={targetCount}
                  onChange={(e) => setTargetCount(parseInt(e.target.value) || 1)}
                  className="w-12 bg-transparent text-sm font-bold text-ink text-center focus:outline-none p-1"
                  title="Number of targets to find"
                />
              </div>

              <div className="w-px h-6 bg-ink/10 mx-2"></div>

              <div className="flex items-center">
                <VoiceInputButton
                  onTranscript={(text) => setQuery(prev => prev ? `${prev} ${text}` : text)}
                  disabled={creatingCampaign}
                />
              </div>
            </div>

            <button
              onClick={createCampaign}
              disabled={creatingCampaign}
              className="group bg-ink text-white pl-6 pr-4 py-2 rounded-lg text-sm font-semibold hover:bg-sea transition-colors flex items-center gap-2 shadow-lg shadow-black/10 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {creatingCampaign ? "Igniting..." : "Ignite Agents"}
              {!creatingCampaign && <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />}
            </button>
          </div>
        </div>
      </div>

      {/* Recent Prompts / Quick Start */}
      <div className="mt-8 flex justify-center gap-4 text-xs font-mono text-ink/40 animate-pulse-slow gsap-fade-in opacity-0 translate-y-5">
        <span className="cursor-pointer hover:text-ink transition-colors border-b border-transparent hover:border-ink/20" onClick={() => setQuery("Find Series A Founders in San Francisco")}>Series A Founders</span>
        <span>•</span>
        <span className="cursor-pointer hover:text-ink transition-colors border-b border-transparent hover:border-ink/20" onClick={() => setQuery("YCombinator S24 Software Engineers")}>YCombinator S24</span>
        <span>•</span>
        <span className="cursor-pointer hover:text-ink transition-colors border-b border-transparent hover:border-ink/20" onClick={() => setQuery("Ex-Stripe Engineers with Payments exp")}>Ex-Stripe Engineers</span>
      </div>
    </div>
  );
}
