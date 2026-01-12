import { ReflectionState } from '../../shared/types/state.js';
import { LLMFactory } from '../../shared/config/llm-factory.js';
import { AgentLogger } from '../../shared/logging/logger.js';

const logger = new AgentLogger('Reflection');

/**
 * GENERATOR NODE
 * Creates or revises content based on critique
 */
export async function generatorNode(state: ReflectionState): Promise<Partial<ReflectionState>> {
  const isFirstIteration = state.iteration === 0;
  const isRevision = !isFirstIteration;

  if (isFirstIteration) {
    logger.agentStart('Generator', 'Initial Content Generation', state.task);
  } else {
    logger.reflectionIteration(state.iteration + 1, state.maxIterations);
    logger.agentStart('Generator', 'Content Revision', state.critique);
  }

  try {
    const llm = LLMFactory.create();
    const modelName = LLMFactory.getProviderName();

    let prompt: string;

    if (isFirstIteration) {
      prompt = `You are a Generator agent in a reflection-based multi-agent system.

Your role: Create initial content for the following task.

Task: ${state.task}

Create comprehensive, well-structured content. This is your first draft, so be thorough but know that it will be reviewed and potentially revised.`;
    } else {
      prompt = `You are a Generator agent in a reflection-based multi-agent system.

Your role: REVISE your previous work based on critique.

Original Task: ${state.task}

Previous Draft:
${state.draft}

Critique/Feedback:
${state.critique}

Create an improved version that addresses the critique. Focus on the specific issues raised while maintaining what was good.`;
    }

    logger.llmCall(prompt, modelName);
    const response = await llm.invoke(prompt);
    const draft = response.content as string;
    logger.llmResponse(draft);

    logger.thinking(isRevision ? 'Revision complete, sending to critic...' : 'Initial draft complete, sending to critic...');
    logger.agentComplete('Generator', isRevision ? 'Revised draft created' : 'Initial draft created');

    return {
      draft,
      iteration: state.iteration + 1,
    };
  } catch (error) {
    logger.error('Generator failed', error as Error);
    throw error;
  }
}

/**
 * CRITIC NODE
 * Reviews content and provides feedback
 */
export async function criticNode(state: ReflectionState): Promise<Partial<ReflectionState>> {
  logger.agentStart('Critic', 'Quality Review', state.draft);

  try {
    const llm = LLMFactory.create();
    const modelName = LLMFactory.getProviderName();

    const prompt = `You are a Critic agent in a reflection-based multi-agent system.

Your role: Review the content and provide constructive feedback.

Original Task: ${state.task}

Current Draft (Iteration ${state.iteration}):
${state.draft}

Analyze the draft and provide:
1. What's working well
2. Areas that need improvement
3. Specific suggestions for enhancement
4. Overall quality assessment

Be constructive but honest. If the draft is excellent and ready, say so clearly.`;

    logger.llmCall(prompt, modelName);
    const response = await llm.invoke(prompt);
    const critique = response.content as string;
    logger.llmResponse(critique);

    // Simple heuristic to determine if output is acceptable
    // In a real system, this could be more sophisticated
    const isAcceptable =
      critique.toLowerCase().includes('excellent') ||
      critique.toLowerCase().includes('ready') ||
      critique.toLowerCase().includes('high quality') ||
      state.iteration >= state.maxIterations;

    if (isAcceptable) {
      logger.thinking('Quality acceptable or max iterations reached');
    } else {
      logger.thinking('Needs improvement, sending back to generator...');
    }

    logger.agentComplete('Critic', isAcceptable ? 'Accepted' : 'Needs revision');

    return {
      critique,
      isAcceptable,
    };
  } catch (error) {
    logger.error('Critic failed', error as Error);
    throw error;
  }
}
