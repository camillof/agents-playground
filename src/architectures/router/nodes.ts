import Mustache from 'mustache';
import { loadPrompt } from '../../shared/utils/prompt.js';
import { RouterState } from '../../shared/types/state.js';
import { LLMFactory } from '../../shared/config/llm-factory.js';
import { AgentLogger } from '../../shared/logging/logger.js';
import { calculatorTool } from '../../shared/tools/calculator.js';
import { searchTool } from '../../shared/tools/search.js';
import { AIMessage } from '@langchain/core/messages';
import { ToolMessage } from '@langchain/core/messages';

const logger = new AgentLogger('Router');

/**
 * ROUTER NODE
 * Classifies the input and routes to the appropriate specialist
 */
export async function routerNode(state: RouterState): Promise<Partial<RouterState>> {
  logger.agentStart('Router', 'Task Classification', state.input);

  const llm = LLMFactory.create();
  const modelName = LLMFactory.getProviderName();

  const promptTemplate = loadPrompt('src/architectures/router/prompts/router-classify.mustache');
  const prompt = Mustache.render(promptTemplate, { input: state.input });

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
}

/**
 * MATH SPECIALIST NODE
 * Handles mathematical and calculation tasks
 */
export async function mathSpecialistNode(state: RouterState): Promise<Partial<RouterState>> {
  logger.agentStart('Math Specialist', 'Mathematical Processing', state.input);

  const baseLlm = LLMFactory.create();
  const llm = baseLlm.bindTools ? baseLlm.bindTools([calculatorTool]) : baseLlm;
  const modelName = LLMFactory.getProviderName();

  const messages = state.messages || [];
  
  // Add user request if no messages yet
  if (messages.length === 0) {
    const promptTemplate = loadPrompt('src/architectures/router/prompts/math-specialist.mustache');
    const content = Mustache.render(promptTemplate, { input: state.input });
    
    messages.push({
      role: 'user',
      content,
    });
  }

  logger.llmCall(messages[messages.length - 1].content as string, modelName);
  const response = await llm.invoke(messages);
  logger.llmResponse(response.content as string || 'Tool call requested');

  const newMessages = [...messages, response];

  // Check if tool calls were made
  if (response.tool_calls && response.tool_calls.length > 0) {
    logger.thinking(`Requesting ${response.tool_calls.length} tool call(s)`);
    return {
      messages: newMessages,
      pendingToolCalls: true,
    };
  }

  // Final response
  const output = response.content as string;
  logger.thinking('Mathematical analysis complete');
  logger.agentComplete('Math Specialist', output);

  return {
    messages: newMessages,
    specialistOutput: output,
    pendingToolCalls: false,
  };
}

/**
 * TEXT SPECIALIST NODE
 * Handles writing and content generation tasks
 */
export async function textSpecialistNode(state: RouterState): Promise<Partial<RouterState>> {
  logger.agentStart('Text Specialist', 'Content Generation', state.input);

  const baseLlm = LLMFactory.create();
  const llm = baseLlm.bindTools ? baseLlm.bindTools([searchTool]) : baseLlm;
  const modelName = LLMFactory.getProviderName();

  const messages = state.messages || [];
  
  // Add user request if no messages yet
  if (messages.length === 0) {
    const promptTemplate = loadPrompt('src/architectures/router/prompts/text-specialist.mustache');
    const content = Mustache.render(promptTemplate, { input: state.input });
    
    messages.push({
      role: 'user',
      content,
    });
  }

  logger.llmCall(messages[messages.length - 1].content as string, modelName);
  const response = await llm.invoke(messages);
  logger.llmResponse(response.content as string || 'Tool call requested');

  const newMessages = [...messages, response];

  // Check if tool calls were made
  if (response.tool_calls && response.tool_calls.length > 0) {
    logger.thinking(`Requesting ${response.tool_calls.length} tool call(s)`);
    return {
      messages: newMessages,
      pendingToolCalls: true,
    };
  }

  // Final response
  const output = response.content as string;
  logger.thinking('Content generation complete');
  logger.agentComplete('Text Specialist', output);

  return {
    messages: newMessages,
    specialistOutput: output,
    pendingToolCalls: false,
  };
}

/**
 * CODE SPECIALIST NODE
 * Handles programming and technical implementation tasks
 */
export async function codeSpecialistNode(state: RouterState): Promise<Partial<RouterState>> {
  logger.agentStart('Code Specialist', 'Code Implementation', state.input);

  const llm = LLMFactory.create();
  const modelName = LLMFactory.getProviderName();

  const promptTemplate = loadPrompt('src/architectures/router/prompts/code-specialist.mustache');
  const prompt = Mustache.render(promptTemplate, { input: state.input });

  logger.llmCall(prompt, modelName);
  const response = await llm.invoke(prompt);
  const output = response.content as string;
  logger.llmResponse(output);

  logger.thinking('Code implementation complete');
  logger.agentComplete('Code Specialist', output);

  return {
    specialistOutput: output,
  };
}

/**
 * TOOL EXECUTION NODE
 * Executes tool calls from specialist agents
 */
export async function toolNode(state: RouterState): Promise<Partial<RouterState>> {
  const messages = state.messages || [];
  const lastMessage = messages[messages.length - 1];

  if (!lastMessage || !lastMessage.tool_calls || lastMessage.tool_calls.length === 0) {
    logger.thinking('No tool calls to execute');
    return { pendingToolCalls: false };
  }

  logger.thinking(`Executing ${lastMessage.tool_calls.length} tool call(s)`);

  const toolResults: any[] = [];
  const tools = [calculatorTool, searchTool];
  const toolMap = new Map(tools.map(t => [t.name, t]));

  for (const toolCall of lastMessage.tool_calls) {
    const tool = toolMap.get(toolCall.name);
    
    if (!tool) {
      logger.error('Tool not found', new Error(`Tool ${toolCall.name} not found`));
      toolResults.push(
        new ToolMessage({
          tool_call_id: toolCall.id,
          content: `Error: Tool ${toolCall.name} not found`,
        })
      );
      continue;
    }

    logger.thinking(`Calling tool: ${toolCall.name} with args: ${JSON.stringify(toolCall.args)}`);
    const result = await tool.func(toolCall.args);
    logger.thinking(`Tool result: ${result}`);
    
    toolResults.push(
      new ToolMessage({
        tool_call_id: toolCall.id,
        content: result,
      })
    );
  }

  return {
    messages: toolResults,
    pendingToolCalls: false,
  };
}
