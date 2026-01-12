#!/usr/bin/env node

import { select, input, confirm, number } from '@inquirer/prompts';
import chalk from 'chalk';
import boxen from 'boxen';
import { runSequential } from './architectures/sequential/graph.js';
import { runRouter } from './architectures/router/graph.js';
import { runParallel } from './architectures/parallel/graph.js';
import { runReflection } from './architectures/reflection/graph.js';
import { runHierarchical } from './architectures/hierarchical/graph.js';
import { LLMFactory } from './shared/config/llm-factory.js';

/**
 * Main CLI interface for running multi-agent architectures
 */
async function main() {
  // Display welcome banner
  console.log(
    boxen(
      chalk.bold.cyan('Multi-Agent Architectures Learning Platform\n\n') +
      chalk.white('Explore different multi-agent patterns using LangChain/LangGraph\n') +
      chalk.gray(`LLM Provider: ${LLMFactory.getProviderName()}`),
      {
        padding: 1,
        margin: 1,
        borderStyle: 'double',
        borderColor: 'cyan',
      }
    )
  );

  // Prompt for architecture selection
  const architecture = await select({
    message: 'Select a multi-agent architecture to run:',
    choices: [
      {
        name: '🔗 Sequential (Chain) - Linear execution, each agent builds on previous',
        value: 'sequential',
      },
      {
        name: '🔀 Router - Routes tasks to specialized agents',
        value: 'router',
      },
      {
        name: '⚡ Parallel - Multiple agents execute simultaneously',
        value: 'parallel',
      },
      {
        name: '🔄 Reflection - Iterative improvement through critique',
        value: 'reflection',
      },
      {
        name: '📋 Hierarchical - Manager coordinates workers',
        value: 'hierarchical',
      },
      {
        name: '❌ Exit',
        value: 'exit',
      },
    ],
  });

  if (architecture === 'exit') {
    console.log(chalk.cyan('\nThank you for exploring multi-agent architectures!\n'));
    process.exit(0);
  }

  // Prompt for task input
  const task = await input({
    message: 'Enter your task:',
    default: 'Write a comprehensive blog post about the benefits of TypeScript, including code examples and real-world use cases.',
  });

  // Additional prompt for reflection architecture
  let maxIterations = 3;
  if (architecture === 'reflection') {
    const iterations = await number({
      message: 'Maximum reflection iterations:',
      default: 3,
      validate: (value) => {
        if (value !== undefined && (value < 1 || value > 10)) {
          return 'Please enter a number between 1 and 10';
        }
        return true;
      },
    });
    maxIterations = iterations ?? 3;
  }

  try {
    // Execute the selected architecture
    switch (architecture) {
      case 'sequential':
        await runSequential(task);
        break;
      case 'router':
        await runRouter(task);
        break;
      case 'parallel':
        await runParallel(task);
        break;
      case 'reflection':
        await runReflection(task, maxIterations);
        break;
      case 'hierarchical':
        await runHierarchical(task);
        break;
    }

    // Ask if user wants to run another
    const again = await confirm({
      message: '\nRun another architecture?',
      default: true,
    });

    if (again) {
      console.log('\n');
      await main(); // Recursive call
    } else {
      console.log(chalk.cyan('\nThank you for exploring multi-agent architectures!\n'));
      process.exit(0);
    }
  } catch (error) {
    console.error(chalk.red('\n❌ Error running architecture:'), error);

    const retry = await confirm({
      message: 'Would you like to try again?',
      default: true,
    });

    if (retry) {
      console.log('\n');
      await main(); // Recursive call
    } else {
      process.exit(1);
    }
  }
}

// Run the CLI
main().catch((error) => {
  console.error(chalk.red('Fatal error:'), error);
  process.exit(1);
});
