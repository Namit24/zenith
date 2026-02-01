import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Bell } from "lucide-react";
import { useEffect, useState } from "react";

interface UserInfo {
    full_name: string;
    email: string;
    plan?: string;
}

export function CampaignHeader() {
    const [user, setUser] = useState<UserInfo | null>(null);

    useEffect(() => {
        // Fetch user info for the header
        fetch('/api/user-info')
            .then(res => res.ok ? res.json() : null)
            .then(data => {
                if (data?.userInfo) {
                    // Fallback or use real data
                    setUser({
                        full_name: "Active User", // We might need to add full_name to the schema if not present
                        email: "user@example.com",
                        plan: "Pro Plan",
                        ...data.userInfo
                    });
                }
            })
            .catch(err => console.error("Header fetch error", err));
    }, []);

    return (
        <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-primary backdrop-blur-md px-6 py-3 shadow-sm">
            <div className="mx-auto flex max-w-[1200px] items-center justify-between">
                <div className="flex items-center gap-3">
                    <Link href="/dashboard">
                        <Image src="/assets/catalyst_text.svg" alt="Catalyst" width={100} height={24} className="h-8 w-auto brightness-0 invert" />
                    </Link>
                </div>
                <div className="flex items-center gap-6">
                    <button className="flex items-center gap-2 text-sm font-medium text-white/60 hover:text-white transition-colors">
                        <Bell className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-3 pl-6 border-l border-white/20">
                        <div className="text-right hidden sm:block">
                            <p className="text-xs font-bold text-white">{user?.full_name || "Agent Operator"}</p>
                            <p className="text-[10px] text-white/60 font-medium">{user?.plan || "Pro Plan"}</p>
                        </div>
                        <div className="h-9 w-9 overflow-hidden rounded-full border border-white/10 shadow-md ring-1 ring-white/20 relative bg-white/10">
                            {/* Placeholder avatar if no image */}
                            <div className="absolute inset-0 flex items-center justify-center text-white/40 text-xs font-bold">
                                {user?.full_name ? user.full_name[0] : "A"}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
