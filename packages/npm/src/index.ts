// ==============================================================================
// Catalyst SDK - Main Entry Point
// ==============================================================================

import { CatalystConfig } from './types';
import { initGemini } from './services/gemini';
import { initSerpApi } from './services/serpapi';
import { initHunter } from './services/hunter';

// Re-export all types
export * from './types';

// Re-export all services
export * from './services/gemini';
export * from './services/serpapi';
export * from './services/hunter';
export * from './services/twitter';

/**
 * Initialize the Catalyst SDK with your API keys
 * 
 * @example
 * ```typescript
 * import { initCatalyst, generateDorks, executeSearch, extractProfiles } from 'catalyst-sdk';
 * 
 * // Initialize with your API keys
 * initCatalyst({
 *   geminiApiKey: 'your-gemini-api-key',
 *   serpApiKey: 'your-serpapi-key',      // optional
 *   hunterApiKey: 'your-hunter-api-key', // optional
 * });
 * 
 * // Generate Google dorks for finding prospects
 * const dorks = await generateDorks('software engineers at Google', ['linkedin']);
 * console.log(dorks.linkedin); // site:linkedin.com/in/ "software engineer" "google"
 * 
 * // Search using the dork
 * const results = await executeSearch(dorks.linkedin!, 10);
 * 
 * // Extract profile information
 * const profiles = await extractProfiles(results, 'linkedin', 5);
 * ```
 */
export function initCatalyst(config: CatalystConfig): void {
  if (!config.geminiApiKey) {
    throw new Error('geminiApiKey is required');
  }

  // Initialize Gemini (required)
  initGemini(config.geminiApiKey, config.model);

  // Initialize optional services
  if (config.serpApiKey) {
    initSerpApi(config.serpApiKey);
  }

  if (config.hunterApiKey) {
    initHunter(config.hunterApiKey);
  }
}

/**
 * Catalyst class for object-oriented usage
 * 
 * @example
 * ```typescript
 * import { Catalyst } from 'catalyst-sdk';
 * 
 * const catalyst = new Catalyst({
 *   geminiApiKey: 'your-gemini-key',
 *   serpApiKey: 'your-serpapi-key',
 * });
 * 
 * const prospects = await catalyst.findProspects('YC founders', 5);
 * ```
 */
export class Catalyst {
  constructor(config: CatalystConfig) {
    initCatalyst(config);
  }

  /**
   * Full pipeline: Generate dorks -> Search -> Extract profiles
   */
  async findProspects(
    query: string, 
    targetCount: number = 5
  ): Promise<import('./types').ExtractedProfile[]> {
    const { generateSearchStrategy, generateDorks, extractProfiles } = await import('./services/gemini');
    const { executeSearch } = await import('./services/serpapi');

    // 1. Get AI-recommended platforms
    const strategy = await generateSearchStrategy(query);
    console.log(`[Catalyst] Strategy: ${strategy.reasoning}`);

    // 2. Generate dorks
    const dorks = await generateDorks(query, strategy.platforms);
    console.log(`[Catalyst] Generated dorks for: ${Object.keys(dorks).join(', ')}`);

    // 3. Search and extract
    const allProfiles: import('./types').ExtractedProfile[] = [];

    for (const platform of strategy.platforms) {
      const dork = dorks[platform as keyof typeof dorks];
      if (!dork) continue;

      try {
        const results = await executeSearch(dork, 20);
        if (results.length > 0) {
          const profiles = await extractProfiles(results, platform, targetCount);
          allProfiles.push(...profiles);
          console.log(`[Catalyst] Found ${profiles.length} profiles on ${platform}`);

          if (allProfiles.length >= targetCount) break;
        }
      } catch (error) {
        console.error(`[Catalyst] Search failed for ${platform}:`, error);
      }
    }

    // Deduplicate and limit
    const unique = allProfiles
      .filter((v, i, a) => a.findIndex(t => t.profile_url === v.profile_url) === i)
      .slice(0, targetCount);

    return unique;
  }

  /**
   * Generate personalized outreach message for a prospect
   */
  async generateMessage(
    aboutMe: string,
    prospect: import('./types').ProspectInfo
  ): Promise<string> {
    const { generatePersonalizedMessage } = await import('./services/gemini');
    return generatePersonalizedMessage(aboutMe, prospect);
  }

  /**
   * Generate personalized email for a prospect
   */
  async generateEmail(
    aboutMe: string,
    prospect: import('./types').ProspectInfo & { email: string }
  ): Promise<import('./types').GeneratedEmail> {
    const { generateEmail } = await import('./services/gemini');
    return generateEmail(aboutMe, prospect);
  }

  /**
   * Find email for a prospect using Hunter.io
   */
  async findEmail(
    domain: string,
    firstName: string,
    lastName: string
  ): Promise<import('./types').HunterEmailResult | null> {
    const { findEmail } = await import('./services/hunter');
    return findEmail(domain, firstName, lastName);
  }
}

// Default export
export default Catalyst;
