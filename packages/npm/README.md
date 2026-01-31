# Catalyst SDK

> AI-powered outbound prospect finder. Generate Google dorks, find emails, and craft hyper-personalized outreach messages that don't sound like AI.

[![npm version](https://img.shields.io/npm/v/catalyst-sdk.svg)](https://www.npmjs.com/package/catalyst-sdk)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Installation

```bash
npm install catalyst-sdk
# or
yarn add catalyst-sdk
# or
pnpm add catalyst-sdk
```

---

## 🔑 API Keys Setup

Catalyst uses multiple AI and data services. Here's how to get each API key:

### 1. Google Gemini (Required)

Gemini AI powers the intelligent search strategy, dork generation, and message personalization.

1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Click "Create API Key"
3. Copy your key

**Model Used:** `gemma-3-27b-it` (configurable)

### 2. SerpAPI (Optional - for Google searches)

SerpAPI executes Google searches to find prospect profiles.

1. Go to [serpapi.com](https://serpapi.com/)
2. Sign up for a free account (100 searches/month free)
3. Go to Dashboard → API Key
4. Copy your key

**Without SerpAPI:** You can still generate dorks and use them manually in Google.

### 3. Hunter.io (Optional - for email finding)

Hunter.io finds verified email addresses for your prospects.

1. Go to [hunter.io](https://hunter.io/)
2. Sign up for a free account (25 searches/month free)
3. Go to API → Your API Key
4. Copy your key

**Without Hunter:** You'll need to find emails manually or use other email finding tools.

---

## 🚀 Quick Start

```typescript
import { Catalyst } from 'catalyst-sdk';

// Initialize with your API keys
const catalyst = new Catalyst({
  geminiApiKey: process.env.GEMINI_API_KEY!,     // Required
  serpApiKey: process.env.SERPAPI_KEY,           // Optional
  hunterApiKey: process.env.HUNTER_API_KEY,      // Optional
});

// Find prospects
const prospects = await catalyst.findProspects('software engineers at Stripe', 5);

console.log(prospects);
// [
//   {
//     platform: 'linkedin',
//     profile_url: 'https://linkedin.com/in/johndoe',
//     username: 'johndoe',
//     full_name: 'John Doe',
//     snippet: 'Senior Engineer at Stripe. Building payments infrastructure...'
//   },
//   ...
// ]

// Generate personalized outreach
const message = await catalyst.generateMessage(
  "I'm building dev tools for auth. Previously at AWS.",  // About you
  prospects[0]  // The prospect
);

console.log(message);
// "your work on stripe's payment infra is solid - we're tackling auth challenges 
//  and would love to pick your brain. 15 min call?"
```

---

## 📖 Full Usage Guide

### Option 1: Class-based API (Recommended)

```typescript
import { Catalyst } from 'catalyst-sdk';

const catalyst = new Catalyst({
  geminiApiKey: 'your-gemini-key',
  serpApiKey: 'your-serpapi-key',      // optional
  hunterApiKey: 'your-hunter-key',     // optional
  model: 'gemma-3-27b-it',             // optional, this is the default
});

// Full pipeline: strategy → dorks → search → extract
const prospects = await catalyst.findProspects('YC founders in fintech', 10);

// Generate outreach message
const message = await catalyst.generateMessage('About me text...', prospects[0]);

// Generate cold email
const email = await catalyst.generateEmail('About me text...', {
  ...prospects[0],
  email: 'john@company.com'
});
// { subject: '...', body: '...' }

// Find email using Hunter.io
const emailResult = await catalyst.findEmail('stripe.com', 'John', 'Doe');
// { email: 'john.doe@stripe.com', score: 95, ... }
```

### Option 2: Functional API

For more control over individual steps:

```typescript
import { 
  initCatalyst,
  generateSearchStrategy,
  generateDorks,
  executeSearch,
  extractProfiles,
  generatePersonalizedMessage,
  generateEmail,
  findEmail,
  splitName,
  extractCompanyDomain
} from 'catalyst-sdk';

// Initialize once at app startup
initCatalyst({
  geminiApiKey: process.env.GEMINI_API_KEY!,
  serpApiKey: process.env.SERPAPI_KEY,
  hunterApiKey: process.env.HUNTER_API_KEY,
});

// Step 1: Get AI-recommended platforms
const strategy = await generateSearchStrategy('ML engineers at Google');
console.log(strategy);
// { 
//   platforms: ['linkedin'], 
//   reasoning: 'LinkedIn is best for professional/employment outreach' 
// }

// Step 2: Generate Google dorks
const dorks = await generateDorks('ML engineers at Google', strategy.platforms);
console.log(dorks.linkedin);
// 'site:linkedin.com/in/ "machine learning" "google" "engineer"'

// Step 3: Execute search (requires SerpAPI key)
const searchResults = await executeSearch(dorks.linkedin!, 20);
// [{ title, link, snippet, position }, ...]

// Step 4: Extract profiles from results
const profiles = await extractProfiles(searchResults, 'linkedin', 5);
// [{ platform, profile_url, username, full_name, snippet }, ...]

// Step 5: Find email (requires Hunter API key)
const { firstName, lastName } = splitName(profiles[0].full_name);
const domain = await extractCompanyDomain(profiles[0].snippet);
if (domain) {
  const emailResult = await findEmail(domain, firstName, lastName);
  console.log(emailResult?.email); // 'john.doe@google.com'
}

// Step 6: Generate personalized message
const message = await generatePersonalizedMessage(
  'I run an ML infra startup. Ex-Meta AI team.',
  profiles[0]
);

// Step 7: Generate email
const email = await generateEmail(
  'I run an ML infra startup. Ex-Meta AI team.',
  { ...profiles[0], email: 'john.doe@google.com' }
);
```

---

## 🔧 API Reference

### \`initCatalyst(config)\` / \`new Catalyst(config)\`

Initialize the SDK with your API keys.

```typescript
interface CatalystConfig {
  geminiApiKey: string;      // Required - Google Gemini API key
  serpApiKey?: string;       // Optional - SerpAPI key for searches
  hunterApiKey?: string;     // Optional - Hunter.io key for emails
  model?: string;            // Optional - Gemini model (default: 'gemma-3-27b-it')
}
```

### \`generateSearchStrategy(query)\`

Uses AI to determine the best platform(s) for your search query.

```typescript
const strategy = await generateSearchStrategy('senior React developers');
// { platforms: ['linkedin'], reasoning: 'LinkedIn best for professional hiring' }
```

**Platform Selection Logic:**
| Target | Recommended Platform |
|--------|---------------------|
| Developers/Engineers | LinkedIn |
| Open Source Contributors | GitHub |
| Designers | Dribbble, Behance |
| Founders/VCs | Twitter/X |
| Enterprise/Sales | LinkedIn |
| Creators/Influencers | Instagram, Threads |
| Writers/Bloggers | Medium |
| Product People | Product Hunt |

### \`generateDorks(query, platforms)\`

Generate optimized Google dork queries.

```typescript
const dorks = await generateDorks('ML engineers at Google', ['linkedin', 'github']);
// {
//   linkedin: 'site:linkedin.com/in/ "machine learning" "google"',
//   github: 'site:github.com "google" "ML" "tensorflow"'
// }
```

### \`executeSearch(query, numResults)\` 

Execute a Google search via SerpAPI. **Requires SerpAPI key.**

```typescript
const results = await executeSearch('site:linkedin.com/in/ "stripe"', 10);
// [{ title, link, snippet, position }, ...]
```

### \`extractProfiles(serpResults, platform, targetCount)\`

Extract structured profile data from search results using AI.

```typescript
const profiles = await extractProfiles(results, 'linkedin', 5);
// [{
//   platform: 'linkedin',
//   profile_url: 'https://linkedin.com/in/johndoe',
//   username: 'johndoe', 
//   full_name: 'John Doe',
//   snippet: 'Senior Engineer at Stripe...'
// }, ...]
```

### \`generatePersonalizedMessage(aboutMe, prospect)\`

Generate a hyper-personalized DM/message that doesn't sound like AI.

```typescript
const message = await generatePersonalizedMessage(
  'Building AI tools for sales. Ex-Salesforce.',
  { full_name: 'John Doe', platform: 'twitter', snippet: 'ML engineer @OpenAI' }
);
// "saw your work on GPT-4 - we're building AI for sales, would love your take. quick call?"
```

### \`generateEmail(aboutMe, prospect)\`

Generate a personalized cold email with subject and body.

```typescript
const email = await generateEmail(
  'Founder at Acme. Building dev tools.',
  { full_name: 'Jane Smith', email: 'jane@stripe.com', snippet: 'Auth lead at Stripe' }
);
// { subject: 'your auth work + our sdk', body: '...' }
```

### \`generateFollowupEmail(originalSubject, originalBody, prospect, followupNumber)\`

Generate follow-up emails (supports up to 2 follow-ups).

```typescript
const followup = await generateFollowupEmail(
  'your auth work + our sdk',
  'Original email body...',
  prospect,
  1  // 1 or 2
);
```

### \`findEmail(domain, firstName, lastName)\`

Find someone's email using Hunter.io. **Requires Hunter API key.**

```typescript
const result = await findEmail('stripe.com', 'John', 'Doe');
// { email: 'john.doe@stripe.com', score: 95, domain: 'stripe.com', ... }
```

### \`extractCompanyDomain(snippet)\`

Use AI to extract company domain from a profile snippet.

```typescript
const domain = await extractCompanyDomain('Senior Engineer at Stripe. Building payments...');
// 'stripe.com'
```

### \`splitName(fullName)\`

Split a full name into first and last name.

```typescript
const { firstName, lastName } = splitName('John Michael Doe');
// { firstName: 'John', lastName: 'Michael Doe' }
```

---

## 🐦 Twitter Utilities

```typescript
import { 
  getTwitterNumericId,
  generateTwitterDMLink,
  generateTwitterProfileLink,
  extractTwitterUsername 
} from 'catalyst-sdk';

// Get numeric ID (required for DM deep links)
const numericId = await getTwitterNumericId('elonmusk');
// '44196397'

// Generate DM deep link
const dmLink = generateTwitterDMLink(numericId!, 'Hey! Quick question...');
// 'https://x.com/messages/compose?recipient_id=44196397&text=Hey!%20Quick%20question...'

// Generate profile link
const profileLink = generateTwitterProfileLink('naval');
// 'https://x.com/naval'

// Extract username from URL
const username = extractTwitterUsername('https://x.com/naval');
// 'naval'
```

---

## 🌐 Supported Platforms

| Platform | Dork Generation | Profile Extraction | DM Deep Link |
|----------|----------------|-------------------|--------------|
| LinkedIn | ✅ | ✅ | ❌ |
| Twitter/X | ✅ | ✅ | ✅ |
| GitHub | ✅ | ✅ | ❌ |
| Instagram | ✅ | ✅ | ✅ |
| Dribbble | ✅ | ✅ | ❌ |
| Behance | ✅ | ✅ | ❌ |
| Medium | ✅ | ✅ | ❌ |
| Product Hunt | ✅ | ✅ | ❌ |
| Peerlist | ✅ | ✅ | ❌ |
| Threads | ✅ | ✅ | ❌ |
| Bluesky | ✅ | ✅ | ❌ |

---

## 💡 Example: Full Outbound Workflow

```typescript
import { Catalyst } from 'catalyst-sdk';

const catalyst = new Catalyst({
  geminiApiKey: process.env.GEMINI_API_KEY!,
  serpApiKey: process.env.SERPAPI_KEY!,
  hunterApiKey: process.env.HUNTER_API_KEY!,
});

async function runOutboundCampaign() {
  // Your pitch
  const aboutMe = \`
    I'm the founder of AuthKit, we're building developer-friendly authentication.
    Previously led identity at AWS. YC W24.
  \`;

  // Find prospects
  const prospects = await catalyst.findProspects(
    'senior engineers who worked on authentication at Stripe or Okta',
    10
  );

  console.log(\`Found \${prospects.length} prospects\`);

  for (const prospect of prospects) {
    // Try to find their email
    const email = await catalyst.findEmail(
      'stripe.com', // or extract from snippet
      prospect.full_name.split(' ')[0],
      prospect.full_name.split(' ').slice(1).join(' ')
    );

    if (email) {
      // Generate personalized email
      const outreach = await catalyst.generateEmail(aboutMe, {
        ...prospect,
        email: email.email,
      });

      console.log(\`\n--- \${prospect.full_name} (\${email.email}) ---\`);
      console.log(\`Subject: \${outreach.subject}\`);
      console.log(\`Body: \${outreach.body}\`);
    } else {
      // No email? Generate a DM instead
      const message = await catalyst.generateMessage(aboutMe, prospect);
      console.log(\`\n--- \${prospect.full_name} (DM) ---\`);
      console.log(\`Message: \${message}\`);
    }
  }
}

runOutboundCampaign();
```

---

## 🔒 Environment Variables

Create a \`.env\` file:

```bash
# Required
GEMINI_API_KEY=your-gemini-api-key

# Optional (but recommended for full functionality)
SERPAPI_KEY=your-serpapi-key
HUNTER_API_KEY=your-hunter-api-key
```

Load with dotenv:

```typescript
import 'dotenv/config';
import { Catalyst } from 'catalyst-sdk';

const catalyst = new Catalyst({
  geminiApiKey: process.env.GEMINI_API_KEY!,
  serpApiKey: process.env.SERPAPI_KEY,
  hunterApiKey: process.env.HUNTER_API_KEY,
});
```

---

## 📊 Rate Limits & Pricing

| Service | Free Tier | Paid Plans |
|---------|-----------|------------|
| Gemini | 60 req/min | [Pricing](https://ai.google.dev/pricing) |
| SerpAPI | 100 searches/mo | \$50/mo for 5000 |
| Hunter | 25 searches/mo | \$49/mo for 500 |

---

## ⚠️ Important: Sending vs Generating

**This SDK generates content but does NOT send emails or DMs.**

| What Catalyst Does | What You Need to Add |
|-------------------|---------------------|
| ✅ Find prospects | ❌ N/A |
| ✅ Find emails (Hunter) | ❌ N/A |
| ✅ Generate personalized messages | 📧 Your own email/DM sending |
| ✅ Generate cold emails | 📧 Your own email sending |

### Why?

1. **OAuth requires a web app** - Gmail/Twitter auth needs redirects and user consent
2. **You control sending** - Use your own domain, avoid spam filters
3. **Legal compliance** - CAN-SPAM, GDPR require sender accountability

### Integrating Email Sending

Use the generated content with your preferred email service:

#### Option 1: Nodemailer (SMTP)

```typescript
import nodemailer from 'nodemailer';
import { Catalyst } from 'catalyst-sdk';

const catalyst = new Catalyst({ geminiApiKey: process.env.GEMINI_API_KEY! });

// Generate the email
const { subject, body } = await catalyst.generateEmail(aboutMe, prospect);

// Send via SMTP
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD, // Gmail App Password
  },
});

await transporter.sendMail({
  from: '"Your Name" <you@gmail.com>',
  to: prospect.email,
  subject,
  text: body,
});
```

#### Option 2: SendGrid

```typescript
import sgMail from '@sendgrid/mail';
import { Catalyst } from 'catalyst-sdk';

sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

const catalyst = new Catalyst({ geminiApiKey: process.env.GEMINI_API_KEY! });
const { subject, body } = await catalyst.generateEmail(aboutMe, prospect);

await sgMail.send({
  to: prospect.email,
  from: 'you@yourdomain.com',
  subject,
  text: body,
});
```

#### Option 3: Resend

```typescript
import { Resend } from 'resend';
import { Catalyst } from 'catalyst-sdk';

const resend = new Resend(process.env.RESEND_API_KEY);

const catalyst = new Catalyst({ geminiApiKey: process.env.GEMINI_API_KEY! });
const { subject, body } = await catalyst.generateEmail(aboutMe, prospect);

await resend.emails.send({
  from: 'you@yourdomain.com',
  to: prospect.email,
  subject,
  text: body,
});
```

#### Option 4: AWS SES

```typescript
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import { Catalyst } from 'catalyst-sdk';

const ses = new SESClient({ region: 'us-east-1' });

const catalyst = new Catalyst({ geminiApiKey: process.env.GEMINI_API_KEY! });
const { subject, body } = await catalyst.generateEmail(aboutMe, prospect);

await ses.send(new SendEmailCommand({
  Source: 'you@yourdomain.com',
  Destination: { ToAddresses: [prospect.email] },
  Message: {
    Subject: { Data: subject },
    Body: { Text: { Data: body } },
  },
}));
```

### Sending Twitter/LinkedIn DMs

For DMs, you'll need to either:
1. **Use the generated message manually** - Copy/paste into the platform
2. **Use platform APIs** - Requires OAuth setup in your own app
3. **Use automation tools** - Phantombuster, LinkedIn Sales Navigator, etc.

```typescript
// Generate a DM for Twitter
const message = await catalyst.generateMessage(aboutMe, prospect);

// Get Twitter DM deep link (opens Twitter app/web with pre-filled message)
import { getTwitterNumericId, generateTwitterDMLink } from 'catalyst-sdk';

const numericId = await getTwitterNumericId(prospect.username);
if (numericId) {
  const dmLink = generateTwitterDMLink(numericId, message);
  console.log('Open this to send DM:', dmLink);
  // https://x.com/messages/compose?recipient_id=123&text=your%20message
}
```

---

## 🤝 Contributing

PRs welcome! Please read our contributing guidelines first.

## 📄 License

MIT © Namit
