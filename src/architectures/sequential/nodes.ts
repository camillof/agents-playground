import Mustache from 'mustache';
import { loadPrompt } from '../../shared/utils/prompt.js';
import { SequentialState } from '../../shared/types/state.js';
import { LLMFactory } from '../../shared/config/llm-factory.js';
import { AgentLogger } from '../../shared/logging/logger.js';

const logger = new AgentLogger('Sequential');

/**
 * ANALYZER NODE
 * First agent in the sequence - analyzes and structures the input
 */
export async function analyzerNode(state: SequentialState): Promise<Partial<SequentialState>> {
  logger.agentStart('Analyzer', 'Input Analysis', state.input);

  const llm = LLMFactory.create();
  const modelName = LLMFactory.getProviderName();

  const promptTemplate = loadPrompt('src/architectures/sequential/prompts/analyzer.mustache');
  const prompt = Mustache.render(promptTemplate, { input: state.input });

  logger.llmCall(prompt, modelName);
  const response = await llm.invoke(prompt);
  const analysis = response.content as string;
  logger.llmResponse(analysis);

  logger.thinking('Analysis complete, passing to next agent...');
  logger.agentComplete('Analyzer', analysis);

  return {
    intermediateResults: [`[Analyzer] ${analysis}`],
  };
}

/**
 * PROCESSOR NODE
 * Second agent in the sequence - processes the analyzed data
 */
export async function processorNode(state: SequentialState): Promise<Partial<SequentialState>> {
  const previousResult = state.intermediateResults[state.intermediateResults.length - 1];
  logger.agentStart('Processor', 'Data Processing', previousResult);

  const llm = LLMFactory.create();
  const modelName = LLMFactory.getProviderName();

  const promptTemplate = loadPrompt('src/architectures/sequential/prompts/processor.mustache');
  const prompt = Mustache.render(promptTemplate, {
    input: state.input,
    previousResult
  });

  logger.llmCall(prompt, modelName);
  const response = await llm.invoke(prompt);
  const processed = response.content as string;
  logger.llmResponse(processed);

  logger.thinking('Processing complete, passing to synthesizer...');
  logger.agentComplete('Processor', processed);

  return {
    intermediateResults: [`[Processor] ${processed}`],
  };
}

/**
 * SYNTHESIZER NODE
 * Third agent in the sequence - synthesizes the final output
 */
export async function synthesizerNode(state: SequentialState): Promise<Partial<SequentialState>> {
  const allResults = state.intermediateResults.join('\n\n---\n\n');
  logger.agentStart('Synthesizer', 'Result Synthesis', 'All previous results');

  const llm = LLMFactory.create();
  const modelName = LLMFactory.getProviderName();

  const promptTemplate = loadPrompt('src/architectures/sequential/prompts/synthesizer.mustache');
  const prompt = Mustache.render(promptTemplate, {
    input: state.input,
    allResults
  });

  logger.llmCall(prompt, modelName);
  const response = await llm.invoke(prompt);
  const finalOutput = response.content as string;
  logger.llmResponse(finalOutput);

  logger.thinking('Synthesis complete!');
  logger.agentComplete('Synthesizer', finalOutput);

  return {
    finalOutput,
  };
}