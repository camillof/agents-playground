import { DynamicStructuredTool } from '@langchain/core/tools';
import { z } from 'zod';
import { withToolLogging } from './tool-logger.js';

/**
 * Calculator tool for basic math operations
 * Demonstrates tool usage in agent architectures
 */
const calculatorFunc = async ({ operation, a, b }: { operation: string; a: number; b?: number }) => {
    let result: number;

    switch (operation) {
      case 'add':
        if (b === undefined || b === null) throw new Error('Parameter b is required for add operation');
        result = a + b;
        break;
      case 'subtract':
        if (b === undefined || b === null) throw new Error('Parameter b is required for subtract operation');
        result = a - b;
        break;
      case 'multiply':
        if (b === undefined || b === null) throw new Error('Parameter b is required for multiply operation');
        result = a * b;
        break;
      case 'divide':
        if (b === undefined || b === null) throw new Error('Parameter b is required for divide operation');
        if (b === 0) throw new Error('Cannot divide by zero');
        result = a / b;
        break;
      case 'power':
        if (b === undefined || b === null) throw new Error('Parameter b is required for power operation');
        result = Math.pow(a, b);
        break;
      case 'sqrt':
        if (a < 0) throw new Error('Cannot calculate square root of negative number');
        result = Math.sqrt(a);
        break;
      default:
        throw new Error(`Unknown operation: ${operation}`);
    }

    return JSON.stringify({
      operation,
      a,
      b,
      result,
      formatted: `${operation}(${a}${b !== undefined ? ', ' + b : ''}) = ${result}`,
    });
};

export const calculatorTool = new DynamicStructuredTool({
  name: 'calculator',
  description: 'Performs basic mathematical operations: add, subtract, multiply, divide, power, sqrt. Use this when you need to calculate numbers.',
  schema: z.object({
    operation: z.enum(['add', 'subtract', 'multiply', 'divide', 'power', 'sqrt']).describe('The mathematical operation to perform'),
    a: z.number().describe('The first number'),
    b: z.number().optional().describe('The second number (not required for sqrt)'),
  }),
  func: withToolLogging('calculator', calculatorFunc),
});
