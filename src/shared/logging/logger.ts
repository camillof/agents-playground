import chalk from 'chalk';
import boxen from 'boxen';
import ora, { Ora } from 'ora';

/**
 * Educational console logger for multi-agent architectures
 * Provides verbose, colorful output to help learners understand what's happening
 */
export class AgentLogger {
  private agentName: string;
  private spinner?: Ora;
  private indentLevel: number = 0;

  constructor(agentName: string = 'System') {
    this.agentName = agentName;
  }

  private indent(): string {
    return '  '.repeat(this.indentLevel);
  }

  /**
   * Display architecture header at the start
   */
  architectureStart(name: string, description: string) {
    console.log(
      '\n' +
        boxen(chalk.bold.cyan(`${name} Architecture\n\n`) + chalk.white(description), {
          padding: 1,
          margin: 1,
          borderStyle: 'double',
          borderColor: 'cyan',
        })
    );
  }

  /**
   * Log when an agent is spawned
   */
  agentStart(name: string, role: string, input: any) {
    console.log('\n' + chalk.bold.green(`┌─ 🤖 Agent Spawned: ${name}`));
    console.log(chalk.gray(`│  Role: ${role}`));

    const inputStr = typeof input === 'object' ? JSON.stringify(input, null, 2) : input;
    const lines = inputStr.split('\n');
    lines.forEach((line) => {
      console.log(chalk.gray(`│  Input: ${line}`));
    });

    this.indentLevel++;
  }

  /**
   * Log an LLM call (with spinner for waiting)
   */
  llmCall(prompt: string, model: string = 'LLM') {
    const truncatedPrompt = prompt.length > 100 ? prompt.substring(0, 100) + '...' : prompt;
    console.log(chalk.yellow(`${this.indent()}🧠 LLM Call (${model})`));
    console.log(chalk.gray(`${this.indent()}   Prompt: ${truncatedPrompt}`));

    this.spinner = ora({
      text: chalk.gray('Waiting for LLM response...'),
      prefixText: this.indent(),
    }).start();
  }

  /**
   * Log the LLM response
   */
  llmResponse(response: string) {
    if (this.spinner) {
      this.spinner.succeed(chalk.green('LLM responded'));
      this.spinner = undefined;
    }

    const truncatedResponse = response.length > 200 ? response.substring(0, 200) + '...' : response;
    console.log(chalk.cyan(`${this.indent()}   Response: ${truncatedResponse}`));
  }

  /**
   * Log agent thinking/reasoning
   */
  thinking(thought: string) {
    console.log(chalk.magenta(`${this.indent()}💭 Thinking: ${thought}`));
  }

  /**
   * Log a tool call
   */
  toolCall(toolName: string, args: any) {
    console.log(chalk.blue(`${this.indent()}🔧 Tool Call: ${toolName}`));
    const argsStr = typeof args === 'object' ? JSON.stringify(args) : args;
    console.log(chalk.gray(`${this.indent()}   Args: ${argsStr}`));
  }

  /**
   * Log a tool result
   */
  toolResult(toolName: string, result: any) {
    console.log(chalk.green(`${this.indent()}✓ Tool Result (${toolName}):`));
    const resultStr = typeof result === 'object' ? JSON.stringify(result) : result;
    console.log(chalk.gray(`${this.indent()}   ${resultStr}`));
  }

  /**
   * Log agent completion
   */
  agentComplete(name: string, output: any) {
    this.indentLevel = Math.max(0, this.indentLevel - 1);
    console.log(chalk.bold.green(`└─ ✓ Agent Complete: ${name}`));

    const outputStr = typeof output === 'object' ? JSON.stringify(output, null, 2) : output;
    const lines = outputStr.split('\n');
    lines.forEach((line) => {
      console.log(chalk.gray(`   Output: ${line}`));
    });
  }

  /**
   * Log architecture transition
   */
  transition(from: string, to: string, reason?: string) {
    console.log(chalk.yellow(`\n⚡ Transition: ${from} → ${to}`));
    if (reason) {
      console.log(chalk.gray(`   Reason: ${reason}`));
    }
  }

  /**
   * Display final result in a box
   */
  finalResult(output: any) {
    const outputStr = typeof output === 'object' ? JSON.stringify(output, null, 2) : String(output);

    console.log(
      '\n' +
        boxen(chalk.bold.green('🎉 Final Result\n\n') + chalk.white(outputStr), {
          padding: 1,
          margin: 1,
          borderStyle: 'round',
          borderColor: 'green',
        })
    );
  }

  /**
   * Log an error
   */
  error(message: string, error?: Error) {
    if (this.spinner) {
      this.spinner.fail(chalk.red('Error occurred'));
      this.spinner = undefined;
    }

    console.log(chalk.red(`${this.indent()}❌ Error: ${message}`));
    if (error) {
      console.log(chalk.gray(`${this.indent()}   ${error.message}`));
      if (error.stack) {
        console.log(chalk.gray(`${this.indent()}   ${error.stack}`));
      }
    }
  }

  /**
   * Architecture-specific: Log parallel execution start
   */
  parallelStart(agentNames: string[]) {
    console.log(chalk.yellow(`\n⚡ Starting Parallel Execution`));
    console.log(chalk.gray(`   Agents: ${agentNames.join(', ')}`));
  }

  /**
   * Architecture-specific: Log parallel execution completion
   */
  parallelComplete(results: Record<string, any>) {
    console.log(chalk.green(`\n✓ Parallel Execution Complete`));
    Object.entries(results).forEach(([agent, result]) => {
      const resultStr = typeof result === 'object' ? JSON.stringify(result) : result;
      console.log(chalk.gray(`   ${agent}: ${resultStr}`));
    });
  }

  /**
   * Architecture-specific: Log reflection iteration
   */
  reflectionIteration(iteration: number, maxIterations: number) {
    console.log(chalk.cyan(`\n🔄 Reflection Iteration ${iteration}/${maxIterations}`));
  }

  /**
   * Architecture-specific: Log router decision
   */
  routerDecision(decision: string, reasoning?: string) {
    console.log(chalk.magenta(`\n🔀 Router Decision: ${decision}`));
    if (reasoning) {
      console.log(chalk.gray(`   Reasoning: ${reasoning}`));
    }
  }

  /**
   * Architecture-specific: Log manager delegation
   */
  managerDelegation(worker: string, task: string) {
    console.log(chalk.yellow(`\n📋 Manager Delegating:`));
    console.log(chalk.gray(`   Worker: ${worker}`));
    console.log(chalk.gray(`   Task: ${task}`));
  }

  /**
   * General info message
   */
  info(message: string) {
    console.log(chalk.blue(`${this.indent()}ℹ️  ${message}`));
  }

  /**
   * General success message
   */
  success(message: string) {
    console.log(chalk.green(`${this.indent()}✓ ${message}`));
  }

  /**
   * General warning message
   */
  warning(message: string) {
    console.log(chalk.yellow(`${this.indent()}⚠️  ${message}`));
  }
}

// Export a singleton instance for general use
export const logger = new AgentLogger();
