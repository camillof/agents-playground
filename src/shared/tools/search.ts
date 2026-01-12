import { DynamicStructuredTool } from '@langchain/core/tools';
import { z } from 'zod';
import { withToolLogging } from './tool-logger.js';

/**
 * Mock search tool for demonstration purposes
 * In a real application, this would call an actual search API
 */
const searchFunc = async ({ query }: { query: string }) => {
    // Mock search results based on common queries
    const mockResults = getMockSearchResults(query.toLowerCase());

    return JSON.stringify({
      query,
      results: mockResults,
      source: 'mock_search',
    });
};

export const searchTool = new DynamicStructuredTool({
  name: 'search',
  description: 'Searches for information on a given topic. Use this when you need to find information or research a subject.',
  schema: z.object({
    query: z.string().describe('The search query'),
  }),
  func: withToolLogging('search', searchFunc),
});

/**
 * Generate mock search results based on query
 */
function getMockSearchResults(query: string): string[] {
  // TypeScript-related queries
  if (query.includes('typescript')) {
    return [
      'TypeScript is a strongly typed programming language that builds on JavaScript.',
      'TypeScript adds static type definitions to JavaScript, enabling better tooling and error checking.',
      'Major companies like Microsoft, Google, and Airbnb use TypeScript in production.',
      'TypeScript compiles to clean, readable JavaScript code.',
    ];
  }

  // AI/Agent-related queries
  if (query.includes('agent') || query.includes('ai')) {
    return [
      'AI agents are autonomous systems that can perceive their environment and take actions.',
      'Multi-agent systems coordinate multiple agents to solve complex problems.',
      'LangChain and LangGraph provide frameworks for building AI agent applications.',
      'Agents can use tools, memory, and reasoning to accomplish tasks.',
    ];
  }

  // Programming-related queries
  if (query.includes('programming') || query.includes('code')) {
    return [
      'Modern programming emphasizes clean code, testing, and maintainability.',
      'Version control systems like Git are essential for collaborative development.',
      'Software design patterns help solve common programming problems.',
      'Continuous integration and deployment (CI/CD) automate software delivery.',
    ];
  }

  // Math-related queries
  if (query.includes('math') || query.includes('calculation')) {
    return [
      'Mathematics is the foundation of computer science and programming.',
      'Algorithms often rely on mathematical concepts like graph theory and linear algebra.',
      'Computational complexity theory uses mathematics to analyze algorithm efficiency.',
    ];
  }

  // Generic fallback
  return [
    `Information about "${query}" is available from various sources.`,
    `Research on "${query}" includes multiple perspectives and approaches.`,
    `Recent developments in "${query}" show promising results.`,
    `Expert consensus on "${query}" continues to evolve.`,
  ];
}
