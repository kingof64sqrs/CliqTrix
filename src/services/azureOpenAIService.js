const { OpenAIClient, AzureKeyCredential } = require('@azure/openai');

class AzureOpenAIService {
  constructor() {
    this.client = new OpenAIClient(
      process.env.AZURE_OPENAI_ENDPOINT,
      new AzureKeyCredential(process.env.AZURE_OPENAI_API_KEY)
    );
    this.deploymentName = process.env.AZURE_OPENAI_MODEL;
  }

  /**
   * Analyze stock/crypto with LLM
   */
  async analyzeAsset(symbol, priceData, technicals, sentiment = null) {
    try {
      const prompt = this.buildAnalysisPrompt(symbol, priceData, technicals, sentiment);

      const messages = [
        {
          role: 'system',
          content: 'You are a concise financial analyst. Analyze the provided data and return ONLY valid JSON format with no markdown formatting or code blocks. The JSON should have: summary, technical (array), sentiment_score (0-100), key_levels (object with support and resistance), and confidence (0-1).'
        },
        {
          role: 'user',
          content: prompt
        }
      ];

      const result = await this.client.getChatCompletions(
        this.deploymentName,
        messages,
        {
          temperature: 0.7,
          maxTokens: 800,
          topP: 0.95
        }
      );

      const response = result.choices[0].message.content.trim();
      
      // Clean up response if it contains markdown code blocks
      let cleanedResponse = response;
      if (response.includes('```json')) {
        cleanedResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (response.includes('```')) {
        cleanedResponse = response.replace(/```\n?/g, '');
      }

      const analysis = JSON.parse(cleanedResponse);

      return {
        analysis,
        tokens: result.usage.totalTokens,
        model: this.deploymentName
      };
    } catch (error) {
      console.error('Azure OpenAI Error:', error.message);
      throw new Error(`AI Analysis failed: ${error.message}`);
    }
  }

  /**
   * Build structured prompt for LLM
   */
  buildAnalysisPrompt(symbol, priceData, technicals, sentiment) {
    let prompt = `Analyze ${symbol}.\n\n`;
    
    prompt += `Current Price: $${priceData.price}\n`;
    prompt += `Change: ${priceData.change >= 0 ? '+' : ''}${priceData.change} (${priceData.changePercent >= 0 ? '+' : ''}${priceData.changePercent}%)\n`;
    prompt += `High: $${priceData.high} | Low: $${priceData.low}\n`;
    prompt += `Volume: ${priceData.volume || priceData.volume24h || 'N/A'}\n\n`;

    if (technicals) {
      if (technicals.rsi !== null) {
        prompt += `RSI (14): ${technicals.rsi}\n`;
      }
      if (technicals.macd) {
        prompt += `MACD: ${technicals.macd.macd.toFixed(2)} | Signal: ${technicals.macd.signal.toFixed(2)} | Histogram: ${technicals.macd.histogram.toFixed(2)}\n`;
      }
    }

    if (sentiment) {
      prompt += `\nMarket Sentiment: ${sentiment}\n`;
    }

    prompt += `\nReturn JSON with:\n`;
    prompt += `{\n`;
    prompt += `  "summary": "Brief analysis (2-3 sentences)",\n`;
    prompt += `  "technical": ["Key technical point 1", "Key technical point 2"],\n`;
    prompt += `  "sentiment_score": 0-100,\n`;
    prompt += `  "key_levels": { "support": number, "resistance": number },\n`;
    prompt += `  "confidence": 0-1\n`;
    prompt += `}`;

    return prompt;
  }

  /**
   * Generate market summary
   */
  async generateMarketSummary(assets) {
    try {
      const prompt = `Provide a brief market summary for: ${assets.map(a => `${a.symbol} ($${a.price})`).join(', ')}. Keep it under 100 words.`;

      const messages = [
        {
          role: 'system',
          content: 'You are a financial market analyst providing concise market summaries.'
        },
        {
          role: 'user',
          content: prompt
        }
      ];

      const result = await this.client.getChatCompletions(
        this.deploymentName,
        messages,
        {
          temperature: 0.7,
          maxTokens: 200
        }
      );

      return result.choices[0].message.content.trim();
    } catch (error) {
      console.error('Azure OpenAI Error:', error.message);
      throw error;
    }
  }
}

module.exports = new AzureOpenAIService();
