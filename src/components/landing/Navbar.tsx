"use client";

import Link from "next/link";
import Image from "next/image";

export function Navbar() {
    return (
        <nav className="fixed top-0 left-0 w-full z-40 border-b border-white/10 bg-ink/90 backdrop-blur-md transition-colors duration-300">
            <div className="mx-auto flex h-20 max-w-[1400px] items-center justify-between px-6 md:px-12">
                <Link href="#" className="group flex items-center gap-3">
                    <Image
                        src="/assets/catalyst_text.svg"
                        alt="Catalyst"
                        width={120}
                        height={32}
                        className="h-8 w-auto transition-opacity group-hover:opacity-80"
                        priority
                    />
                </Link>

                <div className="hidden md:flex items-center gap-8 text-xs uppercase tracking-[0.15em] font-medium text-white/60">
                    <Link href="#features" className="hover:text-white transition-colors">
                        Intelligence
                    </Link>
                    <Link href="#insights" className="hover:text-white transition-colors">
                        Data
                    </Link>
                    <Link href="#pricing" className="hover:text-white transition-colors">
                        Access
                    </Link>
                </div>

                <button className="relative overflow-hidden rounded-full border border-white/20 bg-white text-ink px-6 py-2 text-xs font-semibold uppercase tracking-wider transition-all hover:bg-white/90 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)] cursor-pointer">
                    <span className="relative z-10">Get Access</span>
                </button>
            </div>
        </nav>
    );
}
