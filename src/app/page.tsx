"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { NotificationBell } from "@/components/NotificationBell";
import { VoiceInputButton } from "@/components/VoiceInputButton";
import { VoiceSelector } from "@/components/VoiceSelector";

interface Campaign {
  id: string;
  name: string;
  query: string;
  status: string;
  target_count: number;
  created_at: string;
}

export default function Home() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [aboutMe, setAboutMe] = useState("");
  const [emailMode, setEmailMode] = useState("text");
  const [selectedVoiceId, setSelectedVoiceId] = useState("JBFqnCBsd6RMkjVDRZzb");
  const [query, setQuery] = useState("");
  const [targetCount, setTargetCount] = useState(5);
  const [gmailConnected, setGmailConnected] = useState(false);
  const [creatingCampaign, setCreatingCampaign] = useState(false);

  // Check URL params for gmail connection
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("gmail") === "connected") {
      toast.success("Gmail connected successfully!");
      setGmailConnected(true);
    }
    if (params.get("error")) {
      toast.error("Error: " + params.get("error"));
    }
  }, []);

  // Load data on mount
  useEffect(() => {
    loadUserInfo();
    loadCampaigns();
  }, []);

  const loadUserInfo = async () => {
    try {
      const res = await fetch("/api/user-info");
      const data = await res.json();

      if (data.gmailConnected) {
        setGmailConnected(true);
      }

      if (data.userInfo) {
        setAboutMe(data.userInfo.about_me);
        setEmailMode(data.userInfo.email_mode || "text");
        setSelectedVoiceId(data.userInfo.selected_voice_id || "JBFqnCBsd6RMkjVDRZzb");
      } else {
        setShowOnboarding(true);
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

  const saveProfile = async () => {
    if (!aboutMe.trim()) {
      toast.error("Please tell us about yourself");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/user-info", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          about_me: aboutMe,
          email_mode: emailMode,
          selected_voice_id: selectedVoiceId
        }),
      });
      if (res.ok) {
        toast.success("Profile saved!");
        setShowOnboarding(false);
      } else {
        toast.error("Failed to save profile");
      }
    } catch (error) {
      toast.error("Error saving profile");
    }
    setLoading(false);
  };

  const createCampaign = async () => {
    if (!query.trim()) {
      toast.error("Please enter what you're looking for");
      return;
    }
    setCreatingCampaign(true);
    toast.info("Starting campaign... This may take a minute.");

    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, target_count: targetCount }),
      });
      const data = await res.json();

      if (res.ok && data.campaign) {
        toast.success("Campaign created! Starting engine...");
        setQuery("");
        // Redirect immediately to campaign page where the trigger will run
        window.location.href = `/campaign/${data.campaign.id}`;
      } else {
        toast.error(data.error || "Campaign failed");
        loadCampaigns(); // Refresh list if failed
      }
    } catch (error) {
      toast.error("Error creating campaign");
    }
    setCreatingCampaign(false);
  };

  // Onboarding screen
  if (showOnboarding) {
    return (
      <div className="min-h-screen p-8 max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Welcome to Zenith Catalyst</h1>
        <Card>
          <CardHeader>
            <CardTitle>Tell us about yourself</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-600">
              This info will be used to personalize outreach messages to your prospects.
            </p>
            <div className="relative">
              <Textarea
                placeholder="I'm a CS student at Stanford looking to connect with engineers in the AI space. I'm particularly interested in LLMs and would love to learn from people's experiences at top tech companies..."
                value={aboutMe}
                onChange={(e) => setAboutMe(e.target.value)}
                rows={6}
              />
              <div className="absolute bottom-2 right-2">
                <VoiceInputButton
                  onTranscript={(text) => setAboutMe((prev) => prev ? `${prev} ${text}` : text)}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t">
              <label className="text-sm text-gray-600 block">Email Mode</label>
              <div className="flex gap-2 p-1 bg-gray-100 rounded-lg w-fit">
                <button
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${emailMode === 'text'
                    ? 'bg-white shadow text-gray-900'
                    : 'text-gray-500 hover:text-gray-700'
                    }`}
                  onClick={() => setEmailMode('text')}
                >
                  Text Emails 📝
                </button>
                <button
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${emailMode === 'audio'
                    ? 'bg-white shadow text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                    }`}
                  onClick={() => setEmailMode('audio')}
                >
                  Audio Notes 🎧
                </button>
              </div>
              <p className="text-xs text-gray-500">
                {emailMode === 'text'
                  ? "Standard personalized text emails."
                  : "Sends an AI-generated audio note in your voice (with text transcript)."}
              </p>
            </div>

            {emailMode === 'audio' && (
              <div className="pt-2 animate-in fade-in slide-in-from-top-4 duration-300">
                <VoiceSelector
                  selectedVoiceId={selectedVoiceId}
                  onSelect={setSelectedVoiceId}
                />
              </div>
            )}

            <Button onClick={saveProfile} disabled={loading} className="w-full">
              {loading ? "Saving..." : "Save Profile"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">Zenith Catalyst</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowOnboarding(true)}>
            Edit Profile
          </Button>
          <NotificationBell />
          {gmailConnected && <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Gmail Active</Badge>}
          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              const supabase = createClient();
              await supabase.auth.signOut();
              window.location.href = "/login";
            }}
          >
            Logout
          </Button>
        </div>
      </div>

      {/* Gmail Warning */}
      {!gmailConnected && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-8 flex items-center justify-between">
          <div>
            <h3 className="text-orange-800 font-semibold">Gmail not connected</h3>
            <p className="text-orange-700 text-sm">To auto-send emails to prospects, you need to connect your Gmail account.</p>
          </div>
          <Button asChild variant="default" className="bg-orange-600 hover:bg-orange-700">
            <a href="/api/auth/gmail">Connect Gmail</a>
          </Button>
        </div>
      )}

      {/* New Campaign */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>New Campaign</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm text-gray-600 mb-1 block">What are you looking for?</label>
            <div className="flex gap-2">
              <Input
                placeholder="e.g., 4 Google interns in Bengaluru"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1"
              />
              <VoiceInputButton
                onTranscript={(text) => setQuery((prev) => prev ? `${prev} ${text}` : text)}
                disabled={creatingCampaign}
              />
            </div>
          </div>
          <div className="flex gap-4 items-end">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">How many?</label>
              <Input
                type="number"
                min={1}
                max={20}
                value={targetCount}
                onChange={(e) => setTargetCount(parseInt(e.target.value) || 5)}
                className="w-24"
              />
            </div>
            <Button onClick={createCampaign} disabled={creatingCampaign}>
              {creatingCampaign ? "Searching..." : "Find Prospects"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Campaigns List */}
      <h2 className="text-lg font-semibold mb-4">Your Campaigns</h2>
      {campaigns.length === 0 ? (
        <p className="text-gray-500">No campaigns yet. Create one above!</p>
      ) : (
        <div className="space-y-3">
          {campaigns.map((campaign) => (
            <Link key={campaign.id} href={`/campaign/${campaign.id}`}>
              <Card className="cursor-pointer hover:border-gray-400 transition-colors">
                <CardContent className="py-4 flex justify-between items-center">
                  <div>
                    <p className="font-medium">{campaign.query}</p>
                    <p className="text-sm text-gray-500">
                      Target: {campaign.target_count} prospects
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={campaign.status === "completed" ? "default" : "secondary"}>
                      {campaign.status}
                    </Badge>
                    <span className="text-gray-400">→</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
