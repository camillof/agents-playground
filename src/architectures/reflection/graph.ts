import { StateGraph, END } from '@langchain/langgraph';
import { ReflectionStateAnnotation, ReflectionState } from '../../shared/types/state.js';
import { generatorNode, criticNode } from './nodes.js';
import { AgentLogger } from '../../shared/logging/logger.js';
import { saveMermaidGraph } from '../../shared/logging/graph-drawer.js';

const logger = new AgentLogger('Reflection');

/**
 * Decision function - determines whether to continue iterating or end
 */
function shouldContinue(state: ReflectionState): string {
  // Check if we've reached max iterations
  if (state.iteration >= state.maxIterations) {
    logger.transition('critic', 'end', `Max iterations (${state.maxIterations}) reached`);
    return END;
  }

  // Check if output is acceptable
  if (state.isAcceptable) {
    logger.transition('critic', 'end', 'Quality accepted by critic');
    return END;
  }

  // Continue iterating
  logger.transition('critic', 'generator', 'Needs revision');
  return 'generator';
}

/**
 * Create and compile the Reflection architecture graph
 *
 * Flow: Input → Generator → Critic → (decision) → Generator (loop) or End
 *
 * The generator creates content, the critic reviews it, and the process repeats
 * until the output is acceptable or max iterations is reached.
 */
export function createReflectionGraph() {
  const workflow = new StateGraph(ReflectionStateAnnotation)
    // Add nodes
    .addNode('generator', generatorNode)
    .addNode('critic', criticNode)

    // Start with generator
    .addEdge('__start__', 'generator')

    // Generator always goes to critic
    .addEdge('generator', 'critic')

    // Critic conditionally goes back to generator or ends
    .addConditionalEdges(
      'critic',
      shouldContinue,
      {
        generator: 'generator',
        [END]: END,
      }
    );

  const compiled = workflow.compile();
  saveMermaidGraph(compiled, 'reflection').catch(console.error);
  return compiled;
}

/**
 * Run the reflection architecture with a given input
 */
export async function runReflection(input: string, maxIterations: number = 3) {
  logger.architectureStart(
    'Reflection/Critique',
    'Generator creates content, Critic reviews it.\nIterates until quality is acceptable or max iterations reached.'
  );

  const graph = createReflectionGraph();

  try {
    const result = await graph.invoke({
      task: input,
      draft: '',
      critique: '',
      revision: '',
      iteration: 0,
      maxIterations,
      isAcceptable: false,
    });

    logger.success(`Reflection complete after ${result.iteration} iteration(s)`);
    logger.finalResult({
      iterations: result.iteration,
      finalDraft: result.draft,
      finalCritique: result.critique,
    });

    return result;
  } catch (error) {
    logger.error('Reflection architecture failed', error as Error);
    throw error;
  }
}

// If run directly, execute with example task
if (import.meta.url === `file://${process.argv[1]}`) {
  const exampleTask = 'Write a comprehensive blog post about the benefits of TypeScript, including code examples and real-world use cases.';

  runReflection(exampleTask, 3)
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Failed to run reflection architecture:', error);
      process.exit(1);
    });
}
