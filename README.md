# Zenith Catalyst

Autonomous AI Agent for Outbound Sales Automation.

## Project Structure

```
zenith/
├── apps/
│   ├── web/          # Next.js Dashboard
│   └── agent/        # Python Backend + AI Core
├── packages/
│   └── shared/       # Shared TypeScript types
└── supabase/         # Database migrations
```

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- pnpm (`npm install -g pnpm`)

### Setup

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Install Python dependencies**
   ```bash
   cd apps/agent
   pip install -e .
   playwright install chromium
   ```

3. **Set up environment variables**
   ```bash
   cp apps/web/.env.example apps/web/.env.local
   cp apps/agent/.env.example apps/agent/.env
   ```
   Fill in your Supabase and Gemini API keys.

4. **Start development servers**
   ```bash
   # Terminal 1: Frontend
   pnpm dev:web

   # Terminal 2: Backend
   pnpm dev:agent
   ```

5. Open [http://localhost:3000](http://localhost:3000)

## Architecture

- **Frontend**: Next.js 15 + Tailwind CSS
- **Backend**: FastAPI + Playwright
- **Database**: Supabase (Postgres)
- **LLM**: Gemini 2.0 Flash
- **Real-time**: Server-Sent Events (SSE)

## License

MIT
