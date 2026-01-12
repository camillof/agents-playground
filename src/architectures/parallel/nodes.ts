import { ParallelState } from '../../shared/types/state.js';
import { LLMFactory } from '../../shared/config/llm-factory.js';
import { AgentLogger } from '../../shared/logging/logger.js';

const logger = new AgentLogger('Parallel');

/**
 * AGENT A - Introduction Agent
 * Handles creating the introduction section
 */
export async function agentA(state: ParallelState): Promise<Partial<ParallelState>> {
  logger.agentStart('Agent A (Introduction)', 'Introduction Generation', state.input);

  try {
    const llm = LLMFactory.create();
    const modelName = LLMFactory.getProviderName();

    const prompt = `You are Agent A in a parallel multi-agent system working on: "${state.input}"

Your specific role: Create an engaging INTRODUCTION section only.

Requirements:
- Hook the reader
- Provide context
- Set up what's to come
- Keep it concise (2-3 paragraphs)

Write ONLY the introduction section.`;

    logger.llmCall(prompt, modelName);
    const response = await llm.invoke(prompt);
    const introduction = response.content as string;
    logger.llmResponse(introduction);

    logger.thinking('Introduction complete');
    logger.agentComplete('Agent A', 'Introduction section ready');

    return {
      parallelResults: { agentA: introduction },
    };
  } catch (error) {
    logger.error('Agent A failed', error as Error);
    throw error;
  }
}

/**
 * AGENT B - Main Content Agent
 * Handles creating the main content/body
 */
export async function agentB(state: ParallelState): Promise<Partial<ParallelState>> {
  logger.agentStart('Agent B (Main Content)', 'Core Content Generation', state.input);

  try {
    const llm = LLMFactory.create();
    const modelName = LLMFactory.getProviderName();

    const prompt = `You are Agent B in a parallel multi-agent system working on: "${state.input}"

Your specific role: Create the MAIN CONTENT/BODY section only.

Requirements:
- Provide detailed information
- Include examples where appropriate
- Cover key points thoroughly
- Be comprehensive but organized

Write ONLY the main content section (without introduction or conclusion).`;

    logger.llmCall(prompt, modelName);
    const response = await llm.invoke(prompt);
    const mainContent = response.content as string;
    logger.llmResponse(mainContent);

    logger.thinking('Main content complete');
    logger.agentComplete('Agent B', 'Main content section ready');

    return {
      parallelResults: { agentB: mainContent },
    };
  } catch (error) {
    logger.error('Agent B failed', error as Error);
    throw error;
  }
}

/**
 * AGENT C - Conclusion Agent
 * Handles creating the conclusion section
 */
export async function agentC(state: ParallelState): Promise<Partial<ParallelState>> {
  logger.agentStart('Agent C (Conclusion)', 'Conclusion Generation', state.input);

  try {
    const llm = LLMFactory.create();
    const modelName = LLMFactory.getProviderName();

    const prompt = `You are Agent C in a parallel multi-agent system working on: "${state.input}"

Your specific role: Create a strong CONCLUSION section only.

Requirements:
- Summarize key points
- Provide final thoughts
- Include call-to-action or next steps
- Leave lasting impression

Write ONLY the conclusion section.`;

    logger.llmCall(prompt, modelName);
    const response = await llm.invoke(prompt);
    const conclusion = response.content as string;
    logger.llmResponse(conclusion);

    logger.thinking('Conclusion complete');
    logger.agentComplete('Agent C', 'Conclusion section ready');

    return {
      parallelResults: { agentC: conclusion },
    };
  } catch (error) {
    logger.error('Agent C failed', error as Error);
    throw error;
  }
}

/**
 * AGGREGATOR NODE
 * Combines all parallel results into final output
 */
export async function aggregatorNode(state: ParallelState): Promise<Partial<ParallelState>> {
  logger.parallelComplete(state.parallelResults);
  logger.agentStart('Aggregator', 'Result Combination', 'All parallel results');

  try {
    const llm = LLMFactory.create();
    const modelName = LLMFactory.getProviderName();

    const introduction = state.parallelResults.agentA || '';
    const mainContent = state.parallelResults.agentB || '';
    const conclusion = state.parallelResults.agentC || '';

    const prompt = `You are an Aggregator agent in a parallel multi-agent system.

Original task: ${state.input}

You have received three sections created in parallel:

INTRODUCTION:
${introduction}

MAIN CONTENT:
${mainContent}

CONCLUSION:
${conclusion}

Your role: Combine these sections into a cohesive, well-flowing final output. Ensure smooth transitions between sections and overall coherence. Make minor adjustments for flow but preserve the content.`;

    logger.llmCall(prompt, modelName);
    const response = await llm.invoke(prompt);
    const aggregated = response.content as string;
    logger.llmResponse(aggregated);

    logger.thinking('Aggregation complete!');
    logger.agentComplete('Aggregator', 'Final output assembled');

    return {
      aggregatedOutput: aggregated,
    };
  } catch (error) {
    logger.error('Aggregator failed', error as Error);
    throw error;
  }
}
