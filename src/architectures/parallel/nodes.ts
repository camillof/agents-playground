import Mustache from 'mustache';
import { loadPrompt } from '../../shared/utils/prompt.js';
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

  const llm = LLMFactory.create();
  const modelName = LLMFactory.getProviderName();

  const promptTemplate = loadPrompt('src/architectures/parallel/prompts/agent-a-intro.mustache');
  const prompt = Mustache.render(promptTemplate, { input: state.input });

  logger.llmCall(prompt, modelName);
  const response = await llm.invoke(prompt);
  const introduction = response.content as string;
  logger.llmResponse(introduction);

  logger.thinking('Introduction complete');
  logger.agentComplete('Agent A', 'Introduction section ready');

  return {
    parallelResults: { agentA: introduction },
  };
}

/**
 * AGENT B - Main Content Agent
 * Handles creating the main content/body
 */
export async function agentB(state: ParallelState): Promise<Partial<ParallelState>> {
  logger.agentStart('Agent B (Main Content)', 'Core Content Generation', state.input);

  const llm = LLMFactory.create();
  const modelName = LLMFactory.getProviderName();

  const promptTemplate = loadPrompt('src/architectures/parallel/prompts/agent-b-main.mustache');
  const prompt = Mustache.render(promptTemplate, { input: state.input });

  logger.llmCall(prompt, modelName);
  const response = await llm.invoke(prompt);
  const mainContent = response.content as string;
  logger.llmResponse(mainContent);

  logger.thinking('Main content complete');
  logger.agentComplete('Agent B', 'Main content section ready');

  return {
    parallelResults: { agentB: mainContent },
  };
}

/**
 * AGENT C - Conclusion Agent
 * Handles creating the conclusion section
 */
export async function agentC(state: ParallelState): Promise<Partial<ParallelState>> {
  logger.agentStart('Agent C (Conclusion)', 'Conclusion Generation', state.input);

  const llm = LLMFactory.create();
  const modelName = LLMFactory.getProviderName();

  const promptTemplate = loadPrompt('src/architectures/parallel/prompts/agent-c-conclusion.mustache');
  const prompt = Mustache.render(promptTemplate, { input: state.input });

  logger.llmCall(prompt, modelName);
  const response = await llm.invoke(prompt);
  const conclusion = response.content as string;
  logger.llmResponse(conclusion);

  logger.thinking('Conclusion complete');
  logger.agentComplete('Agent C', 'Conclusion section ready');

  return {
    parallelResults: { agentC: conclusion },
  };
}

/**
 * AGGREGATOR NODE
 * Combines all parallel results into final output
 */
export async function aggregatorNode(state: ParallelState): Promise<Partial<ParallelState>> {
  logger.parallelComplete(state.parallelResults);
  logger.agentStart('Aggregator', 'Result Combination', 'All parallel results');

  const llm = LLMFactory.create();
  const modelName = LLMFactory.getProviderName();

  const introduction = state.parallelResults.agentA || '';
  const mainContent = state.parallelResults.agentB || '';
  const conclusion = state.parallelResults.agentC || '';

  const promptTemplate = loadPrompt('src/architectures/parallel/prompts/aggregator.mustache');
  const prompt = Mustache.render(promptTemplate, {
    input: state.input,
    introduction,
    mainContent,
    conclusion
  });

  logger.llmCall(prompt, modelName);
  const response = await llm.invoke(prompt);
  const aggregated = response.content as string;
  logger.llmResponse(aggregated);

  logger.thinking('Aggregation complete!');
  logger.agentComplete('Aggregator', 'Final output assembled');

  return {
    aggregatedOutput: aggregated,
  };
}