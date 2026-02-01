import { DiamondGraphIcon, CheckSquareIcon, FlowTreeIcon } from "./Icons";

interface CampaignStatsProps {
    targetCount: number;
    prospectsCount: number;
    status: string;
    verifiedCount: number;
    repliedCount: number;
}

export function CampaignStats({ targetCount, prospectsCount, status, verifiedCount, repliedCount }: CampaignStatsProps) {
    const progress = Math.min(100, Math.round((prospectsCount / (targetCount || 1)) * 100));

    // Derived status text
    const statusText = status === 'completed' ? 'Completed' :
        status === 'running' ? 'Active Run' :
            status === 'failed' ? 'Halted' : 'Pending';

    const statusSubtext = status === 'completed' ? 'Ready for next phase' :
        status === 'running' ? 'Processing targets...' :
            'Waiting to start';

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Total Targets */}
            <div className="relative overflow-hidden rounded-2xl bg-glass-gradient border border-white shadow-glass p-6 group hover:shadow-lg transition-all duration-300">
                <div className="absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br from-stone-100 to-stone-200 rounded-full blur-xl opacity-60"></div>
                <div className="flex justify-between items-start relative z-10">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">Total Targets</p>
                        <p className="text-4xl font-serif text-stone-900">{prospectsCount}</p>
                    </div>
                    <div className="w-12 h-12 relative transform transition-transform group-hover:scale-110 duration-500">
                        <DiamondGraphIcon />
                    </div>
                </div>
                <div className="mt-4 flex items-center gap-2">
                    <div className="h-1.5 w-full bg-stone-200 rounded-full overflow-hidden">
                        <div className="h-full bg-stone-800 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
                    </div>
                    <span className="text-xs font-bold text-stone-600">{progress}%</span>
                </div>
            </div>

            {/* Card 2: Campaign Status */}
            <div className="relative overflow-hidden rounded-2xl bg-glass-gradient border border-white shadow-glass p-6 group hover:shadow-lg transition-all duration-300">
                <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-gradient-to-tr from-stone-200 to-white rounded-full blur-2xl opacity-50"></div>
                <div className="flex justify-between items-start relative z-10">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">Campaign Status</p>
                        <p className="text-2xl font-bold text-stone-900">{statusText}</p>
                        <p className="text-xs text-stone-500 mt-1">{statusSubtext}</p>
                    </div>
                    <div className="w-12 h-12 relative transform transition-transform group-hover:scale-110 duration-500">
                        <CheckSquareIcon />
                    </div>
                </div>
            </div>

            {/* Card 3: Outreach / Verification */}
            <div className="relative overflow-hidden rounded-2xl bg-glass-gradient border border-white shadow-glass p-6 group hover:shadow-lg transition-all duration-300">
                <div className="absolute left-0 bottom-0 w-full h-1/2 bg-gradient-to-t from-stone-100/50 to-transparent"></div>
                <div className="flex justify-between items-start relative z-10">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-1">Outreach</p>
                        <p className="text-4xl font-serif text-stone-900">
                            {verifiedCount}<span className="text-lg text-stone-400 font-sans ml-1">verified</span>
                        </p>
                    </div>
                    <div className="w-12 h-12 relative transform transition-transform group-hover:scale-110 duration-500">
                        <FlowTreeIcon />
                    </div>
                </div>
                <div className="mt-4 flex gap-2">
                    <span className="inline-flex items-center rounded-md bg-white border border-stone-200 px-2 py-1 text-[10px] font-bold text-stone-600 shadow-sm">
                        {verifiedCount > 0 ? `${verifiedCount} Ready` : 'No data'}
                    </span>
                    <span className="inline-flex items-center rounded-md bg-stone-900 border border-stone-900 px-2 py-1 text-[10px] font-bold text-white shadow-sm">
                        {repliedCount} Replied
                    </span>
                </div>
            </div>
        </div>
    );
}
