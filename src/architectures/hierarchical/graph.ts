import { StateGraph, END } from '@langchain/langgraph';
import { HierarchicalStateAnnotation, HierarchicalState } from '../../shared/types/state.js';
import { managerNode, researchWorkerNode, analysisWorkerNode, writingWorkerNode, toolNode } from './nodes.js';
import { AgentLogger } from '../../shared/logging/logger.js';
import { saveMermaidGraph } from '../../shared/logging/graph-drawer.js';

const logger = new AgentLogger('Hierarchical');

/**
 * Routing function - manager decides where to go next
 */
function routeManager(state: HierarchicalState): string {
  const next = state.next;

  if (next === '__end__') {
    logger.transition('manager', 'end', 'All work complete');
    return END;
  }

  logger.transition('manager', next, `Delegating to ${next} worker`);
  return next;
}

/**
 * Routing function - decides whether to call tools or continue
 */
function shouldCallTool(state: HierarchicalState): string {
  const hasPendingTools = state.pendingToolCalls === true;

  if (hasPendingTools) {
    logger.transition('worker', 'tools', 'Tool calls requested');
    return 'tools';
  }

  logger.transition('worker', 'manager', 'No tool calls, returning to manager');
  return 'manager';
}

/**
 * Create and compile the Hierarchical architecture graph
 *
 * Flow: Manager → Worker 1 → Manager → Worker 2 → Manager → ... → Final Output
 *
 * The manager coordinates multiple workers, reviewing their work and delegating next steps.
 */
export function createHierarchicalGraph() {
  const workflow = new StateGraph(HierarchicalStateAnnotation)
    // Add manager node
    .addNode('manager', managerNode)

    // Add worker nodes
    .addNode('research', researchWorkerNode)
    .addNode('analysis', analysisWorkerNode)
    .addNode('writing', writingWorkerNode)

    // Add tool execution node
    .addNode('tools', toolNode)

    // Start with manager
    .addEdge('__start__', 'manager')

    // Manager conditionally routes to workers or end
    .addConditionalEdges('manager', routeManager, {
      research: 'research',
      analysis: 'analysis',
      writing: 'writing',
      [END]: END,
    })

    // Research worker can call tools or return to manager
    .addConditionalEdges('research', shouldCallTool, {
      tools: 'tools',
      manager: 'manager',
    })

    // Analysis and writing workers return directly to manager (no tools)
    .addEdge('analysis', 'manager')
    .addEdge('writing', 'manager')

    // After tools are executed, loop back to research worker (only worker that uses tools)
    .addEdge('tools', 'research');

  const compiled = workflow.compile();
  saveMermaidGraph(compiled, 'hierarchical').catch(console.error);
  return compiled;
}

/**
 * Run the hierarchical architecture with a given input
 */
export async function runHierarchical(input: string) {
  logger.architectureStart(
    'Hierarchical (Manager/Worker)',
    'Manager coordinates specialized workers.\nWorkers report back to manager who synthesizes final output.'
  );

  const graph = createHierarchicalGraph();

  try {
    const result = await graph.invoke({
      task: input,
      managerPlan: '',
      workerResults: {},
      managerReview: '',
      finalOutput: '',
      next: '',
      messages: [],
      pendingToolCalls: false,
      currentWorker: '',
    }, { recursionLimit: 100 }); // https://docs.langchain.com/oss/javascript/langgraph/GRAPH_RECURSION_LIMIT/

    logger.success('All workers completed, manager synthesized final output');
    logger.finalResult(result.finalOutput);

    return result;
  } catch (error) {
    logger.error('Hierarchical architecture failed', error as Error);
    throw error;
  }
}

// If run directly, execute with example task
if (import.meta.url === `file://${process.argv[1]}`) {
  const exampleTask = 'Write a comprehensive blog post about the benefits of TypeScript, including code examples and real-world use cases.';

  runHierarchical(exampleTask)
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Failed to run hierarchical architecture:', error);
      process.exit(1);
    });
}
