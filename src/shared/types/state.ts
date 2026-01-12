import { Annotation } from '@langchain/langgraph';

/**
 * State type definitions for all multi-agent architectures
 * Uses LangGraph's Annotation system for type-safe state management
 */

// =============================================================================
// SEQUENTIAL ARCHITECTURE STATE
// =============================================================================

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

// =============================================================================
// ROUTER ARCHITECTURE STATE
// =============================================================================

export const RouterStateAnnotation = Annotation.Root({
  // Original user input/task
  input: Annotation<string>,

  // Router's classification decision
  routerDecision: Annotation<string>(),

  // Reasoning behind the routing decision
  routerReasoning: Annotation<string>(),

  // Output from the selected specialist agent
  specialistOutput: Annotation<string>(),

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
});

export type RouterState = typeof RouterStateAnnotation.State;

// =============================================================================
// PARALLEL ARCHITECTURE STATE
// =============================================================================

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

// =============================================================================
// REFLECTION ARCHITECTURE STATE
// =============================================================================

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

// =============================================================================
// HIERARCHICAL ARCHITECTURE STATE
// =============================================================================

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

// =============================================================================
// COMMON TYPES
// =============================================================================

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
