"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, Check, Copy } from "lucide-react";

type Tab = "npm" | "python";

// Reusable CodeBlock component with copy functionality
function CodeBlock({ code, language }: { code: string; language?: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = useCallback(async () => {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }, [code]);

    return (
        <div className="relative group">
            <button
                onClick={handleCopy}
                className="absolute top-3 right-3 p-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/10 text-white/50 hover:text-white transition-all opacity-0 group-hover:opacity-100 z-10"
                title="Copy to clipboard"
            >
                {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
            </button>
            <pre className="bg-[#0d0d0d] border border-white/10 rounded-xl p-4 pr-14 overflow-x-auto">
                <code className="text-sm text-white/90 font-mono">{code}</code>
            </pre>
            {language && (
                <span className="absolute bottom-3 right-3 text-[10px] uppercase tracking-wider text-white/30 font-mono">
                    {language}
                </span>
            )}
        </div>
    );
}

// Inline code block for API references
function ApiBlock({ title, description, code, note }: { title: string; description: string; code: string; note?: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = useCallback(async () => {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }, [code]);

    return (
        <div className="bg-white/[0.02] border border-white/10 rounded-xl p-6 hover:border-white/20 transition-colors">
            <h3 className="text-lg font-mono mb-2 text-sea">{title}</h3>
            <p className="text-white/60 text-sm mb-4">
                {description}
                {note && <span className="text-amber-400 ml-1">{note}</span>}
            </p>
            <div className="relative group">
                <button
                    onClick={handleCopy}
                    className="absolute top-2 right-2 p-1.5 rounded-md bg-white/5 hover:bg-white/15 text-white/40 hover:text-white transition-all opacity-0 group-hover:opacity-100 z-10"
                    title="Copy to clipboard"
                >
                    {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <pre className="bg-black/40 rounded-lg p-3 pr-10 overflow-x-auto text-[13px]">
                    <code className="text-white/80 font-mono">{code}</code>
                </pre>
            </div>
        </div>
    );
}

export default function DocsPage() {
    const [activeTab, setActiveTab] = useState<Tab>("npm");

    return (
        <div className="min-h-screen bg-ink text-white">
            {/* Navbar */}
            <nav className="fixed top-0 left-0 w-full z-40 border-b border-white/10 bg-ink/95 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6">
                    <Link href="/" className="group flex items-center gap-3">
                        <Image
                            src="/assets/catalyst_text.svg"
                            alt="Catalyst"
                            width={100}
                            height={28}
                            className="h-7 w-auto transition-opacity group-hover:opacity-80"
                            priority
                        />
                        <span className="text-white/30 text-sm font-mono">/docs</span>
                    </Link>

                    <Link
                        href="/"
                        className="flex items-center gap-2 text-xs font-medium text-white/50 hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Back
                    </Link>
                </div>
            </nav>

            {/* Main Content */}
            <main className="pt-28 pb-20 px-6">
                <div className="max-w-[900px] mx-auto">
                    {/* Header */}
                    <div className="mb-12">
                        <div className="inline-flex items-center gap-2 text-xs font-mono text-white/40 uppercase tracking-wider mb-4">
                            <span className="w-2 h-2 rounded-full bg-sea animate-pulse"></span>
                            SDK Documentation
                        </div>
                        <h1 className="text-4xl md:text-5xl font-serif mb-4">Catalyst API</h1>
                        <p className="text-white/50 text-lg max-w-2xl">
                            AI-powered prospect finder. Generate dorks, find emails, craft personalized outreach.
                        </p>
                    </div>

                    {/* Tab Switcher */}
                    <div className="flex gap-1 p-1 bg-white/5 rounded-lg w-fit mb-10">
                        <button
                            onClick={() => setActiveTab("npm")}
                            className={`px-5 py-2 rounded-md font-medium text-sm transition-all ${
                                activeTab === "npm"
                                    ? "bg-white text-ink shadow-lg"
                                    : "text-white/50 hover:text-white"
                            }`}
                        >
                            TypeScript
                        </button>
                        <button
                            onClick={() => setActiveTab("python")}
                            className={`px-5 py-2 rounded-md font-medium text-sm transition-all ${
                                activeTab === "python"
                                    ? "bg-white text-ink shadow-lg"
                                    : "text-white/50 hover:text-white"
                            }`}
                        >
                            Python
                        </button>
                    </div>

                    {/* Documentation Content */}
                    <div className="space-y-16">
                        {activeTab === "npm" ? <NpmDocs /> : <PythonDocs />}
                    </div>
                </div>
            </main>
        </div>
    );
}

function NpmDocs() {
    return (
        <>
            {/* Installation */}
            <section>
                <h2 className="text-2xl font-semibold mb-4 text-white flex items-center gap-3">
                    <span className="text-sea font-mono text-lg">01</span>
                    Installation
                </h2>
                <CodeBlock 
                    code={`npm install catalyst-sdk
# or
yarn add catalyst-sdk
# or
pnpm add catalyst-sdk`}
                    language="bash"
                />
            </section>

            {/* API Keys */}
            <section>
                <h2 className="text-2xl font-semibold mb-4 text-white flex items-center gap-3">
                    <span className="text-sea font-mono text-lg">02</span>
                    API Keys
                </h2>
                <div className="grid gap-4">
                    <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="px-2 py-0.5 bg-sea/20 text-sea text-xs font-mono rounded">Required</span>
                            <h3 className="font-semibold text-white">Google Gemini</h3>
                        </div>
                        <p className="text-white/50 text-sm mb-3">Powers search strategy, dork generation, and message personalization.</p>
                        <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-sea text-sm hover:underline">Get API Key →</a>
                    </div>
                    <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="px-2 py-0.5 bg-white/10 text-white/50 text-xs font-mono rounded">Optional</span>
                            <h3 className="font-semibold text-white">SerpAPI</h3>
                        </div>
                        <p className="text-white/50 text-sm mb-3">Executes Google searches. 100 free searches/month.</p>
                        <a href="https://serpapi.com/" target="_blank" rel="noopener noreferrer" className="text-sea text-sm hover:underline">Get API Key →</a>
                    </div>
                    <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="px-2 py-0.5 bg-white/10 text-white/50 text-xs font-mono rounded">Optional</span>
                            <h3 className="font-semibold text-white">Hunter.io</h3>
                        </div>
                        <p className="text-white/50 text-sm mb-3">Finds verified email addresses. 25 free searches/month.</p>
                        <a href="https://hunter.io/" target="_blank" rel="noopener noreferrer" className="text-sea text-sm hover:underline">Get API Key →</a>
                    </div>
                </div>
            </section>

            {/* Quick Start */}
            <section>
                <h2 className="text-2xl font-semibold mb-4 text-white flex items-center gap-3">
                    <span className="text-sea font-mono text-lg">03</span>
                    Quick Start
                </h2>
                <CodeBlock 
                    code={`import { Catalyst } from 'catalyst-sdk';

const catalyst = new Catalyst({
  geminiApiKey: process.env.GEMINI_API_KEY!,
  serpApiKey: process.env.SERPAPI_KEY,
  hunterApiKey: process.env.HUNTER_API_KEY,
});

// Find prospects
const prospects = await catalyst.findProspects('software engineers at Stripe', 5);

// Generate personalized outreach
const message = await catalyst.generateMessage(
  "I'm building dev tools for auth. Previously at AWS.",
  prospects[0]
);

console.log(message);
// "your work on stripe's payment infra is solid - we're tackling auth 
//  challenges and would love to pick your brain. 15 min call?"`}
                    language="typescript"
                />
            </section>

            {/* API Reference */}
            <section>
                <h2 className="text-2xl font-semibold mb-6 text-white flex items-center gap-3">
                    <span className="text-sea font-mono text-lg">04</span>
                    API Reference
                </h2>
                
                <div className="space-y-4">
                    <ApiBlock
                        title="new Catalyst(config)"
                        description="Initialize the SDK with your API keys."
                        code={`const catalyst = new Catalyst({
  geminiApiKey: string,      // Required
  serpApiKey?: string,       // Optional
  hunterApiKey?: string,     // Optional
  model?: string,            // Default: 'gemma-3-27b-it'
});`}
                    />

                    <ApiBlock
                        title="catalyst.findProspects(query, count)"
                        description="Find prospects matching your query. Returns array of profiles."
                        code={`const prospects = await catalyst.findProspects('YC founders in fintech', 10);
// [{ platform, profile_url, username, full_name, snippet }, ...]`}
                    />

                    <ApiBlock
                        title="generateSearchStrategy(query)"
                        description="AI determines the best platform for your search."
                        code={`const strategy = await generateSearchStrategy('senior React developers');
// { platforms: ['linkedin'], reasoning: 'LinkedIn best for hiring' }`}
                    />

                    <ApiBlock
                        title="generateDorks(query, platforms)"
                        description="Generate optimized Google dork queries."
                        code={`const dorks = await generateDorks('ML engineers at Google', ['linkedin']);
// { linkedin: 'site:linkedin.com/in/ "machine learning" "google"' }`}
                    />

                    <ApiBlock
                        title="executeSearch(query, numResults)"
                        description="Execute a Google search via SerpAPI."
                        note="Requires SerpAPI key."
                        code={`const results = await executeSearch('site:linkedin.com/in/ "stripe"', 10);
// [{ title, link, snippet, position }, ...]`}
                    />

                    <ApiBlock
                        title="extractProfiles(results, platform, count)"
                        description="Extract structured profile data from search results."
                        code={`const profiles = await extractProfiles(results, 'linkedin', 5);
// [{ platform, profile_url, username, full_name, snippet }, ...]`}
                    />

                    <ApiBlock
                        title="generatePersonalizedMessage(aboutMe, prospect)"
                        description="Generate a hyper-personalized DM that doesn't sound like AI."
                        code={`const message = await generatePersonalizedMessage(
  'Building AI tools for sales. Ex-Salesforce.',
  { full_name: 'John Doe', platform: 'twitter', snippet: 'ML @OpenAI' }
);`}
                    />

                    <ApiBlock
                        title="generateEmail(aboutMe, prospect)"
                        description="Generate a personalized cold email."
                        code={`const email = await generateEmail(aboutMe, {
  full_name: 'Jane Smith',
  email: 'jane@stripe.com',
  snippet: 'Auth lead at Stripe'
});
// { subject: 'your auth work + our sdk', body: '...' }`}
                    />

                    <ApiBlock
                        title="findEmail(domain, firstName, lastName)"
                        description="Find email using Hunter.io."
                        note="Requires Hunter API key."
                        code={`const result = await findEmail('stripe.com', 'John', 'Doe');
// { email: 'john.doe@stripe.com', score: 95 }`}
                    />
                </div>
            </section>

            {/* Platforms */}
            <section>
                <h2 className="text-2xl font-semibold mb-4 text-white flex items-center gap-3">
                    <span className="text-sea font-mono text-lg">05</span>
                    Supported Platforms
                </h2>
                <div className="bg-white/[0.02] border border-white/10 rounded-xl overflow-hidden">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-white/10 bg-white/[0.02]">
                                <th className="text-left py-3 px-4 font-medium text-white/70">Platform</th>
                                <th className="text-center py-3 px-4 font-medium text-white/70">Dorks</th>
                                <th className="text-center py-3 px-4 font-medium text-white/70">Extract</th>
                                <th className="text-center py-3 px-4 font-medium text-white/70">DM Link</th>
                            </tr>
                        </thead>
                        <tbody className="text-white/50">
                            {[
                                ["LinkedIn", true, true, false],
                                ["Twitter/X", true, true, true],
                                ["GitHub", true, true, false],
                                ["Instagram", true, true, true],
                                ["Dribbble", true, true, false],
                                ["Behance", true, true, false],
                                ["Medium", true, true, false],
                                ["Product Hunt", true, true, false],
                            ].map(([platform, dork, extract, dm]) => (
                                <tr key={platform as string} className="border-b border-white/5 last:border-0">
                                    <td className="py-2.5 px-4 font-medium text-white/80">{platform}</td>
                                    <td className="text-center py-2.5 px-4">{dork ? <span className="text-sea">Yes</span> : <span className="text-white/20">-</span>}</td>
                                    <td className="text-center py-2.5 px-4">{extract ? <span className="text-sea">Yes</span> : <span className="text-white/20">-</span>}</td>
                                    <td className="text-center py-2.5 px-4">{dm ? <span className="text-sea">Yes</span> : <span className="text-white/20">-</span>}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Environment */}
            <section>
                <h2 className="text-2xl font-semibold mb-4 text-white flex items-center gap-3">
                    <span className="text-sea font-mono text-lg">06</span>
                    Environment Variables
                </h2>
                <CodeBlock 
                    code={`# .env
GEMINI_API_KEY=your-gemini-api-key
SERPAPI_KEY=your-serpapi-key        # optional
HUNTER_API_KEY=your-hunter-api-key  # optional`}
                    language="bash"
                />
            </section>

            {/* Note */}
            <section>
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-5">
                    <h3 className="font-semibold text-amber-400 mb-2">Note: Generation Only</h3>
                    <p className="text-white/60 text-sm">
                        This SDK generates content but does NOT send emails or DMs. Use your preferred service (SendGrid, Resend, AWS SES) to send the generated content.
                    </p>
                </div>
            </section>
        </>
    );
}

function PythonDocs() {
    return (
        <>
            {/* Installation */}
            <section>
                <h2 className="text-2xl font-semibold mb-4 text-white flex items-center gap-3">
                    <span className="text-sea font-mono text-lg">01</span>
                    Installation
                </h2>
                <CodeBlock 
                    code={`pip install catalyst-sdk
# or
poetry add catalyst-sdk
# or
uv add catalyst-sdk`}
                    language="bash"
                />
            </section>

            {/* API Keys */}
            <section>
                <h2 className="text-2xl font-semibold mb-4 text-white flex items-center gap-3">
                    <span className="text-sea font-mono text-lg">02</span>
                    API Keys
                </h2>
                <div className="grid gap-4">
                    <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="px-2 py-0.5 bg-sea/20 text-sea text-xs font-mono rounded">Required</span>
                            <h3 className="font-semibold text-white">Google Gemini</h3>
                        </div>
                        <p className="text-white/50 text-sm mb-3">Powers search strategy, dork generation, and message personalization.</p>
                        <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-sea text-sm hover:underline">Get API Key →</a>
                    </div>
                    <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="px-2 py-0.5 bg-white/10 text-white/50 text-xs font-mono rounded">Optional</span>
                            <h3 className="font-semibold text-white">SerpAPI</h3>
                        </div>
                        <p className="text-white/50 text-sm mb-3">Executes Google searches. 100 free searches/month.</p>
                        <a href="https://serpapi.com/" target="_blank" rel="noopener noreferrer" className="text-sea text-sm hover:underline">Get API Key →</a>
                    </div>
                    <div className="bg-white/[0.02] border border-white/10 rounded-xl p-5">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="px-2 py-0.5 bg-white/10 text-white/50 text-xs font-mono rounded">Optional</span>
                            <h3 className="font-semibold text-white">Hunter.io</h3>
                        </div>
                        <p className="text-white/50 text-sm mb-3">Finds verified email addresses. 25 free searches/month.</p>
                        <a href="https://hunter.io/" target="_blank" rel="noopener noreferrer" className="text-sea text-sm hover:underline">Get API Key →</a>
                    </div>
                </div>
            </section>

            {/* Quick Start */}
            <section>
                <h2 className="text-2xl font-semibold mb-4 text-white flex items-center gap-3">
                    <span className="text-sea font-mono text-lg">03</span>
                    Quick Start
                </h2>
                <CodeBlock 
                    code={`import asyncio
from catalyst import Catalyst

async def main():
    catalyst = Catalyst(
        gemini_api_key="your-gemini-key",
        serpapi_key="your-serpapi-key",      # optional
        hunter_api_key="your-hunter-key",    # optional
    )
    
    # Find prospects
    prospects = await catalyst.find_prospects(
        "software engineers at Stripe", 
        count=5
    )
    
    # Generate personalized outreach
    message = await catalyst.generate_message(
        about_me="I'm building dev tools for auth. Previously at AWS.",
        prospect=prospects[0]
    )
    
    print(message)
    # "your work on stripe's payment infra is solid - we're tackling 
    #  auth challenges and would love to pick your brain. 15 min call?"

asyncio.run(main())`}
                    language="python"
                />
            </section>

            {/* API Reference */}
            <section>
                <h2 className="text-2xl font-semibold mb-6 text-white flex items-center gap-3">
                    <span className="text-sea font-mono text-lg">04</span>
                    API Reference
                </h2>
                
                <div className="space-y-4">
                    <ApiBlock
                        title="Catalyst(config)"
                        description="Initialize the SDK with your API keys."
                        code={`catalyst = Catalyst(
    gemini_api_key: str,         # Required
    serpapi_key: str = None,     # Optional
    hunter_api_key: str = None,  # Optional
    model: str = "gemma-3-27b-it"
)`}
                    />

                    <ApiBlock
                        title="catalyst.find_prospects(query, count)"
                        description="Find prospects matching your query. Returns list of profiles."
                        code={`prospects = await catalyst.find_prospects("YC founders in fintech", count=10)
# [SocialProfile(platform, profile_url, username, full_name, snippet), ...]`}
                    />

                    <ApiBlock
                        title="generate_search_strategy(query)"
                        description="AI determines the best platform for your search."
                        code={`strategy = await generate_search_strategy("senior React developers")
# SearchStrategy(platforms=['linkedin'], reasoning='LinkedIn best for hiring')`}
                    />

                    <ApiBlock
                        title="generate_dorks(query, platforms)"
                        description="Generate optimized Google dork queries."
                        code={`dorks = await generate_dorks("ML engineers at Google", ["linkedin"])
# DorkResult(linkedin='site:linkedin.com/in/ "machine learning" "google"')`}
                    />

                    <ApiBlock
                        title="execute_search(query, num_results)"
                        description="Execute a Google search via SerpAPI."
                        note="Requires SerpAPI key."
                        code={`results = await execute_search('site:linkedin.com/in/ "stripe"', num_results=10)
# [SearchResult(title, link, snippet, position), ...]`}
                    />

                    <ApiBlock
                        title="extract_profiles(results, platform, target_count)"
                        description="Extract structured profile data from search results."
                        code={`profiles = await extract_profiles(results, "linkedin", target_count=5)
# [SocialProfile(...), ...]`}
                    />

                    <ApiBlock
                        title="generate_personalized_message(about_me, prospect)"
                        description="Generate a hyper-personalized DM that doesn't sound like AI."
                        code={`message = await generate_personalized_message(
    about_me="Building AI tools for sales. Ex-Salesforce.",
    prospect=SocialProfile(full_name="John Doe", platform="twitter", ...)
)`}
                    />

                    <ApiBlock
                        title="generate_email(about_me, prospect, email)"
                        description="Generate a personalized cold email."
                        code={`email = await generate_email(
    about_me="Founder at Acme. Building dev tools.",
    prospect=profile,
    email="jane@stripe.com"
)
# Email(subject='your auth work + our sdk', body='...')`}
                    />

                    <ApiBlock
                        title="find_email(domain, first_name, last_name)"
                        description="Find email using Hunter.io."
                        note="Requires Hunter API key."
                        code={`result = await find_email("stripe.com", "John", "Doe")
# HunterResult(email='john.doe@stripe.com', score=95)`}
                    />
                </div>
            </section>

            {/* Platforms */}
            <section>
                <h2 className="text-2xl font-semibold mb-4 text-white flex items-center gap-3">
                    <span className="text-sea font-mono text-lg">05</span>
                    Supported Platforms
                </h2>
                <div className="bg-white/[0.02] border border-white/10 rounded-xl overflow-hidden">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-white/10 bg-white/[0.02]">
                                <th className="text-left py-3 px-4 font-medium text-white/70">Platform</th>
                                <th className="text-center py-3 px-4 font-medium text-white/70">Dorks</th>
                                <th className="text-center py-3 px-4 font-medium text-white/70">Extract</th>
                                <th className="text-center py-3 px-4 font-medium text-white/70">DM Link</th>
                            </tr>
                        </thead>
                        <tbody className="text-white/50">
                            {[
                                ["LinkedIn", true, true, false],
                                ["Twitter/X", true, true, true],
                                ["GitHub", true, true, false],
                                ["Instagram", true, true, true],
                                ["Dribbble", true, true, false],
                                ["Behance", true, true, false],
                                ["Medium", true, true, false],
                                ["Product Hunt", true, true, false],
                            ].map(([platform, dork, extract, dm]) => (
                                <tr key={platform as string} className="border-b border-white/5 last:border-0">
                                    <td className="py-2.5 px-4 font-medium text-white/80">{platform}</td>
                                    <td className="text-center py-2.5 px-4">{dork ? <span className="text-sea">Yes</span> : <span className="text-white/20">-</span>}</td>
                                    <td className="text-center py-2.5 px-4">{extract ? <span className="text-sea">Yes</span> : <span className="text-white/20">-</span>}</td>
                                    <td className="text-center py-2.5 px-4">{dm ? <span className="text-sea">Yes</span> : <span className="text-white/20">-</span>}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Environment */}
            <section>
                <h2 className="text-2xl font-semibold mb-4 text-white flex items-center gap-3">
                    <span className="text-sea font-mono text-lg">06</span>
                    Environment Variables
                </h2>
                <CodeBlock 
                    code={`# .env
GEMINI_API_KEY=your-gemini-api-key
SERPAPI_KEY=your-serpapi-key        # optional
HUNTER_API_KEY=your-hunter-api-key  # optional`}
                    language="bash"
                />
                <div className="mt-4">
                    <CodeBlock 
                        code={`from dotenv import load_dotenv
import os
from catalyst import Catalyst

load_dotenv()

catalyst = Catalyst(
    gemini_api_key=os.environ["GEMINI_API_KEY"],
    serpapi_key=os.environ.get("SERPAPI_KEY"),
    hunter_api_key=os.environ.get("HUNTER_API_KEY"),
)`}
                        language="python"
                    />
                </div>
            </section>

            {/* Note */}
            <section>
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-5">
                    <h3 className="font-semibold text-amber-400 mb-2">Note: Generation Only</h3>
                    <p className="text-white/60 text-sm">
                        This SDK generates content but does NOT send emails or DMs. Use your preferred service (SendGrid, Resend, smtplib, boto3) to send the generated content.
                    </p>
                </div>
            </section>
        </>
    );
}
