import { Annotation } from '@langchain/langgraph';

/**
 * State type definitions for Reflection architecture
 * Uses LangGraph's Annotation system for type-safe state management
 */

export const ReflectionStateAnnotation = Annotation.Root({
  // Original task/request
  task: Annotation<string>,

  // Current draft from generator
  draft: Annotation<string>(),

  // Critique/feedback from critic agent
  critique: Annotation<string>(),

  // Revision from generator based on critique
  revision: Annotation<string>(),

  // Current iteration count
  iteration: Annotation<number>({
    reducer: (_, update) => update,
    default: () => 0,
  }),

  // Maximum iterations allowed
  maxIterations: Annotation<number>({
    reducer: (_, update) => update,
    default: () => 3,
  }),

  // Whether the output is acceptable (for early termination)
  isAcceptable: Annotation<boolean>({
    reducer: (_, update) => update,
    default: () => false,
  }),
});

export type ReflectionState = typeof ReflectionStateAnnotation.State;
