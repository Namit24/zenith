"use client";

import Link from "next/link";
import Image from "next/image";

export function Footer() {
    return (
        <footer className="border-t border-white/5 bg-ink py-20 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

            <div className="mx-auto max-w-[1400px] px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-8">
                <div className="flex flex-col gap-4 text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start gap-3">
                        <Image
                            src="/assets/catalyst_text.svg"
                            alt="Catalyst"
                            width={100}
                            height={24}
                            className="h-6 w-auto"
                        />
                    </div>
                    <p className="text-white/30 text-xs">
                        © 2026 Catalyst. Autonomous Outbound.
                    </p>
                </div>

                <div className="flex gap-8">
                    <Link
                        href="#"
                        className="text-white/40 hover:text-sea text-sm transition-colors"
                    >
                        Twitter
                    </Link>
                    <Link
                        href="#"
                        className="text-white/40 hover:text-sea text-sm transition-colors"
                    >
                        LinkedIn
                    </Link>
                    <Link
                        href="#"
                        className="text-white/40 hover:text-sea text-sm transition-colors"
                    >
                        Manifesto
                    </Link>
                </div>
            </div>

            {/* Big Background Text */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/3 text-[20vw] leading-none font-serif text-white/[0.05] pointer-events-none whitespace-nowrap select-none">
                CATALYST
            </div>
        </footer>
    );
}
