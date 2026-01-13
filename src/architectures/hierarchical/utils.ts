import { env } from '../../shared/config/environment.js';
import { searchTool } from '../../shared/tools/search.js';

/**
 * Get the appropriate search tool based on the provider
 * If provider is 'openai', use OpenAI's built-in web search tool
 * Otherwise, use the local mocked search tool
 */
export function getSearchTool() {
  if (env.LLM_PROVIDER === 'openai') {
    // Use OpenAI's built-in web search tool
    return { type: 'web_search_preview' as const };
  } else {
    // Use local mocked search tool
    return searchTool;
  }
}
