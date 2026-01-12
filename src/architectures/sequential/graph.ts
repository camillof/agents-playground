import { StateGraph } from '@langchain/langgraph';
import { SequentialStateAnnotation, SequentialState } from '../../shared/types/state.js';
import { analyzerNode, processorNode, synthesizerNode } from './nodes.js';
import { AgentLogger } from '../../shared/logging/logger.js';
import { saveMermaidGraph } from '../../shared/logging/graph-drawer.js';

const logger = new AgentLogger('Sequential');

/**
 * Create and compile the Sequential architecture graph
 *
 * Flow: Input → Analyzer → Processor → Synthesizer → Output
 *
 * This is the simplest architecture where agents execute in a fixed linear order.
 * Each agent builds upon the output of the previous agent.
 */
export function createSequentialGraph() {
  // Create the state graph with our annotation
  const workflow = new StateGraph(SequentialStateAnnotation)
    // Add nodes for each agent
    .addNode('analyzer', analyzerNode)
    .addNode('processor', processorNode)
    .addNode('synthesizer', synthesizerNode)

    // Define the linear flow
    .addEdge('__start__', 'analyzer')
    .addEdge('analyzer', 'processor')
    .addEdge('processor', 'synthesizer')
    .addEdge('synthesizer', '__end__');

  const compiled = workflow.compile();
  saveMermaidGraph(compiled, 'sequential').catch(console.error);
  return compiled;
}

/**
 * Run the sequential architecture with a given input
 */
export async function runSequential(input: string) {
  logger.architectureStart(
    'Sequential (Chain)',
    'Agents execute in a fixed linear order.\nEach agent builds on the output of the previous agent.'
  );

  const graph = createSequentialGraph();

  try {
    // Execute the graph
    const result = await graph.invoke({
      input,
      intermediateResults: [],
      finalOutput: '',
    });

    // Display transitions
    logger.transition('analyzer', 'processor', 'Analysis complete');
    logger.transition('processor', 'synthesizer', 'Processing complete');
    logger.transition('synthesizer', 'end', 'Synthesis complete');

    // Display final result
    logger.finalResult(result.finalOutput);

    return result;
  } catch (error) {
    logger.error('Sequential architecture failed', error as Error);
    throw error;
  }
}

// If run directly, execute with example task
if (import.meta.url === `file://${process.argv[1]}`) {
  const exampleTask = 'Write a comprehensive blog post about the benefits of TypeScript, including code examples and real-world use cases.';

  runSequential(exampleTask)
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Failed to run sequential architecture:', error);
      process.exit(1);
    });
}
