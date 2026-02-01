"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function Insights() {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            // General Section Reveal
            const revealElements = gsap.utils.toArray(".gsap-reveal");
            revealElements.forEach((elem: any) => {
                gsap.to(elem, {
                    scrollTrigger: {
                        trigger: elem,
                        start: "top 85%",
                        toggleActions: "play none none reverse",
                    },
                    y: 0,
                    opacity: 1,
                    duration: 1,
                    ease: "power3.out",
                });
            });

            // Scale Effect for Graph Section
            gsap.to(".gsap-scale", {
                scrollTrigger: {
                    trigger: ".gsap-scale",
                    start: "top 80%",
                    end: "bottom 80%",
                    toggleActions: "play none none reverse",
                },
                scale: 1,
                opacity: 1,
                duration: 1.2,
                ease: "power3.out",
            });

            // Graph Bars Grow
            const bars = gsap.utils.toArray(".gsap-bar");
            bars.forEach((bar: any) => {
                gsap.to(bar, {
                    scrollTrigger: {
                        trigger: "#insights",
                        start: "top 60%",
                    },
                    height: bar.dataset.height,
                    duration: 1.5,
                    ease: "power4.out",
                });
            });
        }, containerRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            id="insights"
            ref={containerRef}
            className="py-32 relative bg-white border-y border-ink/5 overflow-hidden"
        >
            {/* Grid Background */}
            <div className="absolute inset-0 grid-bg opacity-[0.03] pointer-events-none"></div>

            <div className="mx-auto max-w-[1400px] px-6 md:px-12 relative z-10">
                <div className="grid lg:grid-cols-2 gap-20">
                    <div className="space-y-12 gsap-reveal">
                        <h2 className="text-5xl lg:text-8xl font-serif text-ink leading-[0.9]">
                            Outreach is only
                            <br />
                            <span className="text-outline">effective when</span>
                            <br />
                            <span className="italic text-sea">it scales.</span>
                        </h2>

                        <div className="grid grid-cols-2 gap-8 pt-8 border-t border-ink/10">
                            <div>
                                <div className="text-5xl font-mono text-ink mb-2">3.2x</div>
                                <div className="text-xs uppercase tracking-widest text-ink/40">
                                    Pipeline Growth
                                </div>
                            </div>
                            <div>
                                <div className="text-5xl font-mono text-ink mb-2">20h+</div>
                                <div className="text-xs uppercase tracking-widest text-ink/40">
                                    Saved Weekly
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Complex Graph Component */}
                    <div className="relative mt-12 lg:mt-0 gsap-scale">
                        <div className="glass-panel rounded-lg p-8 border-t border-l border-white shadow-2xl shadow-ink/5">
                            {/* Header */}
                            <div className="flex justify-between items-center mb-8">
                                <div className="flex gap-2">
                                    <div className="w-3 h-3 rounded-full bg-coral"></div>
                                    <div className="w-3 h-3 rounded-full bg-sun"></div>
                                    <div className="w-3 h-3 rounded-full bg-leaf"></div>
                                </div>
                                <div className="font-mono text-xs text-ink/30 uppercase tracking-widest">
                                    Live Pipeline Monitor
                                </div>
                            </div>

                            {/* Graph Area */}
                            <div className="relative h-64 w-full border-b border-ink/10 flex items-end justify-between gap-2 px-2 pb-px">
                                {/* Bars */}
                                <div
                                    className="w-full bg-sea/10 h-0 rounded-t relative group cursor-pointer hover:bg-sea/30 transition-all gsap-bar"
                                    data-height="40%"
                                >
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-ink font-bold text-[10px] py-1 px-2 border border-ink/10 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                        JAN
                                    </div>
                                </div>
                                <div
                                    className="w-full bg-sea/10 h-0 rounded-t relative group cursor-pointer hover:bg-sea/30 transition-all gsap-bar"
                                    data-height="55%"
                                >
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-ink font-bold text-[10px] py-1 px-2 border border-ink/10 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                        FEB
                                    </div>
                                </div>
                                <div
                                    className="w-full bg-sea/20 h-0 rounded-t relative group cursor-pointer hover:bg-sea/30 transition-all gsap-bar"
                                    data-height="45%"
                                >
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-ink font-bold text-[10px] py-1 px-2 border border-ink/10 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                        MAR
                                    </div>
                                </div>
                                <div
                                    className="w-full bg-sea/30 h-0 rounded-t relative group cursor-pointer hover:bg-sea/50 transition-all gsap-bar"
                                    data-height="70%"
                                >
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-ink font-bold text-[10px] py-1 px-2 border border-ink/10 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                        APR
                                    </div>
                                </div>
                                <div
                                    className="w-full bg-sea/50 h-0 rounded-t relative group cursor-pointer hover:bg-sea/80 transition-all shadow-[0_10px_30px_rgba(13,148,136,0.2)] gsap-bar"
                                    data-height="85%"
                                >
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-ink text-white text-[10px] py-1 px-2 border border-ink/10 shadow-lg opacity-100">
                                        MAY
                                    </div>
                                </div>
                                <div
                                    className="w-full bg-sea h-0 rounded-t relative group cursor-pointer shadow-[0_10px_40px_rgba(13,148,136,0.3)] gsap-bar"
                                    data-height="95%"
                                >
                                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-sea text-white font-bold text-[10px] py-1 px-2 rounded opacity-100">
                                        NOW
                                    </div>
                                </div>
                            </div>

                            {/* Legend */}
                            <div className="flex justify-between mt-6 text-xs text-ink/40 font-mono">
                                <span>
                                    Prospects Enriched:{" "}
                                    <span className="text-ink font-semibold">14,204</span>
                                </span>
                                <span>
                                    Response Rate:{" "}
                                    <span className="text-sea font-bold">18.4%</span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
