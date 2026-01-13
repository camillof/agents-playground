/**
 * Common type definitions shared across all multi-agent architectures
 */

/**
 * Common agent configuration
 */
export interface AgentConfig {
  name: string;
  role: string;
  systemPrompt?: string;
}

/**
 * Common node result type
 */
export interface NodeResult {
  success: boolean;
  output?: any;
  error?: string;
}
