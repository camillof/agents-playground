import { RouterState } from '../../shared/types/state.js';
import { LLMFactory } from '../../shared/config/llm-factory.js';
import { AgentLogger } from '../../shared/logging/logger.js';
import { calculatorTool } from '../../shared/tools/calculator.js';
import { searchTool } from '../../shared/tools/search.js';

const logger = new AgentLogger('Router');

/**
 * ROUTER NODE
 * Classifies the input and routes to the appropriate specialist
 */
export async function routerNode(state: RouterState): Promise<Partial<RouterState>> {
  logger.agentStart('Router', 'Task Classification', state.input);

  try {
    const llm = LLMFactory.create();
    const modelName = LLMFactory.getProviderName();

    const prompt = `You are a Router agent in a multi-agent system.

Your role: Analyze the user's request and classify it into ONE of these categories:
- "math" - for mathematical calculations, equations, or numerical problems
- "text" - for writing, content generation, or text-based tasks
- "code" - for programming, code examples, or technical implementation

User Request: ${state.input}

Respond with ONLY the category name (math, text, or code) and a brief one-sentence reason.
Format: CATEGORY: reason`;

    logger.llmCall(prompt, modelName);
    const response = await llm.invoke(prompt);
    const responseText = response.content as string;
    logger.llmResponse(responseText);

    // Parse the response
    const lines = responseText.toLowerCase().split(':');
    let decision = 'text'; // default
    let reasoning = responseText;

    if (lines.length >= 2) {
      const category = lines[0].trim();
      if (category.includes('math')) decision = 'math';
      else if (category.includes('code')) decision = 'code';
      else if (category.includes('text')) decision = 'text';
      reasoning = lines.slice(1).join(':').trim();
    }

    logger.routerDecision(decision, reasoning);
    logger.agentComplete('Router', decision);

    return {
      routerDecision: decision,
      routerReasoning: reasoning,
    };
  } catch (error) {
    logger.error('Router failed', error as Error);
    throw error;
  }
}

/**
 * MATH SPECIALIST NODE
 * Handles mathematical and calculation tasks
 */
export async function mathSpecialistNode(state: RouterState): Promise<Partial<RouterState>> {
  logger.agentStart('Math Specialist', 'Mathematical Processing', state.input);

  try {
    const baseLlm = LLMFactory.create();
    const llm = baseLlm.bindTools ? baseLlm.bindTools([calculatorTool]) : baseLlm;
    const modelName = LLMFactory.getProviderName();

    const prompt = `You are a Math Specialist agent.

Your role: Solve mathematical problems and provide clear explanations.

User Request: ${state.input}

You have access to a calculator tool for computations. Use it as much as possible.
Provide a clear, step-by-step solution with explanations.`;

    logger.llmCall(prompt, modelName);
    const response = await llm.invoke(prompt);
    const output = response.content as string;
    logger.llmResponse(output);

    logger.thinking('Mathematical analysis complete');
    logger.agentComplete('Math Specialist', output);

    return {
      specialistOutput: output,
    };
  } catch (error) {
    logger.error('Math Specialist failed', error as Error);
    throw error;
  }
}

/**
 * TEXT SPECIALIST NODE
 * Handles writing and content generation tasks
 */
export async function textSpecialistNode(state: RouterState): Promise<Partial<RouterState>> {
  logger.agentStart('Text Specialist', 'Content Generation', state.input);

  try {
    const baseLlm = LLMFactory.create();
    const llm = baseLlm.bindTools ? baseLlm.bindTools([searchTool]) : baseLlm;
    const modelName = LLMFactory.getProviderName();

    const prompt = `You are a Text Specialist agent.

Your role: Create high-quality written content based on user requests.

User Request: ${state.input}

You have access to a search tool for research. Use it if you need information.
Provide well-structured, comprehensive, and engaging content.`;

    logger.llmCall(prompt, modelName);
    const response = await llm.invoke(prompt);
    const output = response.content as string;
    logger.llmResponse(output);

    logger.thinking('Content generation complete');
    logger.agentComplete('Text Specialist', output);

    return {
      specialistOutput: output,
    };
  } catch (error) {
    logger.error('Text Specialist failed', error as Error);
    throw error;
  }
}

/**
 * CODE SPECIALIST NODE
 * Handles programming and technical implementation tasks
 */
export async function codeSpecialistNode(state: RouterState): Promise<Partial<RouterState>> {
  logger.agentStart('Code Specialist', 'Code Implementation', state.input);

  try {
    const llm = LLMFactory.create();
    const modelName = LLMFactory.getProviderName();

    const prompt = `You are a Code Specialist agent.

Your role: Write clean, well-documented code with explanations.

User Request: ${state.input}

Provide:
1. Clear code implementation
2. Inline comments explaining key parts
3. Usage examples
4. Best practices and considerations`;

    logger.llmCall(prompt, modelName);
    const response = await llm.invoke(prompt);
    const output = response.content as string;
    logger.llmResponse(output);

    logger.thinking('Code implementation complete');
    logger.agentComplete('Code Specialist', output);

    return {
      specialistOutput: output,
    };
  } catch (error) {
    logger.error('Code Specialist failed', error as Error);
    throw error;
  }
}
