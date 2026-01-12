import { logger } from '../logging/logger.js';

/**
 * Wraps a tool function with logging capabilities
 * Logs tool calls, arguments, results, and errors
 *
 * @param toolName - Name of the tool for logging purposes
 * @param toolFunc - The original tool function to wrap
 * @returns A new function with logging integrated
 */
export function withToolLogging<T extends (...args: any[]) => Promise<any>>(
  toolName: string,
  toolFunc: T
): T {
  return (async (...args: Parameters<T>) => {
    const startTime = Date.now();
    const argsObj = args[0] || {};

    // Log tool call with arguments
    logger.toolCall(toolName, argsObj);

    try {
      // Execute the original tool function
      const result = await toolFunc(...args);

      // Calculate execution time
      const executionTime = Date.now() - startTime;

      // Log tool result
      logger.toolResult(toolName, result);

      // Log execution time (will only show in verbose mode due to info() implementation)
      logger.info(`Tool ${toolName} executed in ${executionTime}ms`);

      return result;
    } catch (error) {
      // Calculate execution time even on error
      const executionTime = Date.now() - startTime;

      // Log error
      logger.error(`Tool ${toolName} failed after ${executionTime}ms`, error as Error);

      // Re-throw to maintain original error behavior
      throw error;
    }
  }) as T;
}
