import { Annotation } from '@langchain/langgraph';

/**
 * State type definitions for Router architecture
 * Uses LangGraph's Annotation system for type-safe state management
 */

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
