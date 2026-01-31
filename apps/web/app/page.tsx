import Link from "next/link";

export default function Home() {
    return (
        <main className="min-h-screen flex flex-col items-center justify-center p-8">
            <div className="text-center space-y-6">
                <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                    Zenith Catalyst
                </h1>
                <p className="text-xl text-gray-400 max-w-md">
                    Autonomous AI Agent for Outbound Sales
                </p>
                <div className="flex gap-4 justify-center mt-8">
                    <Link
                        href="/campaigns"
                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-medium transition-colors"
                    >
                        View Campaigns
                    </Link>
                    <Link
                        href="/campaigns/new"
                        className="px-6 py-3 border border-gray-700 hover:border-gray-600 rounded-lg font-medium transition-colors"
                    >
                        New Campaign
                    </Link>
                </div>
            </div>
        </main>
    );
}
