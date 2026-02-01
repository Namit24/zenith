"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function Pricing() {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            // Pricing Cards Stagger
            gsap.from(".gsap-price-card", {
                scrollTrigger: {
                    trigger: "#pricing",
                    start: "top 70%",
                },
                y: 50,
                opacity: 0,
                duration: 0.8,
                stagger: 0.1,
                ease: "power2.out",
            });
        }, containerRef);

        return () => ctx.revert();
    }, []);

    return (
        <section id="pricing" ref={containerRef} className="py-32 relative bg-ink text-white">
            <div className="mx-auto max-w-[1400px] px-6 md:px-12">
                <div className="mb-20 text-center gsap-reveal">
                    <h2 className="text-6xl font-serif text-white mb-6">
                        Price Protocol
                    </h2>
                    <p className="text-white/70">Fair pricing. No bloat.</p>
                </div>

                <div className="space-y-4">
                    {/* Table Header */}
                    <div className="grid grid-cols-12 text-xs uppercase tracking-widest text-white/50 border-b border-white/20 pb-4 px-4 gsap-reveal">
                        <div className="col-span-4 md:col-span-3">Tier</div>
                        <div className="col-span-4 md:col-span-6">Capabilities</div>
                        <div className="col-span-4 md:col-span-3 text-right">
                            Investment
                        </div>
                    </div>

                    {/* Row 1 */}
                    <div className="grid grid-cols-12 items-center p-6 border border-white/10 bg-white/5 rounded-lg shadow-black/20 gsap-price-card opacity-50">
                        <div className="col-span-4 md:col-span-3">
                            <h3 className="text-2xl font-serif text-white">Clay.com</h3>
                            <span className="text-xs text-white/40 mt-1 block">
                                The "Standard" Option
                            </span>
                        </div>
                        <div className="col-span-8 md:col-span-6 text-sm text-white/60 space-y-1">
                            <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-white/20 rounded-full"></span>{" "}
                                Expensive credits
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-white/20 rounded-full"></span>{" "}
                                Manual workflow building
                            </div>
                        </div>
                        <div className="col-span-12 md:col-span-3 mt-4 md:mt-0 text-right flex items-center justify-end gap-4">
                            <span className="text-2xl font-mono text-white/50">
                                $40<span className="text-xs text-white/30">/mo</span>
                            </span>
                        </div>
                    </div>

                    {/* Row 2 (Highlighted - Metallic White Pop) */}
                    <div onClick={() => window.location.href = '/login'} className="group grid grid-cols-12 items-center p-6 border border-white/20 bg-white text-ink relative overflow-hidden rounded-lg cursor-pointer hover:scale-[1.01] shadow-[0_0_40px_rgba(255,255,255,0.15)] gsap-price-card">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-sea"></div>
                        <div className="col-span-4 md:col-span-3">
                            <h3 className="text-2xl font-serif text-ink">Catalyst Pro</h3>
                            <span className="text-xs text-sea mt-1 block uppercase tracking-wider font-bold">
                                Unbeatable Value
                            </span>
                        </div>
                        <div className="col-span-8 md:col-span-6 text-sm text-ink/80 space-y-1">
                            <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-sea rounded-full"></span>{" "}
                                <b>Unlimited</b> Bio-Link Agents
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-sea rounded-full"></span>{" "}
                                Auto-Common Ground Finding
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-sea rounded-full"></span>{" "}
                                Resume Integration
                            </div>
                        </div>
                        <div className="col-span-12 md:col-span-3 mt-4 md:mt-0 text-right flex items-center justify-end gap-4">
                            <span className="text-2xl font-mono text-sea">
                                $5<span className="text-xs text-sea/50">/mo</span>
                            </span>
                            <span className="opacity-100 text-sea">→</span>
                        </div>
                    </div>

                    {/* Row 3 */}
                    <div className="grid grid-cols-12 items-center p-6 border border-white/10 bg-white/5 rounded-lg shadow-black/20 gsap-price-card opacity-50">
                        <div className="col-span-4 md:col-span-3">
                            <h3 className="text-2xl font-serif text-white">Enterprise</h3>
                            <span className="text-xs text-white/40 mt-1 block">
                                Custom Solutions
                            </span>
                        </div>
                        <div className="col-span-8 md:col-span-6 text-sm text-white/60 space-y-1">
                            <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-white/20 rounded-full"></span>{" "}
                                Resume-to-Outreach Fine-tuning
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-white/20 rounded-full"></span>{" "}
                                Dedicated Infrastructure
                            </div>
                        </div>
                        <div className="col-span-12 md:col-span-3 mt-4 md:mt-0 text-right flex items-center justify-end gap-4">
                            <span className="text-2xl font-mono text-white">Custom</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
