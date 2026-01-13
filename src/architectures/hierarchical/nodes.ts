import Mustache from 'mustache';
import { loadPrompt } from '../../shared/utils/prompt.js';
import { ToolMessage } from '@langchain/core/messages';

import { env } from '../../shared/config/environment.js';
import { LLMFactory } from '../../shared/config/llm-factory.js';
import { AgentLogger } from '../../shared/logging/logger.js';
import { searchTool } from '../../shared/tools/search.js';
import { HierarchicalState } from '../../shared/types/state.js';
import { getSearchTool } from './utils.js';

const logger = new AgentLogger('Hierarchical');

/**
 * MANAGER NODE
 * Analyzes task and delegates to appropriate workers
 */
export async function managerNode(state: HierarchicalState): Promise<Partial<HierarchicalState>> {
  const isReview = Object.keys(state.workerResults).length > 0;

  if (isReview) {
    return managerReview(state);
  }
  return managerPlan(state);
}

/**
 * Manager's initial planning phase
 */
async function managerPlan(state: HierarchicalState): Promise<Partial<HierarchicalState>> {
  logger.agentStart('Manager', 'Task Analysis & Delegation', state.task);

  const llm = LLMFactory.create();
  const modelName = LLMFactory.getProviderName();

  const promptTemplate = loadPrompt('src/architectures/hierarchical/prompts/manager-plan.mustache');
  const prompt = Mustache.render(promptTemplate, { task: state.task });

  logger.llmCall(prompt, modelName);
  const response = await llm.invoke(prompt);
  const plan = response.content as string;
  logger.llmResponse(plan);

  const firstWorker = determineWorkerFromPlan(plan);

  logger.managerDelegation(firstWorker, 'Initial task assignment');
  logger.agentComplete('Manager', `Delegating to ${firstWorker} worker`);

  return {
    managerPlan: plan,
    next: firstWorker,
  };
}

function determineWorkerFromPlan(plan: string): string {
  const planLower = plan.toLowerCase();

  if (planLower.includes('research')) {
    return 'research';
  }
  if (planLower.includes('analysis')) {
    return 'analysis';
  }
  return 'writing';
}

/**
 * Manager's review phase
 */
async function managerReview(state: HierarchicalState): Promise<Partial<HierarchicalState>> {
  logger.agentStart('Manager', 'Worker Results Review', state.workerResults);

  const workersCompleted = Object.keys(state.workerResults);
  const hasAllWorkers = workersCompleted.length >= 3;

  if (!hasAllWorkers) {
    const next = determineNextWorker(state.workerResults);
    logger.managerDelegation(next, `Need ${next} work`);
    logger.agentComplete('Manager', `Delegating to ${next} worker`);
    return { next };
  }

  const llm = LLMFactory.create();
  const modelName = LLMFactory.getProviderName();

  const workerResultsText = Object.entries(state.workerResults)
    .map(([worker, result]) => `${worker.toUpperCase()}: ${result}`)
    .join('\n\n');

  const promptTemplate = loadPrompt('src/architectures/hierarchical/prompts/manager-review.mustache');
  const prompt = Mustache.render(promptTemplate, {
    task: state.task,
    workerResultsText
  });

  logger.llmCall(prompt, modelName);
  const response = await llm.invoke(prompt);
  const finalOutput = response.content as string;
  logger.llmResponse(finalOutput);

  logger.thinking('All workers complete, final synthesis done');
  logger.agentComplete('Manager', 'Final output created');

  return {
    finalOutput,
    next: '__end__',
  };
}

function determineNextWorker(workerResults: Record<string, string>): string {
  if (!workerResults.research) {
    return 'research';
  }
  if (!workerResults.analysis) {
    return 'analysis';
  }
  return 'writing';
}

/**
 * RESEARCH WORKER NODE
 * Gathers information and facts
 */
export async function researchWorkerNode(state: HierarchicalState): Promise<Partial<HierarchicalState>> {
  logger.agentStart('Research Worker', 'Information Gathering', state.task);

  const baseLlm = LLMFactory.create();
  const searchToolToUse = getSearchTool();
  const llm = baseLlm.bindTools ? baseLlm.bindTools([searchToolToUse]) : baseLlm;
  const modelName = LLMFactory.getProviderName();

  const messages = state.messages || [];

  if (messages.length === 0) {
    const promptTemplate = loadPrompt('src/architectures/hierarchical/prompts/research-worker.mustache');
    const content = Mustache.render(promptTemplate, { task: state.task });
    
    messages.push({
      role: 'user',
      content,
    });
  }

  logger.llmCall(messages[messages.length - 1].content as string, modelName);
  const response = await llm.invoke(messages);
  logger.llmResponse((response.content as string) || 'Tool call requested');

  const newMessages = [...messages, response];

  if (response.tool_calls && response.tool_calls.length > 0) {
    logger.thinking(`Requesting ${response.tool_calls.length} tool call(s)`);
    return {
      messages: newMessages,
      pendingToolCalls: true,
      currentWorker: 'research',
    };
  }

  const research = response.text as string;
  logger.thinking('Research complete, returning to manager...');
  logger.agentComplete('Research Worker', 'Research findings ready');

  return {
    messages: newMessages,
    workerResults: { research },
    pendingToolCalls: false,
    next: 'manager',
  };
}

/**
 * ANALYSIS WORKER NODE
 * Analyzes and structures information
 */
export async function analysisWorkerNode(state: HierarchicalState): Promise<Partial<HierarchicalState>> {
  logger.agentStart('Analysis Worker', 'Information Analysis', state.task);

  const llm = LLMFactory.create();
  const modelName = LLMFactory.getProviderName();

  const researchData = state.workerResults.research || 'No research data available yet';

  const promptTemplate = loadPrompt('src/architectures/hierarchical/prompts/analysis-worker.mustache');
  const prompt = Mustache.render(promptTemplate, {
    task: state.task,
    researchData
  });

  logger.llmCall(prompt, modelName);
  const response = await llm.invoke(prompt);
  const analysis = response.content as string;
  logger.llmResponse(analysis);

  logger.thinking('Analysis complete, returning to manager...');
  logger.agentComplete('Analysis Worker', 'Analysis ready');

  return {
    workerResults: { analysis },
    next: 'manager',
  };
}

/**
 * WRITING WORKER NODE
 * Creates polished written content
 */
export async function writingWorkerNode(state: HierarchicalState): Promise<Partial<HierarchicalState>> {
  logger.agentStart('Writing Worker', 'Content Creation', state.task);

  const llm = LLMFactory.create();
  const modelName = LLMFactory.getProviderName();

  const researchData = state.workerResults.research || '';
  const analysisData = state.workerResults.analysis || '';

  const promptTemplate = loadPrompt('src/architectures/hierarchical/prompts/writing-worker.mustache');
  const prompt = Mustache.render(promptTemplate, {
    task: state.task,
    researchData,
    analysisData
  });

  logger.llmCall(prompt, modelName);
  const response = await llm.invoke(prompt);
  const writing = response.content as string;
  logger.llmResponse(writing);

  logger.thinking('Writing complete, returning to manager...');
  logger.agentComplete('Writing Worker', 'Written content ready');

  return {
    workerResults: { writing },
    next: 'manager',
  };
}

/**
 * TOOL EXECUTION NODE
 * Executes tool calls from worker agents.
 * Note: OpenAI's built-in tools (like web_search_preview) are handled server-side
 * by the OpenAI API and don't require client-side execution.
 */
export async function toolNode(state: HierarchicalState): Promise<Partial<HierarchicalState>> {
  const messages = state.messages || [];
  const lastMessage = messages[messages.length - 1];

  if (!lastMessage?.tool_calls || lastMessage.tool_calls.length === 0) {
    logger.thinking('No tool calls to execute');
    return { pendingToolCalls: false };
  }

  logger.thinking(`Executing ${lastMessage.tool_calls.length} tool call(s)`);

  const toolResults: ToolMessage[] = [];

  for (const toolCall of lastMessage.tool_calls) {
    const result = await executeToolCall(toolCall);
    toolResults.push(result);
  }

  return {
    messages: toolResults,
    pendingToolCalls: false,
  };
}

interface ToolCall {
  id: string;
  name: string;
  args: Record<string, unknown>;
}

async function executeToolCall(toolCall: ToolCall): Promise<ToolMessage> {
  const tool = getLocalTool(toolCall.name);

  if (!tool) {
    logger.error('Tool not found', new Error(`Tool ${toolCall.name} not found`));
    return new ToolMessage({
      tool_call_id: toolCall.id,
      content: `Error: Tool ${toolCall.name} not found`,
    });
  }

  try {
    logger.thinking(`Calling tool: ${toolCall.name} with args: ${JSON.stringify(toolCall.args)}`);
    const result = await tool.func(toolCall.args);
    logger.thinking(`Tool result: ${result}`);

    return new ToolMessage({
      tool_call_id: toolCall.id,
      content: result,
    });
  } catch (error) {
    logger.error(`Tool ${toolCall.name} failed`, error as Error);
    return new ToolMessage({
      tool_call_id: toolCall.id,
      content: `Error: ${(error as Error).message}`,
    });
  }
}

function getLocalTool(name: string): { func: (args: Record<string, unknown>) => Promise<string> } | undefined {
  const toolMap: Record<string, { func: (args: Record<string, unknown>) => Promise<string> }> = {
    [searchTool.name]: {
      func: async (args: Record<string, unknown>) => {
        const query = args.query as string;
        return await searchTool.func({ query });
      },
    },
  };

  return toolMap[name];
}