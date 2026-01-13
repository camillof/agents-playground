import { Annotation } from '@langchain/langgraph';

/**
 * State type definitions for Parallel architecture
 * Uses LangGraph's Annotation system for type-safe state management
 */

export const ParallelStateAnnotation = Annotation.Root({
  // Original user input
  input: Annotation<string>,

  // Results from parallel agents (merged as they complete)
  parallelResults: Annotation<Record<string, string>>({
    reducer: (current, update) => ({ ...current, ...update }),
    default: () => ({}),
  }),

  // Aggregated final output combining all parallel results
  aggregatedOutput: Annotation<string>(),
});

export type ParallelState = typeof ParallelStateAnnotation.State;
