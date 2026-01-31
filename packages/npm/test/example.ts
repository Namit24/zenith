// ==============================================================================
// Test script for catalyst-sdk
// Run with: npx tsx test/example.ts
// ==============================================================================

import { 
  initCatalyst, 
  generateSearchStrategy, 
  generateDorks,
  generatePersonalizedMessage,
  generateEmail,
  Platform
} from '../src/index';

async function main() {
  console.log('🧪 Testing Catalyst SDK...\n');

  // Check for API key
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) {
    console.error('❌ GEMINI_API_KEY environment variable is required');
    console.log('\nRun with: GEMINI_API_KEY=your-key npx tsx test/example.ts');
    process.exit(1);
  }

  // Initialize
  console.log('1️⃣  Initializing Catalyst...');
  initCatalyst({
    geminiApiKey: geminiKey,
    // serpApiKey: process.env.SERPAPI_KEY,    // optional
    // hunterApiKey: process.env.HUNTER_API_KEY, // optional
  });
  console.log('   ✅ Initialized!\n');

  // Test search strategy
  console.log('2️⃣  Testing generateSearchStrategy...');
  const strategy = await generateSearchStrategy('software engineers at Stripe');
  console.log('   Strategy:', strategy);
  console.log('   ✅ Search strategy generated!\n');

  // Test dork generation
  console.log('3️⃣  Testing generateDorks...');
  const dorks = await generateDorks('senior React developers in San Francisco', strategy.platforms);
  console.log('   Generated dorks:');
  for (const [platform, dork] of Object.entries(dorks)) {
    if (dork) console.log(`   - ${platform}: ${dork}`);
  }
  console.log('   ✅ Dorks generated!\n');

  // Test message generation
  console.log('4️⃣  Testing generatePersonalizedMessage...');
  const message = await generatePersonalizedMessage(
    "I'm building developer tools for authentication. Previously worked at AWS on IAM.",
    {
      full_name: 'John Doe',
      platform: 'linkedin' as Platform,
      snippet: 'Senior Software Engineer at Stripe. Previously Google. Building payments infrastructure. Stanford CS.',
    }
  );
  console.log('   Generated message:');
  console.log(`   "${message}"`);
  console.log('   ✅ Message generated!\n');

  // Test email generation
  console.log('5️⃣  Testing generateEmail...');
  const email = await generateEmail(
    "Founder at DevTools Inc. We're building the next generation of auth infrastructure.",
    {
      full_name: 'Jane Smith',
      email: 'jane@stripe.com',
      snippet: 'Tech Lead @ Stripe Auth. Built Stripe Identity. Ex-Google. Writes about distributed systems.',
    }
  );
  console.log('   Generated email:');
  console.log(`   Subject: ${email.subject}`);
  console.log(`   Body: ${email.body}`);
  console.log('   ✅ Email generated!\n');

  console.log('🎉 All tests passed! The package is working correctly.\n');
}

main().catch(console.error);
