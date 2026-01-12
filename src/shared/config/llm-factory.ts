import { ChatOpenAI } from '@langchain/openai';
import { ChatAnthropic } from '@langchain/anthropic';
import { ChatOllama } from '@langchain/ollama';
import { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { env, validateProviderConfig } from './environment.js';

export class LLMFactory {
  /**
   * Creates an LLM instance based on the configured provider
   * @param provider Optional override for the provider (defaults to env.LLM_PROVIDER)
   * @returns BaseChatModel instance for the selected provider
   */
  static create(provider?: string): BaseChatModel {
    const selectedProvider = provider || env.LLM_PROVIDER;

    // Validate that required API keys are present
    validateProviderConfig();

    switch (selectedProvider) {
      case 'openai':
        return new ChatOpenAI({
          modelName: env.OPENAI_MODEL,
          temperature: 0.7,
          verbose: env.LOG_LEVEL === 'verbose',
          apiKey: env.OPENAI_API_KEY,
        });

      case 'anthropic':
        return new ChatAnthropic({
          modelName: env.ANTHROPIC_MODEL,
          temperature: 0.7,
          verbose: env.LOG_LEVEL === 'verbose',
          apiKey: env.ANTHROPIC_API_KEY,
        });

      case 'ollama':
        return new ChatOllama({
          baseUrl: env.OLLAMA_BASE_URL,
          model: env.OLLAMA_MODEL,
          temperature: 0.7,
        });

      default:
        throw new Error(
          `Unsupported LLM provider: ${selectedProvider}. ` +
          `Supported providers are: openai, anthropic, ollama`
        );
    }
  }

  /**
   * Gets the current provider name for display purposes
   */
  static getProviderName(): string {
    switch (env.LLM_PROVIDER) {
      case 'openai':
        return `OpenAI (${env.OPENAI_MODEL})`;
      case 'anthropic':
        return `Anthropic (${env.ANTHROPIC_MODEL})`;
      case 'ollama':
        return `Ollama (${env.OLLAMA_MODEL})`;
      default:
        return env.LLM_PROVIDER;
    }
  }
}
