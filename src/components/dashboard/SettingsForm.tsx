"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { VoiceInputButton } from "@/components/VoiceInputButton";
import { VoiceSelector } from "@/components/VoiceSelector";
import { Save, FileText, Headphones } from "lucide-react";

export function SettingsForm() {
    const [loading, setLoading] = useState(false);
    const [aboutMe, setAboutMe] = useState("");
    const [emailMode, setEmailMode] = useState("text");
    const [selectedVoiceId, setSelectedVoiceId] = useState("JBFqnCBsd6RMkjVDRZzb");

    useEffect(() => {
        loadUserInfo();
    }, []);

    const loadUserInfo = async () => {
        try {
            const res = await fetch("/api/user-info");
            if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
            const data = await res.json();
            if (data.userInfo) {
                setAboutMe(data.userInfo.about_me);
                setEmailMode(data.userInfo.email_mode || "text");
                setSelectedVoiceId(data.userInfo.selected_voice_id || "JBFqnCBsd6RMkjVDRZzb");
            }
        } catch (error) {
            console.error("Failed to load user info:", error);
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
            } else {
                toast.error("Failed to save profile");
            }
        } catch (error) {
            toast.error("Error saving profile");
        }
        setLoading(false);
    };

    return (
        <div className="glass-panel p-8 rounded-2xl max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h2 className="text-3xl font-serif text-ink mb-2">Your Context</h2>
                <p className="text-base text-ink/50">Used by agents to personalize outreach. Be specific.</p>
            </div>

            <div className="space-y-6">
                <div className="relative group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-sea/20 to-ocean/20 rounded-xl opacity-0 group-hover:opacity-35 transition-opacity duration-500 blur-sm pointer-events-none"></div>
                    <div className="relative bg-white/50 rounded-lg overflow-hidden border border-ink/5">
                        <Textarea
                            placeholder="I'm a CS student at Stanford looking to connect with engineers in the AI space. I'm particularly interested in LLMs..."
                            value={aboutMe}
                            onChange={(e) => setAboutMe(e.target.value)}
                            rows={8}
                            className="bg-transparent border-0 focus:ring-0 resize-none resize-y glass-input min-h-[200px] text-lg leading-relaxed pt-4 pl-4"
                        />
                        <div className="absolute bottom-4 right-4">
                            <VoiceInputButton
                                onTranscript={(text) => setAboutMe((prev) => prev ? `${prev} ${text}` : text)}
                                disabled={loading}
                            />
                        </div>
                    </div>
                </div>

                <div className="space-y-4 pt-6 border-t border-ink/5">
                    <label className="text-base text-ink/70 font-semibold uppercase tracking-wider text-xs">Email Mode</label>
                    <div className="flex gap-3 p-1.5 bg-ink/5 rounded-lg w-fit">
                        <button
                            className={`px-6 py-3 rounded-md text-base font-medium transition-all flex items-center gap-2 ${emailMode === 'text'
                                ? 'bg-white shadow-sm text-ink'
                                : 'text-ink/40 hover:text-ink/60'
                                }`}
                            onClick={() => setEmailMode('text')}
                        >
                            Text Emails <FileText className="w-4 h-4" />
                        </button>
                        <button
                            className={`px-6 py-3 rounded-md text-base font-medium transition-all flex items-center gap-2 ${emailMode === 'audio'
                                ? 'bg-white shadow-sm text-sea'
                                : 'text-ink/40 hover:text-ink/60'
                                }`}
                            onClick={() => setEmailMode('audio')}
                        >
                            Audio Notes <Headphones className="w-4 h-4" />
                        </button>
                    </div>
                    <p className="text-sm text-ink/40">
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

                <div className="pt-6 flex justify-end">
                    <Button onClick={saveProfile} disabled={loading} className="bg-ink hover:bg-sea text-white transition-colors" size="lg">
                        {loading ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Changes</>}
                    </Button>
                </div>
            </div>
        </div>
    );
}
