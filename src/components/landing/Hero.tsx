"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowRight } from "lucide-react";

export function Hero() {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            // Hero Animation
            const tl = gsap.timeline();
            tl.from(".gsap-hero-stagger", {
                y: 100,
                opacity: 0,
                duration: 1.2,
                stagger: 0.1,
                ease: "power4.out",
            }).from(
                ".gsap-hero-vis",
                {
                    x: 50,
                    opacity: 0,
                    duration: 1.5,
                    ease: "power4.out",
                },
                "-=1"
            );

            // Parallax Effect on Blobs
            gsap.to(".hero-blob", {
                scrollTrigger: {
                    trigger: "body",
                    start: "top top",
                    end: "bottom top",
                    scrub: 1
                },
                y: 200
            });
        }, containerRef);

        return () => ctx.revert();
    }, []);

    return (
        <header ref={containerRef} className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
            {/* Dynamic Background Glows */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-gradient-to-br from-sea/5 to-transparent blur-[120px] rounded-full pointer-events-none hero-blob"></div>
            <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-gradient-to-tl from-ocean/5 to-transparent blur-[150px] rounded-full pointer-events-none hero-blob"></div>

            <div className="mx-auto max-w-[1400px] px-6 md:px-12 relative z-10">
                <div className="grid lg:grid-cols-12 gap-12 items-end">
                    {/* Left Column: Typography */}
                    <div className="lg:col-span-8">
                        <div className="flex items-center gap-4 mb-8 gsap-hero-stagger">
                            <span className="flex items-center justify-center w-2 h-2 rounded-full bg-leaf shadow-[0_0_10px_rgba(34,197,94,0.4)] animate-pulse"></span>
                            <span className="text-xs font-mono text-ink/60 uppercase tracking-[0.2em]">
                                Autonomous Outbound Orchestrator v1.0
                            </span>
                        </div>

                        <h1 className="text-5xl sm:text-7xl lg:text-9xl font-serif leading-[0.85] tracking-tight mb-8 text-ink gsap-hero-stagger">
                            The Assistant
                            <br />
                            We all wish <span className="text-sea">we had</span>.
                        </h1>

                        <p className="max-w-xl text-lg text-ink/60 leading-relaxed font-light mb-10 pl-1 border-l border-ink/10 gsap-hero-stagger">
                            And we're smarter. Catalyst ingests your resume and maps it
                            against their deep background—OSS activity, research papers, or
                            career moves—to draft outreach that builds instant rapport.
                        </p>

                        <div className="flex flex-wrap gap-6 items-center gsap-hero-stagger">
                            <button onClick={() => window.location.href = '/login'} className="group relative px-8 py-4 bg-ink text-white font-semibold rounded-lg overflow-hidden transition-transform active:scale-95 shadow-xl shadow-ink/10 cursor-pointer">
                                <span className="relative z-10 flex items-center gap-2">
                                    Start for $5
                                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                                </span>
                                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                            </button>
                            <div className="flex items-center gap-4 text-sm font-mono text-ink/40">
                                <span>// Deep Interaction Match</span>
                                <span className="w-1 h-1 bg-ink/20 rounded-full"></span>
                                <span>// Context Aware AI</span>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Abstract Visualization */}
                    <div className="lg:col-span-4 relative gsap-hero-vis">
                        <div className="glass-panel p-1 rounded-2xl relative group">
                            {/* Scanning Line */}
                            <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                                <div className="w-full h-1 bg-sea/50 shadow-[0_0_20px_rgba(13,148,136,0.4)] animate-scan"></div>
                            </div>

                            <div className="bg-white rounded-xl p-6 border border-ink/5 space-y-6 shadow-sm">
                                <div className="flex justify-between items-end border-b border-ink/5 pb-4">
                                    <div>
                                        <div className="text-[10px] uppercase tracking-widest text-ink/40 mb-1">
                                            Active Prospect
                                        </div>
                                        <div className="text-xl font-serif text-ink">
                                            Alex Chen (CTO)
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[10px] uppercase tracking-widest text-ink/40 mb-1">
                                            Match Score
                                        </div>
                                        <div className="text-2xl font-mono text-sea font-bold">
                                            98.2<span className="text-sm opacity-50">%</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    {/* Signal Items */}
                                    <div className="flex items-center gap-3 p-2 rounded hover:bg-ink/5 transition-colors cursor-crosshair group/item">
                                        <div className="w-1 h-8 bg-sea rounded-full"></div>
                                        <div className="flex-1">
                                            <div className="flex justify-between text-xs mb-1">
                                                <span className="text-ink group-hover/item:text-sea transition-colors font-medium">
                                                    OSS Footprint
                                                </span>
                                                <span className="text-sea font-mono">
                                                    Found (Top 1%)
                                                </span>
                                            </div>
                                            <div className="w-full bg-ink/5 h-1 rounded-full overflow-hidden">
                                                <div className="bg-sea h-full w-[100%]"></div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 p-2 rounded hover:bg-ink/5 transition-colors cursor-crosshair group/item">
                                        <div className="w-1 h-8 bg-sun rounded-full"></div>
                                        <div className="flex-1">
                                            <div className="flex justify-between text-xs mb-1">
                                                <span className="text-ink group-hover/item:text-sun transition-colors font-medium">
                                                    Research Overlap
                                                </span>
                                                <span className="text-sun font-mono">+4 Papers</span>
                                            </div>
                                            <div className="w-full bg-ink/5 h-1 rounded-full overflow-hidden">
                                                <div className="bg-sun h-full w-[80%]"></div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 p-2 rounded hover:bg-ink/5 transition-colors cursor-crosshair group/item">
                                        <div className="w-1 h-8 bg-coral rounded-full"></div>
                                        <div className="flex-1">
                                            <div className="flex justify-between text-xs mb-1">
                                                <span className="text-ink group-hover/item:text-coral transition-colors font-medium">
                                                    Common Ground
                                                </span>
                                                <span className="text-coral font-mono">High</span>
                                            </div>
                                            <div className="w-full bg-ink/5 h-1 rounded-full overflow-hidden">
                                                <div className="bg-coral h-full w-[95%]"></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-4 flex gap-2">
                                    <div className="h-1 flex-1 bg-ink/10 rounded-full animate-pulse"></div>
                                    <div className="h-1 flex-1 bg-ink/10 rounded-full"></div>
                                    <div className="h-1 flex-1 bg-ink/10 rounded-full"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
