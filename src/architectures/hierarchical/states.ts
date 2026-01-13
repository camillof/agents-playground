import { Annotation } from '@langchain/langgraph';

/**
 * State type definitions for Hierarchical architecture
 * Uses LangGraph's Annotation system for type-safe state management
 */

export const HierarchicalStateAnnotation = Annotation.Root({
  // Original task from user
  task: Annotation<string>,

  // Manager's analysis and delegation plan
  managerPlan: Annotation<string>(),

  // Results from each worker (accumulated)
  workerResults: Annotation<Record<string, string>>({
    reducer: (current, update) => ({ ...current, ...update }),
    default: () => ({}),
  }),

  // Manager's review of worker results
  managerReview: Annotation<string>(),

  // Final synthesized output from manager
  finalOutput: Annotation<string>(),

  // Next node to execute (for routing)
  next: Annotation<string>(),

  // Messages for LLM conversation with tools
  messages: Annotation<any[]>({
    reducer: (current, update) => [...current, ...update],
    default: () => [],
  }),

  // Flag to indicate if there are pending tool calls
  pendingToolCalls: Annotation<boolean>({
    reducer: (_, update) => update,
    default: () => false,
  }),

  // Track which worker is currently active (for tool routing)
  currentWorker: Annotation<string>({
    reducer: (_, update) => update,
    default: () => '',
  }),
});

export type HierarchicalState = typeof HierarchicalStateAnnotation.State;
