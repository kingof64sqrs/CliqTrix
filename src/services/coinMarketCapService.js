const axios = require('axios');

class CoinMarketCapService {
  constructor() {
    this.apiKey = process.env.COINMARKETCAP_API_KEY;
    this.baseURL = 'https://pro-api.coinmarketcap.com/v1';
  }

  /**
   * Get crypto quote by symbol
   */
  async getCryptoQuote(symbol) {
    try {
      const response = await axios.get(`${this.baseURL}/cryptocurrency/quotes/latest`, {
        headers: {
          'X-CMC_PRO_API_KEY': this.apiKey
        },
        params: {
          symbol: symbol.toUpperCase(),
          convert: 'USD'
        }
      });

      if (response.data.status.error_code !== 0) {
        throw new Error(response.data.status.error_message);
      }

      const data = response.data.data[symbol.toUpperCase()];
      const quote = data.quote.USD;

      return {
        symbol: data.symbol,
        name: data.name,
        price: quote.price,
        change24h: quote.percent_change_24h,
        change1h: quote.percent_change_1h,
        change7d: quote.percent_change_7d,
        marketCap: quote.market_cap,
        volume24h: quote.volume_24h,
        circulatingSupply: data.circulating_supply,
        maxSupply: data.max_supply,
        rank: data.cmc_rank,
        lastUpdated: quote.last_updated
      };
    } catch (error) {
      console.error('CoinMarketCap API Error:', error.message);
      throw new Error(`Failed to fetch crypto data: ${error.message}`);
    }
  }

  /**
   * Get multiple crypto quotes
   */
  async getMultipleCryptoQuotes(symbols) {
    try {
      const response = await axios.get(`${this.baseURL}/cryptocurrency/quotes/latest`, {
        headers: {
          'X-CMC_PRO_API_KEY': this.apiKey
        },
        params: {
          symbol: symbols.join(','),
          convert: 'USD'
        }
      });

      if (response.data.status.error_code !== 0) {
        throw new Error(response.data.status.error_message);
      }

      const results = {};
      for (const [symbol, data] of Object.entries(response.data.data)) {
        const quote = data.quote.USD;
        results[symbol] = {
          symbol: data.symbol,
          name: data.name,
          price: quote.price,
          change24h: quote.percent_change_24h,
          marketCap: quote.market_cap,
          volume24h: quote.volume_24h,
          rank: data.cmc_rank
        };
      }

      return results;
    } catch (error) {
      console.error('CoinMarketCap API Error:', error.message);
      throw error;
    }
  }

  /**
   * Get trending cryptocurrencies
   */
  async getTrending(limit = 10) {
    try {
      const response = await axios.get(`${this.baseURL}/cryptocurrency/listings/latest`, {
        headers: {
          'X-CMC_PRO_API_KEY': this.apiKey
        },
        params: {
          start: 1,
          limit: limit,
          convert: 'USD',
          sort: 'market_cap'
        }
      });

      if (response.data.status.error_code !== 0) {
        throw new Error(response.data.status.error_message);
      }

      return response.data.data.map(coin => ({
        symbol: coin.symbol,
        name: coin.name,
        price: coin.quote.USD.price,
        change24h: coin.quote.USD.percent_change_24h,
        marketCap: coin.quote.USD.market_cap,
        rank: coin.cmc_rank
      }));
    } catch (error) {
      console.error('CoinMarketCap API Error:', error.message);
      throw error;
    }
  }
}

module.exports = new CoinMarketCapService();
