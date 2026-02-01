"use client";

export function Marquee() {
    return (
        <div className="w-full bg-ink py-12 overflow-hidden relative z-20">
            <div className="flex gap-32 whitespace-nowrap animate-marquee select-none items-center">
                {/* Content Block 1 */}
                <div className="flex items-center gap-6 group cursor-default">
                    <span className="text-4xl font-serif italic text-white/40 group-hover:text-white transition-colors duration-500">
                        Autonomous Research
                    </span>
                    <span className="w-12 h-px bg-white/10 group-hover:bg-sea transition-colors duration-500"></span>
                    <span className="text-4xl font-display font-bold text-white tracking-tight">
                        Hyper-Personalized
                    </span>
                </div>

                {/* Content Block 2 */}
                <div className="flex items-center gap-6 group cursor-default">
                    <span className="text-4xl font-serif italic text-white/40 group-hover:text-white transition-colors duration-500">
                        Autonomous Research
                    </span>
                    <span className="w-12 h-px bg-white/10 group-hover:bg-sea transition-colors duration-500"></span>
                    <span className="text-4xl font-display font-bold text-white tracking-tight">
                        Hyper-Personalized
                    </span>
                </div>

                {/* Content Block 3 */}
                <div className="flex items-center gap-6 group cursor-default">
                    <span className="text-4xl font-serif italic text-white/40 group-hover:text-white transition-colors duration-500">
                        Autonomous Research
                    </span>
                    <span className="w-12 h-px bg-white/10 group-hover:bg-sea transition-colors duration-500"></span>
                    <span className="text-4xl font-display font-bold text-white tracking-tight">
                        Hyper-Personalized
                    </span>
                </div>

                {/* Content Block 4 */}
                <div className="flex items-center gap-6 group cursor-default">
                    <span className="text-4xl font-serif italic text-white/40 group-hover:text-white transition-colors duration-500">
                        Autonomous Research
                    </span>
                    <span className="w-12 h-px bg-white/10 group-hover:bg-sea transition-colors duration-500"></span>
                    <span className="text-4xl font-display font-bold text-white tracking-tight">
                        Hyper-Personalized
                    </span>
                </div>
            </div>
        </div>
    );
}
