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

  try {
    const llm = LLMFactory.create();
    const modelName = LLMFactory.getProviderName();

    const prompt = `You are an Analyzer agent in a sequential multi-agent system.

Your role: Analyze the user's request and break it down into a structured plan.

User Request: ${state.input}

Provide a structured analysis including:
1. Main objective
2. Key components needed
3. Suggested approach
4. Important considerations

Keep your analysis concise but thorough.`;

    logger.llmCall(prompt, modelName);
    const response = await llm.invoke(prompt);
    const analysis = response.content as string;
    logger.llmResponse(analysis);

    logger.thinking('Analysis complete, passing to next agent...');
    logger.agentComplete('Analyzer', analysis);

    return {
      intermediateResults: [`[Analyzer] ${analysis}`],
    };
  } catch (error) {
    logger.error('Analyzer failed', error as Error);
    throw error;
  }
}

/**
 * PROCESSOR NODE
 * Second agent in the sequence - processes the analyzed data
 */
export async function processorNode(state: SequentialState): Promise<Partial<SequentialState>> {
  const previousResult = state.intermediateResults[state.intermediateResults.length - 1];
  logger.agentStart('Processor', 'Data Processing', previousResult);

  try {
    const llm = LLMFactory.create();
    const modelName = LLMFactory.getProviderName();

    const prompt = `You are a Processor agent in a sequential multi-agent system.

Your role: Take the analysis from the previous agent and develop detailed content based on it.

Original Request: ${state.input}

Previous Analysis:
${previousResult}

Based on this analysis, create detailed content that addresses the main objective. Be specific and thorough.`;

    logger.llmCall(prompt, modelName);
    const response = await llm.invoke(prompt);
    const processed = response.content as string;
    logger.llmResponse(processed);

    logger.thinking('Processing complete, passing to synthesizer...');
    logger.agentComplete('Processor', processed);

    return {
      intermediateResults: [`[Processor] ${processed}`],
    };
  } catch (error) {
    logger.error('Processor failed', error as Error);
    throw error;
  }
}

/**
 * SYNTHESIZER NODE
 * Third agent in the sequence - synthesizes the final output
 */
export async function synthesizerNode(state: SequentialState): Promise<Partial<SequentialState>> {
  const allResults = state.intermediateResults.join('\n\n---\n\n');
  logger.agentStart('Synthesizer', 'Result Synthesis', 'All previous results');

  try {
    const llm = LLMFactory.create();
    const modelName = LLMFactory.getProviderName();

    const prompt = `You are a Synthesizer agent in a sequential multi-agent system.

Your role: Take all previous agent outputs and create a polished, final response.

Original Request: ${state.input}

All Previous Agent Outputs:
${allResults}

Synthesize this into a comprehensive, well-structured final output that fully addresses the original request. Make it clear, complete, and ready to present to the user.`;

    logger.llmCall(prompt, modelName);
    const response = await llm.invoke(prompt);
    const finalOutput = response.content as string;
    logger.llmResponse(finalOutput);

    logger.thinking('Synthesis complete!');
    logger.agentComplete('Synthesizer', finalOutput);

    return {
      finalOutput,
    };
  } catch (error) {
    logger.error('Synthesizer failed', error as Error);
    throw error;
  }
}
