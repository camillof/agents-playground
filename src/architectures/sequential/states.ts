import { Annotation } from '@langchain/langgraph';

/**
 * State type definitions for Sequential architecture
 * Uses LangGraph's Annotation system for type-safe state management
 */

export const SequentialStateAnnotation = Annotation.Root({
  // Original user input
  input: Annotation<string>,

  // Accumulated intermediate results from each agent
  intermediateResults: Annotation<string[]>({
    reducer: (current, update) => [...current, ...update],
    default: () => [],
  }),

  // Final synthesized output
  finalOutput: Annotation<string>(),
});

export type SequentialState = typeof SequentialStateAnnotation.State;
