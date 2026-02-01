"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { VoiceInputButton } from "@/components/VoiceInputButton";
import { VoiceSelector } from "@/components/VoiceSelector";
import { Save, FileText, Headphones, Mail, CheckCircle2, Circle, ArrowRight, LogOut, Unlink } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface OnboardingStatus {
    hasProfile: boolean;
    gmailConnected: boolean;
}

export function SettingsForm() {
    const [loading, setLoading] = useState(false);
    const [aboutMe, setAboutMe] = useState("");
    const [emailMode, setEmailMode] = useState("text");
    const [selectedVoiceId, setSelectedVoiceId] = useState("JBFqnCBsd6RMkjVDRZzb");
    const [gmailConnected, setGmailConnected] = useState(false);
    const [isOnboarding, setIsOnboarding] = useState(true);
    const [connectingGmail, setConnectingGmail] = useState(false);
    const [disconnectingGmail, setDisconnectingGmail] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() => {
        loadUserInfo();
    }, []);

    const loadUserInfo = async () => {
        try {
            const res = await fetch("/api/user-info");
            if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
            const data = await res.json();
            const hasProfile = !!(data.userInfo?.about_me);
            const gmailStatus = data.gmailConnected || false;
            
            if (data.userInfo) {
                setAboutMe(data.userInfo.about_me || "");
                setEmailMode(data.userInfo.email_mode || "text");
                setSelectedVoiceId(data.userInfo.selected_voice_id || "JBFqnCBsd6RMkjVDRZzb");
            }
            setGmailConnected(gmailStatus);
            // User is onboarding if they don't have profile OR gmail
            setIsOnboarding(!hasProfile || !gmailStatus);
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
                // Re-check status after saving
                await loadUserInfo();
            } else {
                toast.error("Failed to save profile");
            }
        } catch (error) {
            toast.error("Error saving profile");
        }
        setLoading(false);
    };

    const connectGmail = () => {
        setConnectingGmail(true);
        // Redirect to Gmail OAuth flow
        window.location.href = "/api/auth/gmail";
    };

    const disconnectGmail = async () => {
        if (!confirm("Are you sure you want to disconnect Gmail? You won't be able to send or receive emails.")) {
            return;
        }
        setDisconnectingGmail(true);
        try {
            const res = await fetch("/api/auth/gmail/disconnect", { method: "POST" });
            if (res.ok) {
                toast.success("Gmail disconnected");
                setGmailConnected(false);
                await loadUserInfo();
            } else {
                toast.error("Failed to disconnect Gmail");
            }
        } catch (error) {
            toast.error("Failed to disconnect Gmail");
        }
        setDisconnectingGmail(false);
    };

    const handleLogout = async () => {
        setLoggingOut(true);
        try {
            const supabase = createClient();
            await supabase.auth.signOut();
            window.location.href = "/";
        } catch (error) {
            toast.error("Failed to logout");
            setLoggingOut(false);
        }
    };

    const enterDashboard = () => {
        window.location.href = "/dashboard";
    };

    const profileComplete = aboutMe.trim().length > 0;
    const canEnterApp = profileComplete && gmailConnected;

    return (
        <div className="glass-panel p-8 rounded-2xl max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            
            {/* Onboarding Progress Indicator */}
            {isOnboarding && (
                <div className="border border-sea/20 bg-sea/5 rounded-xl p-6 space-y-4">
                    <h3 className="text-lg font-semibold text-ink flex items-center gap-2">
                        <span className="text-2xl"></span> Complete Setup to Get Started
                    </h3>
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-3">
                            {profileComplete ? (
                                <CheckCircle2 className="w-5 h-5 text-sea" />
                            ) : (
                                <Circle className="w-5 h-5 text-ink/30" />
                            )}
                            <span className={profileComplete ? "text-ink" : "text-ink/50"}>
                                Enter your context & preferences
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            {gmailConnected ? (
                                <CheckCircle2 className="w-5 h-5 text-sea" />
                            ) : (
                                <Circle className="w-5 h-5 text-ink/30" />
                            )}
                            <span className={gmailConnected ? "text-ink" : "text-ink/50"}>
                                Connect Gmail for sending & receiving emails
                            </span>
                        </div>
                    </div>
                    {canEnterApp && (
                        <Button 
                            onClick={enterDashboard} 
                            className="w-full bg-sea hover:bg-sea/90 text-white mt-4"
                            size="lg"
                        >
                            Enter Dashboard <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                    )}
                </div>
            )}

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

                {/* Gmail Connection Section */}
                <div className="space-y-4 pt-6 border-t border-ink/5">
                    <label className="text-base text-ink/70 font-semibold uppercase tracking-wider text-xs">Email Integration</label>
                    
                    {gmailConnected ? (
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 p-4 bg-sea/5 border border-sea/20 rounded-lg">
                                <CheckCircle2 className="w-5 h-5 text-sea" />
                                <div className="flex-1">
                                    <p className="font-medium text-ink">Gmail Connected</p>
                                    <p className="text-sm text-ink/50">Your Gmail account is linked for sending and receiving emails.</p>
                                </div>
                            </div>
                            <Button
                                onClick={disconnectGmail}
                                disabled={disconnectingGmail}
                                variant="outline"
                                className="w-full border-2 border-ink/10 hover:border-red-400 hover:bg-red-50 hover:text-red-600 transition-all"
                            >
                                {disconnectingGmail ? (
                                    "Disconnecting..."
                                ) : (
                                    <>
                                        <Unlink className="w-4 h-4 mr-2" />
                                        Disconnect Gmail
                                    </>
                                )}
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            <p className="text-sm text-ink/50">
                                Connect your Gmail to enable Catalyst to send personalized outreach and monitor replies.
                            </p>
                            <Button
                                onClick={connectGmail}
                                disabled={connectingGmail || !profileComplete}
                                variant="outline"
                                className="w-full border-2 border-ink/10 hover:border-sea hover:bg-sea/5 transition-all py-6"
                                size="lg"
                            >
                                {connectingGmail ? (
                                    "Connecting..."
                                ) : (
                                    <>
                                        <Mail className="w-5 h-5 mr-3" />
                                        Connect Gmail Account
                                    </>
                                )}
                            </Button>
                            {!profileComplete && (
                                <p className="text-xs text-amber-600">
                                    ⚠️ Save your profile first before connecting Gmail.
                                </p>
                            )}
                        </div>
                    )}
                </div>

                <div className="pt-6 flex justify-end">
                    <Button onClick={saveProfile} disabled={loading} className="bg-ink hover:bg-sea text-white transition-colors" size="lg">
                        {loading ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Changes</>}
                    </Button>
                </div>

                {/* Logout Section */}
                <div className="space-y-4 pt-6 border-t border-ink/5">
                    <label className="text-base text-ink/70 font-semibold uppercase tracking-wider text-xs">Account</label>
                    <Button
                        onClick={handleLogout}
                        disabled={loggingOut}
                        variant="outline"
                        className="w-full border-2 border-ink/10 hover:border-red-400 hover:bg-red-50 hover:text-red-600 transition-all"
                    >
                        {loggingOut ? (
                            "Logging out..."
                        ) : (
                            <>
                                <LogOut className="w-4 h-4 mr-2" />
                                Logout
                            </>
                        )}
                    </Button>
                    <p className="text-sm text-ink/40">
                        Sign out of your account. You will be redirected to the landing page.
                    </p>
                </div>
            </div>
        </div>
    );
}
