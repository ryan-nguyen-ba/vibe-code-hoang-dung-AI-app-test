const { GoogleGenerativeAI } = require('@google/generative-ai');
const OpenAI = require('openai');
const Anthropic = require('@anthropic-ai/sdk');

/**
 * Unified AI Service - Hỗ trợ nhiều AI providers
 * Providers: OpenAI, Gemini, Anthropic, Deepseek
 */
class AIService {
  constructor() {
    // Initialize các clients
    this.clients = {
      openai: process.env.OPENAI_API_KEY ? new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      }) : null,
      
      gemini: process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(
        process.env.GEMINI_API_KEY
      ) : null,
      
      anthropic: process.env.ANTHROPIC_API_KEY ? new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY,
      }) : null,
      
      deepseek: process.env.DEEPSEEK_API_KEY ? new OpenAI({
        apiKey: process.env.DEEPSEEK_API_KEY,
        baseURL: 'https://api.deepseek.com',
      }) : null,
    };

    // Default models cho mỗi provider
    this.defaultModels = {
      openai: 'gpt-3.5-turbo',
      gemini: 'gemini-2.0-flash-exp',
      anthropic: 'claude-3-5-sonnet-20241022',
      deepseek: 'deepseek-chat',
    };
  }

  /**
   * Retry wrapper - Thử lại khi gặp lỗi
   */
  async retry(fn, maxRetries = 3, delay = 1000) {
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;
        console.log(`❌ Attempt ${attempt}/${maxRetries} failed:`, error.message);
        
        // Nếu chưa hết số lần retry, đợi rồi thử lại
        if (attempt < maxRetries) {
          const waitTime = delay * attempt; // Exponential backoff
          console.log(`⏳ Waiting ${waitTime}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
        }
      }
    }
    
    // Nếu hết số lần retry vẫn lỗi
    throw new Error(`Failed after ${maxRetries} attempts: ${lastError.message}`);
  }

  /**
   * Generate content với OpenAI
   */
  async generateWithOpenAI(prompt, model = null, temperature = 0.7) {
    if (!this.clients.openai) {
      throw new Error('OpenAI API key not configured');
    }

    const modelName = model || this.defaultModels.openai;

    return await this.retry(async () => {
      const response = await this.clients.openai.chat.completions.create({
        model: modelName,
        messages: [{ role: 'user', content: prompt }],
        temperature: temperature,
        max_tokens: 1000,
      });

      return {
        provider: 'openai',
        model: modelName,
        content: response.choices[0].message.content,
        usage: {
          promptTokens: response.usage.prompt_tokens,
          completionTokens: response.usage.completion_tokens,
          totalTokens: response.usage.total_tokens,
        },
      };
    });
  }

  /**
   * Generate content với Google Gemini
   */
  async generateWithGemini(prompt, model = null, temperature = 0.7) {
    if (!this.clients.gemini) {
      throw new Error('Gemini API key not configured');
    }

    const modelName = model || this.defaultModels.gemini;

    return await this.retry(async () => {
      const geminiModel = this.clients.gemini.getGenerativeModel({
        model: modelName,
        generationConfig: {
          temperature: temperature,
          maxOutputTokens: 4000, // Increased for bulk generation
        },
      });

      const result = await geminiModel.generateContent(prompt);
      const response = await result.response;
      const content = response.text();

      return {
        provider: 'gemini',
        model: modelName,
        content: content,
        usage: {
          promptTokens: response.usageMetadata?.promptTokenCount || 0,
          completionTokens: response.usageMetadata?.candidatesTokenCount || 0,
          totalTokens: response.usageMetadata?.totalTokenCount || 0,
        },
      };
    });
  }

  /**
   * Generate content với Anthropic Claude
   */
  async generateWithAnthropic(prompt, model = null, temperature = 0.7) {
    if (!this.clients.anthropic) {
      throw new Error('Anthropic API key not configured');
    }

    const modelName = model || this.defaultModels.anthropic;

    return await this.retry(async () => {
      const response = await this.clients.anthropic.messages.create({
        model: modelName,
        max_tokens: 1000,
        temperature: temperature,
        messages: [{ role: 'user', content: prompt }],
      });

      return {
        provider: 'anthropic',
        model: modelName,
        content: response.content[0].text,
        usage: {
          promptTokens: response.usage.input_tokens,
          completionTokens: response.usage.output_tokens,
          totalTokens: response.usage.input_tokens + response.usage.output_tokens,
        },
      };
    });
  }

  /**
   * Generate content với Deepseek
   */
  async generateWithDeepseek(prompt, model = null, temperature = 0.7) {
    if (!this.clients.deepseek) {
      throw new Error('Deepseek API key not configured');
    }

    const modelName = model || this.defaultModels.deepseek;

    return await this.retry(async () => {
      const response = await this.clients.deepseek.chat.completions.create({
        model: modelName,
        messages: [{ role: 'user', content: prompt }],
        temperature: temperature,
        max_tokens: 1000,
      });

      return {
        provider: 'deepseek',
        model: modelName,
        content: response.choices[0].message.content,
        usage: {
          promptTokens: response.usage.prompt_tokens,
          completionTokens: response.usage.completion_tokens,
          totalTokens: response.usage.total_tokens,
        },
      };
    });
  }

  /**
   * Unified generate method - Tự động chọn provider
   */
  async generate({ prompt, provider = 'openai', model = null, temperature = 0.7 }) {
    // Auto-fallback: Nếu provider không có key, chuyển sang OpenAI
    let actualProvider = provider.toLowerCase();
    if (actualProvider === 'gemini' && !this.clients.gemini) {
      console.warn('⚠️  Gemini API key not configured, falling back to OpenAI');
      actualProvider = 'openai';
    }
    if (actualProvider === 'anthropic' && !this.clients.anthropic) {
      console.warn('⚠️  Anthropic API key not configured, falling back to OpenAI');
      actualProvider = 'openai';
    }
    if (actualProvider === 'deepseek' && !this.clients.deepseek) {
      console.warn('⚠️  Deepseek API key not configured, falling back to OpenAI');
      actualProvider = 'openai';
    }
    if (actualProvider === 'openai' && !this.clients.openai) {
      throw new Error('OpenAI API key not configured');
    }

    console.log(`\n🤖 Generating with ${actualProvider}...`);
    console.log(`📝 Prompt: ${prompt.substring(0, 100)}...`);
    console.log(`🌡️  Temperature: ${temperature}`);

    const startTime = Date.now();

    try {
      let result;

      switch (actualProvider) {
        case 'openai':
          result = await this.generateWithOpenAI(prompt, model, temperature);
          break;
        case 'gemini':
          result = await this.generateWithGemini(prompt, model, temperature);
          break;
        case 'anthropic':
        case 'claude':
          result = await this.generateWithAnthropic(prompt, model, temperature);
          break;
        case 'deepseek':
          result = await this.generateWithDeepseek(prompt, model, temperature);
          break;
        default:
          throw new Error(`Unknown provider: ${actualProvider}`);
      }

      const duration = Date.now() - startTime;
      console.log(`✅ Generated in ${duration}ms`);
      console.log(`📊 Tokens used: ${result.usage.totalTokens}`);

      return {
        ...result,
        generatedAt: new Date(),
        duration: duration,
      };
    } catch (error) {
      console.error(`❌ Generation failed:`, error.message);
      throw error;
    }
  }

  /**
   * Kiểm tra provider nào đang available
   */
  getAvailableProviders() {
    const available = [];
    
    if (this.clients.openai) available.push('openai');
    if (this.clients.gemini) available.push('gemini');
    if (this.clients.anthropic) available.push('anthropic');
    if (this.clients.deepseek) available.push('deepseek');
    
    return available;
  }

  /**
   * Health check - Test tất cả providers
   */
  async healthCheck() {
    const providers = this.getAvailableProviders();
    const results = {};

    for (const provider of providers) {
      try {
        const result = await this.generate({
          prompt: 'Say "Hello" in one word',
          provider: provider,
          temperature: 0.1,
        });
        results[provider] = { status: 'OK', response: result.content };
      } catch (error) {
        results[provider] = { status: 'ERROR', error: error.message };
      }
    }

    return results;
  }

  /**
   * Stream content với OpenAI (Server-Sent Events)
   * @param {string} prompt - Prompt text
   * @param {Function} onChunk - Callback khi nhận được chunk
   * @param {string} model - Model name
   * @param {number} temperature - Temperature
   */
  async streamWithOpenAI(prompt, onChunk, model = null, temperature = 0.7) {
    if (!this.clients.openai) {
      throw new Error('OpenAI API key not configured');
    }

    const modelName = model || this.defaultModels.openai;
    let fullContent = '';
    let usage = { promptTokens: 0, completionTokens: 0, totalTokens: 0 };

    try {
      const stream = await this.clients.openai.chat.completions.create({
        model: modelName,
        messages: [{ role: 'user', content: prompt }],
        temperature: temperature,
        max_tokens: 4000,
        stream: true,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        if (content) {
          fullContent += content;
          onChunk(content);
        }
        
        // Collect usage if available
        if (chunk.usage) {
          usage = {
            promptTokens: chunk.usage.prompt_tokens || 0,
            completionTokens: chunk.usage.completion_tokens || 0,
            totalTokens: chunk.usage.total_tokens || 0,
          };
        }
      }

      return {
        provider: 'openai',
        model: modelName,
        content: fullContent,
        usage,
      };
    } catch (error) {
      console.error('OpenAI streaming error:', error);
      throw error;
    }
  }

  /**
   * Stream content với Google Gemini (Server-Sent Events)
   * @param {string} prompt - Prompt text
   * @param {Function} onChunk - Callback khi nhận được chunk
   * @param {string} model - Model name
   * @param {number} temperature - Temperature
   */
  async streamWithGemini(prompt, onChunk, model = null, temperature = 0.7) {
    if (!this.clients.gemini) {
      throw new Error('Gemini API key not configured');
    }

    const modelName = model || this.defaultModels.gemini;
    let fullContent = '';
    let usage = { promptTokens: 0, completionTokens: 0, totalTokens: 0 };

    try {
      const geminiModel = this.clients.gemini.getGenerativeModel({
        model: modelName,
        generationConfig: {
          temperature: temperature,
          maxOutputTokens: 4000,
        },
      });

      const result = await geminiModel.generateContentStream(prompt);

      for await (const chunk of result.stream) {
        const chunkText = chunk.text();
        if (chunkText) {
          fullContent += chunkText;
          onChunk(chunkText);
        }
      }

      // Get usage from the final response
      const response = await result.response;
      usage = {
        promptTokens: response.usageMetadata?.promptTokenCount || 0,
        completionTokens: response.usageMetadata?.candidatesTokenCount || 0,
        totalTokens: response.usageMetadata?.totalTokenCount || 0,
      };

      return {
        provider: 'gemini',
        model: modelName,
        content: fullContent,
        usage,
      };
    } catch (error) {
      console.error('Gemini streaming error:', error);
      throw error;
    }
  }

  /**
   * Unified stream method - Tự động chọn provider
   * @param {Object} options
   * @param {string} options.prompt - Prompt text
   * @param {Function} options.onChunk - Callback khi nhận được chunk
   * @param {string} options.provider - AI provider
   * @param {string} options.model - Model name
   * @param {number} options.temperature - Temperature
   */
  async stream({ prompt, onChunk, provider = 'openai', model = null, temperature = 0.7 }) {
    // Auto-fallback: Nếu provider không có key, chuyển sang OpenAI
    let actualProvider = provider.toLowerCase();
    if (actualProvider === 'gemini' && !this.clients.gemini) {
      console.warn('⚠️  Gemini API key not configured, falling back to OpenAI');
      actualProvider = 'openai';
    }
    if (actualProvider === 'anthropic' && !this.clients.anthropic) {
      console.warn('⚠️  Anthropic API key not configured, falling back to OpenAI');
      actualProvider = 'openai';
    }
    if (actualProvider === 'deepseek' && !this.clients.deepseek) {
      console.warn('⚠️  Deepseek API key not configured, falling back to OpenAI');
      actualProvider = 'openai';
    }
    if (actualProvider === 'openai' && !this.clients.openai) {
      throw new Error('OpenAI API key not configured');
    }
    console.log(`\n🤖 Streaming with ${actualProvider}...`);
    console.log(`📝 Prompt: ${prompt.substring(0, 100)}...`);

    const startTime = Date.now();

    try {
      let result;

      switch (actualProvider) {
        case 'openai':
          result = await this.streamWithOpenAI(prompt, onChunk, model, temperature);
          break;
        case 'gemini':
          result = await this.streamWithGemini(prompt, onChunk, model, temperature);
          break;
        default:
          throw new Error(`Streaming not supported for provider: ${actualProvider}`);
      }

      const duration = Date.now() - startTime;
      console.log(`✅ Streamed in ${duration}ms`);
      console.log(`📊 Tokens used: ${result.usage.totalTokens}`);

      return {
        ...result,
        generatedAt: new Date(),
        duration: duration,
      };
    } catch (error) {
      console.error(`❌ Streaming failed:`, error.message);
      throw error;
    }
  }
}

// Export singleton instance
const aiService = new AIService();

module.exports = aiService;

