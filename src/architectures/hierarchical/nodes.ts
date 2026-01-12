import { HierarchicalState } from '../../shared/types/state.js';
import { LLMFactory } from '../../shared/config/llm-factory.js';
import { AgentLogger } from '../../shared/logging/logger.js';
import { searchTool } from '../../shared/tools/search.js';
import { ToolMessage } from '@langchain/core/messages';
import { env } from '../../shared/config/environment.js';

const logger = new AgentLogger('Hierarchical');

/**
 * Get the appropriate search tool based on the provider
 * If provider is 'openai', use OpenAI's built-in web search tool
 * Otherwise, use the local mocked search tool
 */
function getSearchTool() {
  if (env.LLM_PROVIDER === 'openai') {
    // Use OpenAI's built-in web search tool
    return { type: 'web_search_preview' as const };
  } else {
    // Use local mocked search tool
    return searchTool;
  }
}

/**
 * MANAGER NODE
 * Analyzes task and delegates to appropriate workers
 */
export async function managerNode(state: HierarchicalState): Promise<Partial<HierarchicalState>> {
  // Check if this is initial planning or final review
  const isReview = Object.keys(state.workerResults).length > 0;

  if (isReview) {
    return managerReview(state);
  } else {
    return managerPlan(state);
  }
}

/**
 * Manager's initial planning phase
 */
async function managerPlan(state: HierarchicalState): Promise<Partial<HierarchicalState>> {
  logger.agentStart('Manager', 'Task Analysis & Delegation', state.task);

  try {
    const llm = LLMFactory.create();
    const modelName = LLMFactory.getProviderName();

    const prompt = `You are a Manager agent in a hierarchical multi-agent system.

Your role: Analyze the task and create a delegation plan.

Task: ${state.task}

Available workers:
- Research Worker: Gathers information and facts
- Analysis Worker: Analyzes and structures information
- Writing Worker: Creates polished written content

Create a plan that specifies which worker should handle which aspect of the task. Respond with ONLY the name of the FIRST worker to use: "research", "analysis", or "writing".`;

    logger.llmCall(prompt, modelName);
    const response = await llm.invoke(prompt);
    const plan = response.content as string;
    logger.llmResponse(plan);

    // Determine first worker
    const firstWorker = plan.toLowerCase().includes('research')
      ? 'research'
      : plan.toLowerCase().includes('analysis')
      ? 'analysis'
      : 'writing';

    logger.managerDelegation(firstWorker, 'Initial task assignment');
    logger.agentComplete('Manager', `Delegating to ${firstWorker} worker`);

    return {
      managerPlan: plan,
      next: firstWorker,
    };
  } catch (error) {
    logger.error('Manager planning failed', error as Error);
    throw error;
  }
}

/**
 * Manager's review phase
 */
async function managerReview(state: HierarchicalState): Promise<Partial<HierarchicalState>> {
  logger.agentStart('Manager', 'Worker Results Review', state.workerResults);

  try {
    const llm = LLMFactory.create();
    const modelName = LLMFactory.getProviderName();

    const workersCompleted = Object.keys(state.workerResults);
    const hasAll = workersCompleted.length >= 3;

    if (!hasAll) {
      // Determine next worker
      const needsResearch = !state.workerResults.research;
      const needsAnalysis = !state.workerResults.analysis;
      const needsWriting = !state.workerResults.writing;

      const next = needsResearch ? 'research' : needsAnalysis ? 'analysis' : 'writing';

      logger.managerDelegation(next, `Need ${next} work`);
      logger.agentComplete('Manager', `Delegating to ${next} worker`);

      return { next };
    }

    // All workers complete, create final output
    const prompt = `You are a Manager agent reviewing worker outputs.

Original Task: ${state.task}

Worker Results:
${Object.entries(state.workerResults)
  .map(([worker, result]) => `${worker.toUpperCase()}: ${result}`)
  .join('\n\n')}

Synthesize these worker outputs into a comprehensive, polished final result that fully addresses the original task.`;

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
  } catch (error) {
    logger.error('Manager review failed', error as Error);
    throw error;
  }
}

/**
 * RESEARCH WORKER NODE
 * Gathers information and facts
 */
export async function researchWorkerNode(state: HierarchicalState): Promise<Partial<HierarchicalState>> {
  logger.agentStart('Research Worker', 'Information Gathering', state.task);

  try {
    const baseLlm = LLMFactory.create();
    const searchToolToUse = getSearchTool();
    const llm = baseLlm.bindTools ? baseLlm.bindTools([searchToolToUse]) : baseLlm;
    const modelName = LLMFactory.getProviderName();

    const messages = state.messages || [];

    // Add user request if no messages yet
    if (messages.length === 0) {
      messages.push({
        role: 'user',
        content: `You are a Research Worker in a hierarchical multi-agent system.

Your role: Gather relevant information and facts for the task.

Task: ${state.task}

Provide comprehensive research including key facts, statistics, and relevant information. Use the search tool if needed.`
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
        currentWorker: 'research',
      };
    }

    // Final response
    const research = response.text as string;
    logger.thinking('Research complete, returning to manager...');
    logger.agentComplete('Research Worker', 'Research findings ready');

    return {
      messages: newMessages,
      workerResults: { research },
      pendingToolCalls: false,
      next: 'manager',
    };
  } catch (error) {
    logger.error('Research Worker failed', error as Error);
    throw error;
  }
}

/**
 * ANALYSIS WORKER NODE
 * Analyzes and structures information
 */
export async function analysisWorkerNode(state: HierarchicalState): Promise<Partial<HierarchicalState>> {
  logger.agentStart('Analysis Worker', 'Information Analysis', state.task);

  try {
    const llm = LLMFactory.create();
    const modelName = LLMFactory.getProviderName();

    const researchData = state.workerResults.research || 'No research data available yet';

    const prompt = `You are an Analysis Worker in a hierarchical multi-agent system.

Your role: Analyze information and create a structured approach.

Task: ${state.task}

Available Research:
${researchData}

Provide structured analysis including key insights, patterns, and organization.`;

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
  } catch (error) {
    logger.error('Analysis Worker failed', error as Error);
    throw error;
  }
}

/**
 * WRITING WORKER NODE
 * Creates polished written content
 */
export async function writingWorkerNode(state: HierarchicalState): Promise<Partial<HierarchicalState>> {
  logger.agentStart('Writing Worker', 'Content Creation', state.task);

  try {
    const llm = LLMFactory.create();
    const modelName = LLMFactory.getProviderName();

    const researchData = state.workerResults.research || '';
    const analysisData = state.workerResults.analysis || '';

    const prompt = `You are a Writing Worker in a hierarchical multi-agent system.

Your role: Create polished, well-written content.

Task: ${state.task}

Available Research:
${researchData}

Available Analysis:
${analysisData}

Create high-quality written content based on the research and analysis provided.`;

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
  } catch (error) {
    logger.error('Writing Worker failed', error as Error);
    throw error;
  }
}

/**
 * TOOL EXECUTION NODE
 * Executes tool calls from worker agents
 */
export async function toolNode(state: HierarchicalState): Promise<Partial<HierarchicalState>> {
  const messages = state.messages || [];
  const lastMessage = messages[messages.length - 1];

  if (!lastMessage || !lastMessage.tool_calls || lastMessage.tool_calls.length === 0) {
    logger.thinking('No tool calls to execute');
    return { pendingToolCalls: false };
  }

  logger.thinking(`Executing ${lastMessage.tool_calls.length} tool call(s)`);

  const toolResults: any[] = [];
  const searchToolToUse = getSearchTool();

  // Create tool map - handle both OpenAI built-in tools and local tools
  const toolMap = new Map();
  if (env.LLM_PROVIDER !== 'openai') {
    // For non-OpenAI providers, use local search tool
    toolMap.set(searchTool.name, searchTool);
  }

  for (const toolCall of lastMessage.tool_calls) {
    // For OpenAI built-in web search, check if it's a built-in tool
    // OpenAI handles built-in tools internally via the Responses API
    // The tool call name might be 'web_search_preview' or similar
    const isOpenAIBuiltInTool = env.LLM_PROVIDER === 'openai' &&
      (toolCall.name === 'web_search_preview' || toolCall.name.includes('web_search'));

    if (isOpenAIBuiltInTool) {
      // OpenAI's built-in web search is executed server-side
      // Check if tool outputs are already in the response
      const toolOutputs = (lastMessage as any).additional_kwargs?.tool_outputs;
      const toolOutput = toolOutputs?.find((output: any) =>
        output.call_id === toolCall.id || output.type === 'web_search'
      );

      if (toolOutput) {
        // Use the tool output from the response
        logger.thinking('OpenAI built-in web search completed (results from API)');
        toolResults.push(
          new ToolMessage({
            tool_call_id: toolCall.id,
            content: JSON.stringify(toolOutput),
          })
        );
      } else {
        // Create a placeholder message to continue the conversation
        // The search results should be in the response content
        logger.thinking('OpenAI built-in web search was used (handled by API)');
        toolResults.push(
          new ToolMessage({
            tool_call_id: toolCall.id,
            content: 'Web search completed. Results are included in the response.',
          })
        );
      }
      continue;
    }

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

    try {
      logger.thinking(`Calling tool: ${toolCall.name} with args: ${JSON.stringify(toolCall.args)}`);
      const result = await tool.func(toolCall.args);
      logger.thinking(`Tool result: ${result}`);

      toolResults.push(
        new ToolMessage({
          tool_call_id: toolCall.id,
          content: result,
        })
      );
    } catch (error) {
      logger.error(`Tool ${toolCall.name} failed`, error as Error);
      toolResults.push(
        new ToolMessage({
          tool_call_id: toolCall.id,
          content: `Error: ${(error as Error).message}`,
        })
      );
    }
  }

  return {
    messages: toolResults,
    pendingToolCalls: false,
  };
}
