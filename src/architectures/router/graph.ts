import { StateGraph, END } from '@langchain/langgraph';
import { RouterStateAnnotation, RouterState } from '../../shared/types/state.js';
import { routerNode, mathSpecialistNode, textSpecialistNode, codeSpecialistNode } from './nodes.js';
import { AgentLogger } from '../../shared/logging/logger.js';

const logger = new AgentLogger('Router');

/**
 * Routing function - decides which specialist to invoke
 */
function routeToSpecialist(state: RouterState): string {
  const decision = state.routerDecision;

  logger.transition('router', decision, `Routing to ${decision} specialist`);

  return decision;
}

/**
 * Create and compile the Router architecture graph
 *
 * Flow: Input → Router → [Math|Text|Code] Specialist → Output
 *
 * The router classifies the input and conditionally routes to the appropriate specialist.
 */
export function createRouterGraph() {
  const workflow = new StateGraph(RouterStateAnnotation)
    // Add the router node
    .addNode('router', routerNode)

    // Add specialist nodes
    .addNode('math', mathSpecialistNode)
    .addNode('text', textSpecialistNode)
    .addNode('code', codeSpecialistNode)

    // Start with router
    .addEdge('__start__', 'router')

    // Conditional routing from router to specialists
    .addConditionalEdges(
      'router',
      routeToSpecialist,
      {
        math: 'math',
        text: 'text',
        code: 'code',
      }
    )

    // All specialists end
    .addEdge('math', '__end__')
    .addEdge('text', '__end__')
    .addEdge('code', '__end__');

  return workflow.compile();
}

/**
 * Run the router architecture with a given input
 */
export async function runRouter(input: string) {
  logger.architectureStart(
    'Router',
    'Routes tasks to specialized agents based on classification.\nEach specialist handles a specific type of task.'
  );

  const graph = createRouterGraph();

  try {
    const result = await graph.invoke({
      input,
      routerDecision: '',
      routerReasoning: '',
      specialistOutput: '',
    });

    logger.transition(result.routerDecision, 'end', 'Specialist completed task');
    logger.finalResult(result.specialistOutput);

    return result;
  } catch (error) {
    logger.error('Router architecture failed', error as Error);
    throw error;
  }
}

// If run directly, execute with example task
if (import.meta.url === `file://${process.argv[1]}`) {
  const exampleTask = 'Write a comprehensive blog post about the benefits of TypeScript, including code examples and real-world use cases.';

  runRouter(exampleTask)
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Failed to run router architecture:', error);
      process.exit(1);
    });
}
