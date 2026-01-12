import { StateGraph } from '@langchain/langgraph';
import { ParallelStateAnnotation, ParallelState } from '../../shared/types/state.js';
import { agentA, agentB, agentC, aggregatorNode } from './nodes.js';
import { AgentLogger } from '../../shared/logging/logger.js';
import { saveMermaidGraph } from '../../shared/logging/graph-drawer.js';

const logger = new AgentLogger('Parallel');

/**
 * Create and compile the Parallel architecture graph
 *
 * Flow: Input → [Agent A | Agent B | Agent C] → Aggregator → Output
 *
 * Multiple agents execute simultaneously (fan-out), then results are combined (fan-in).
 */
export function createParallelGraph() {
  const workflow = new StateGraph(ParallelStateAnnotation)
    // Add parallel agent nodes
    .addNode('agentA', agentA)
    .addNode('agentB', agentB)
    .addNode('agentC', agentC)

    // Add aggregator node
    .addNode('aggregator', aggregatorNode)

    // Fan-out: Start connects to all three agents (parallel execution)
    .addEdge('__start__', 'agentA')
    .addEdge('__start__', 'agentB')
    .addEdge('__start__', 'agentC')

    // Fan-in: All agents connect to aggregator
    .addEdge('agentA', 'aggregator')
    .addEdge('agentB', 'aggregator')
    .addEdge('agentC', 'aggregator')

    // Aggregator connects to end
    .addEdge('aggregator', '__end__');

  const compiled = workflow.compile();
  saveMermaidGraph(compiled, 'parallel').catch(console.error);
  return compiled;
}

/**
 * Run the parallel architecture with a given input
 */
export async function runParallel(input: string) {
  logger.architectureStart(
    'Parallel/Concurrent',
    'Multiple agents execute simultaneously.\nResults are aggregated at the end.'
  );

  logger.parallelStart(['Agent A (Introduction)', 'Agent B (Main Content)', 'Agent C (Conclusion)']);

  const graph = createParallelGraph();

  try {
    const result = await graph.invoke({
      input,
      parallelResults: {},
      aggregatedOutput: '',
    });

    logger.transition('parallel agents', 'aggregator', 'All parallel tasks complete');
    logger.transition('aggregator', 'end', 'Aggregation complete');
    logger.finalResult(result.aggregatedOutput);

    return result;
  } catch (error) {
    logger.error('Parallel architecture failed', error as Error);
    throw error;
  }
}

// If run directly, execute with example task
if (import.meta.url === `file://${process.argv[1]}`) {
  const exampleTask = 'Write a comprehensive blog post about the benefits of TypeScript, including code examples and real-world use cases.';

  runParallel(exampleTask)
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Failed to run parallel architecture:', error);
      process.exit(1);
    });
}
