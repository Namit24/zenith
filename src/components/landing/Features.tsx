"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Search, Database, Share2 } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export function Features() {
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

            // Cards Stagger
            gsap.from(".gsap-card", {
                scrollTrigger: {
                    trigger: "#features",
                    start: "top 70%",
                },
                y: 100,
                opacity: 0,
                duration: 0.8,
                stagger: 0.1,
                ease: "back.out(1.7)",
            });
        }, containerRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            id="features"
            ref={containerRef}
            className="py-32 relative bg-ink text-white"
        >
            <div className="mx-auto max-w-[1400px] px-6 md:px-12">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-24 gap-6">
                    <div className="gsap-reveal">
                        <span className="text-sea font-mono text-xs uppercase tracking-[0.2em] mb-4 block">
                            Core Intelligence
                        </span>
                        <h2 className="text-5xl md:text-7xl font-serif text-white">
                            The Discovery Engine
                        </h2>
                    </div>
                    <p className="max-w-md text-white/50 text-sm leading-relaxed text-right md:text-left gsap-reveal">
                        We orchestrate high-level AI agents to build your pipeline. From
                        complex Google Dorks to verified emails, it's all automated.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/10 border border-white/10 shadow-lg shadow-black/50">
                    {/* Card 1 */}
                    <div className="group relative bg-white/5 p-10 md:p-14 hover:bg-white/10 transition-colors duration-500 overflow-hidden gsap-card">
                        <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:opacity-100 transition-opacity">
                            <Search className="w-12 h-12 text-sea" strokeWidth={1} />
                        </div>
                        <span className="font-mono text-xs text-sea mb-6 block">
                            01 / Identify
                        </span>
                        <h3 className="text-3xl font-serif text-white mb-4 group-hover:translate-x-2 transition-transform duration-300">
                            Intelligent Search
                        </h3>
                        <p className="text-white/60 text-sm leading-relaxed mb-8">
                            Our AI generates advanced Google Dorks to uncover specific
                            profiles across LinkedIn, Twitter, and GitHub that match your
                            exact criteria.
                        </p>
                        <div className="h-px w-full bg-gradient-to-r from-sea/0 via-sea to-sea/0 scale-x-0 group-hover:scale-x-100 transition-transform duration-700"></div>
                    </div>

                    {/* Card 2 */}
                    <div className="group relative bg-white/5 p-10 md:p-14 hover:bg-white/10 transition-colors duration-500 overflow-hidden gsap-card">
                        <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:opacity-100 transition-opacity">
                            <Database className="w-12 h-12 text-sun" strokeWidth={1} />
                        </div>
                        <span className="font-mono text-xs text-sun mb-6 block">
                            02 / Enrich
                        </span>
                        <h3 className="text-3xl font-serif text-white mb-4 group-hover:translate-x-2 transition-transform duration-300">
                            Deep Profile
                        </h3>
                        <p className="text-white/60 text-sm leading-relaxed mb-8">
                            We automatically cross-reference found profiles with Hunter.io to
                            find verified emails and aggregate social footprints.
                        </p>
                        <div className="h-px w-full bg-gradient-to-r from-sun/0 via-sun to-sun/0 scale-x-0 group-hover:scale-x-100 transition-transform duration-700"></div>
                    </div>

                    {/* Card 3 */}
                    <div className="group relative bg-white/5 p-10 md:p-14 hover:bg-white/10 transition-colors duration-500 overflow-hidden gsap-card">
                        <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:opacity-100 transition-opacity">
                            <Share2 className="w-12 h-12 text-ocean" strokeWidth={1} />
                        </div>
                        <span className="font-mono text-xs text-ocean mb-6 block">
                            03 / Engage
                        </span>
                        <h3 className="text-3xl font-serif text-white mb-4 group-hover:translate-x-2 transition-transform duration-300">
                            Bio-Link Engine
                        </h3>
                        <p className="text-white/60 text-sm leading-relaxed mb-8">
                            We use *your* resume and bio as the context. If they are a top
                            engineer, we highlight your tech edge. If they research, we talk
                            data.
                        </p>
                        <div className="h-px w-full bg-gradient-to-r from-ocean/0 via-ocean to-ocean/0 scale-x-0 group-hover:scale-x-100 transition-transform duration-700"></div>
                    </div>
                </div>
            </div>
        </section>
    );
}
