import Mustache from 'mustache';
import { loadPrompt } from '../../shared/utils/prompt.js';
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

  const llm = LLMFactory.create();
  const modelName = LLMFactory.getProviderName();

  let prompt: string;

  if (isFirstIteration) {
    const promptTemplate = loadPrompt('src/architectures/reflection/prompts/generator-initial.mustache');
    prompt = Mustache.render(promptTemplate, { task: state.task });
  } else {
    const promptTemplate = loadPrompt('src/architectures/reflection/prompts/generator-revise.mustache');
    prompt = Mustache.render(promptTemplate, {
      task: state.task,
      draft: state.draft,
      critique: state.critique
    });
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
}

/**
 * CRITIC NODE
 * Reviews content and provides feedback
 */
export async function criticNode(state: ReflectionState): Promise<Partial<ReflectionState>> {
  logger.agentStart('Critic', 'Quality Review', state.draft);

  const llm = LLMFactory.create();
  const modelName = LLMFactory.getProviderName();

  const promptTemplate = loadPrompt('src/architectures/reflection/prompts/critic.mustache');
  const prompt = Mustache.render(promptTemplate, {
    task: state.task,
    iteration: state.iteration,
    draft: state.draft
  });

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
}