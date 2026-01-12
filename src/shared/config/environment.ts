import dotenv from 'dotenv';
import { z } from 'zod';

// Load environment variables from .env file
dotenv.config();

// Environment schema with validation
const EnvSchema = z.object({
  // LLM Provider Selection
  LLM_PROVIDER: z.enum(['openai', 'anthropic', 'ollama']).default('openai'),

  // OpenAI Configuration
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default('gpt-4-turbo-preview'),

  // Anthropic Configuration
  ANTHROPIC_API_KEY: z.string().optional(),
  ANTHROPIC_MODEL: z.string().default('claude-3-5-sonnet-20241022'),

  // Ollama Configuration
  OLLAMA_BASE_URL: z.string().default('http://localhost:11434'),
  OLLAMA_MODEL: z.string().default('llama3.1'),

  // Logging Configuration
  LOG_LEVEL: z.enum(['verbose', 'normal', 'minimal']).default('verbose'),

  // Feature Flags
  ENABLE_TRACING: z.string().transform((val) => val === 'true').default('false'),
  ENABLE_CACHING: z.string().transform((val) => val === 'true').default('false'),
});

export type Environment = z.infer<typeof EnvSchema>;

// Parse and validate environment variables
export const env = EnvSchema.parse(process.env);

// Validate that required API keys are present based on provider
export function validateProviderConfig() {
  if (env.LLM_PROVIDER === 'openai' && !env.OPENAI_API_KEY) {
    throw new Error(
      'OPENAI_API_KEY is required when LLM_PROVIDER is set to "openai". ' +
      'Please set it in your .env file.'
    );
  }

  if (env.LLM_PROVIDER === 'anthropic' && !env.ANTHROPIC_API_KEY) {
    throw new Error(
      'ANTHROPIC_API_KEY is required when LLM_PROVIDER is set to "anthropic". ' +
      'Please set it in your .env file.'
    );
  }
}
