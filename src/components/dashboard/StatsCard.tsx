"use client";

interface StatsCardProps {
    title: string;
    description: string;
    primaryValue: string;
    secondaryValue?: string;
    accentColor: "sea" | "sun" | "ocean" | "coral" | "leaf";
    children?: React.ReactNode;
}

export function StatsCard({ title, description, primaryValue, secondaryValue, accentColor, children }: StatsCardProps) {
    const colorClasses = {
        sea: "from-sea/20 to-sea/5 text-sea",
        sun: "from-sun/20 to-sun/5 text-sun",
        ocean: "from-ocean/20 to-ocean/5 text-ocean",
        coral: "from-coral/20 to-coral/5 text-coral",
        leaf: "from-leaf/20 to-leaf/5 text-leaf",
    };

    const bgClass = colorClasses[accentColor] || colorClasses.sea;

    return (
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
            {/* Background glow */}
            <div className={`absolute -right-10 -top-10 w-40 h-40 bg-gradient-to-br ${bgClass} blur-[60px] opacity-50`}></div>

            <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className="text-sm font-mono text-ink/50 uppercase tracking-widest mb-1">{title}</h3>
                        <p className="text-xs text-ink/40">{description}</p>
                    </div>
                    {secondaryValue && (
                        <div className={`text-xs font-mono px-2 py-1 rounded bg-white/50 border border-ink/5 ${bgClass.split(" ")[2]}`}>
                            {secondaryValue}
                        </div>
                    )}
                </div>

                <div className="flex items-end gap-2 mb-6">
                    <span className="text-5xl font-serif text-ink">{primaryValue}</span>
                </div>

                {/* Custom Content Area (Graph/Bars) */}
                <div className="w-full">
                    {children}
                </div>
            </div>
        </div>
    );
}
