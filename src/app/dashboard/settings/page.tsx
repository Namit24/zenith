"use client";

import { SettingsForm } from "@/components/dashboard/SettingsForm";
import gsap from "gsap";
import { useEffect, useRef } from "react";

export default function SettingsPage() {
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

    return (
        <div ref={containerRef} className="w-full max-w-[800px] space-y-8 my-auto">
            <div className="text-center mb-10 space-y-4">
                <h1 className="text-6xl font-serif text-ink gsap-fade-in opacity-0 translate-y-5">
                    Personalize your <span className="text-sea italic">proxy</span>.
                </h1>
            </div>

            <div className="gsap-fade-in opacity-0 translate-y-5">
                <SettingsForm />
            </div>
        </div>
    );
}
