import { BaseCallbackHandler } from '@langchain/core/callbacks/base';
import { AgentLogger } from './logger.js';
import { Serialized } from '@langchain/core/load/serializable';

/**
 * Custom callback handler for LangChain to provide educational tracing
 * Integrates with AgentLogger to show LLM calls and tool usage
 */
export class AgentTracerCallback extends BaseCallbackHandler {
  name = 'agent_tracer';
  private logger: AgentLogger;

  constructor(agentName: string) {
    super();
    this.logger = new AgentLogger(agentName);
  }

  /**
   * Called when an LLM starts running
   */
  async handleLLMStart(
    llm: Serialized,
    prompts: string[],
    _runId: string,
    _parentRunId?: string,
    _extraParams?: Record<string, unknown>,
    _tags?: string[],
    _metadata?: Record<string, unknown>,
    _name?: string
  ) {
    const modelName = llm.id?.[llm.id.length - 1] || 'LLM';
    this.logger.llmCall(prompts[0], String(modelName));
  }

  /**
   * Called when an LLM finishes running
   */
  async handleLLMEnd(output: any) {
    const response = output.generations[0]?.[0]?.text || 'No response';
    this.logger.llmResponse(response);
  }

  /**
   * Called when a tool starts running
   */
  async handleToolStart(
    tool: Serialized,
    input: string,
    _runId: string,
    _parentRunId?: string,
    _tags?: string[],
    _metadata?: Record<string, unknown>,
    _name?: string
  ) {
    const toolName = tool.id?.[tool.id.length - 1] || 'Tool';
    this.logger.toolCall(String(toolName), input);
  }

  /**
   * Called when a tool finishes running
   */
  async handleToolEnd(output: string) {
    this.logger.toolResult('tool', output);
  }

  /**
   * Called when an LLM encounters an error
   */
  async handleLLMError(error: Error) {
    this.logger.error('LLM Error', error);
  }

  /**
   * Called when a tool encounters an error
   */
  async handleToolError(error: Error) {
    this.logger.error('Tool Error', error);
  }

  /**
   * Called when a chain starts running
   */
  async handleChainStart(
    chain: Serialized,
    inputs: Record<string, unknown>,
    _runId: string,
    _parentRunId?: string,
    _tags?: string[],
    _metadata?: Record<string, unknown>,
    _runType?: string,
    _name?: string
  ) {
    const chainName = chain.id?.[chain.id.length - 1] || 'Chain';
    this.logger.info(`Starting chain: ${chainName}`);
  }

  /**
   * Called when a chain finishes running
   */
  async handleChainEnd(_outputs: Record<string, unknown>) {
    this.logger.success('Chain completed');
  }

  /**
   * Called when a chain encounters an error
   */
  async handleChainError(error: Error) {
    this.logger.error('Chain Error', error);
  }
}
