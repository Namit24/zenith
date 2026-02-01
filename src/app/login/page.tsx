"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight } from "lucide-react";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isSignUp, setIsSignUp] = useState(false);
    const [loading, setLoading] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.to(".gsap-fade-in", {
                y: 0,
                opacity: 1,
                duration: 0.8,
                stagger: 0.1,
                ease: "power2.out"
            });
        }, containerRef);
        return () => ctx.revert();
    }, []);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const supabase = createClient();

        try {
            if (isSignUp) {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                });
                if (error) throw error;
                toast.success("Check your email to confirm your account!");
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                window.location.href = "/dashboard";
            }
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Authentication failed";
            toast.error(message);
        }

        setLoading(false);
    };

    return (
        <div ref={containerRef} className="bg-paper text-ink font-display antialiased selection:bg-ink selection:text-white h-screen flex flex-col items-center justify-center relative overflow-hidden">

            {/* Noise Overlay */}
            <div className="grain"></div>

            {/* Global Grid Lines */}
            <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.05] flex justify-between px-6 md:px-12 max-w-[1400px] mx-auto">
                <div className="w-px h-full bg-ink"></div>
                <div className="w-px h-full bg-ink hidden md:block"></div>
                <div className="w-px h-full bg-ink hidden lg:block"></div>
                <div className="w-px h-full bg-ink hidden md:block"></div>
                <div className="w-px h-full bg-ink"></div>
            </div>

            {/* Background Blob */}
            <div className="absolute w-[800px] h-[800px] bg-gradient-to-tr from-sea/10 to-transparent blur-[120px] rounded-full pointer-events-none animate-pulse z-0"></div>

            {/* Main Card */}
            <main className="w-full max-w-lg px-6 relative z-10">

                {/* Header */}
                <div className="text-center mb-8 space-y-2 gsap-fade-in opacity-0 translate-y-5">
                    <div className="inline-flex items-center gap-3 justify-center mb-6">
                        <Image src="/assets/catalyst_text.svg" alt="Catalyst" width={150} height={40} className="h-12 w-auto [filter:invert(1)]" priority />
                    </div>
                    <h1 className="text-3xl font-serif text-ink">Welcome back.</h1>
                    <p className="text-ink/60">{isSignUp ? "Create credentials to access the terminal." : "Enter your credentials to access the terminal."}</p>
                </div>

                {/* Login Form */}
                <div className="glass-panel p-8 rounded-2xl gsap-fade-in opacity-0 translate-y-5 relative group">
                    {/* Subtle border glow on hover */}
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-sea/30 to-ocean/30 rounded-2xl opacity-0 group-hover:opacity-30 transition-opacity duration-500 blur-md pointer-events-none"></div>

                    <form className="space-y-5 relative z-10" onSubmit={handleAuth}>

                        <div className="space-y-1.5">
                            <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-ink/60">Email Address</label>
                            <input
                                type="email"
                                id="email"
                                className="w-full px-4 py-3 rounded-lg text-ink placeholder:text-ink/20 bg-white/40 backdrop-blur-sm border border-ink/10 focus:bg-white/90 focus:border-sea focus:ring-4 focus:ring-sea/10 outline-none transition-all"
                                placeholder="name@company.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex justify-between items-center">
                                <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-ink/60">Password</label>
                                {!isSignUp && <Link href="#" className="text-xs text-sea hover:text-ink transition-colors">Forgot password?</Link>}
                            </div>
                            <input
                                type="password"
                                id="password"
                                className="w-full px-4 py-3 rounded-lg text-ink placeholder:text-ink/20 bg-white/40 backdrop-blur-sm border border-ink/10 focus:bg-white/90 focus:border-sea focus:ring-4 focus:ring-sea/10 outline-none transition-all"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                        </div>

                        <button type="submit" className="w-full bg-ink text-white py-3.5 rounded-lg text-sm font-semibold hover:bg-sea transition-all shadow-lg hover:shadow-sea/20 flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed" disabled={loading}>
                            <span>{loading ? "Processing..." : isSignUp ? "Create Account" : "Authenticate"}</span>
                            {!loading && <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />}
                        </button>

                    </form>

                    <div className="mt-6 pt-6 border-t border-ink/5 text-center">
                        <p className="text-sm text-ink/60">
                            {isSignUp ? "Already have an account? " : "Don't have an account? "}
                            <button onClick={() => setIsSignUp(!isSignUp)} className="text-ink font-semibold hover:text-sea transition-colors cursor-pointer">
                                {isSignUp ? "Sign in" : "Sign up"}
                            </button>
                        </p>
                    </div>
                </div>

                <div className="mt-8 text-center text-[10px] font-mono text-ink/30 uppercase tracking-widest gsap-fade-in opacity-0 translate-y-5">
                    Secured by Catalyst
                </div>

            </main>
        </div>
    );
}
