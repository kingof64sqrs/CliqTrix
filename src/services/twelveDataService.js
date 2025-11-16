const axios = require('axios');

class TwelveDataService {
  constructor() {
    this.apiKey = process.env.TWELVE_DATA_API_KEY;
    this.baseURL = 'https://api.twelvedata.com';
  }

  /**
   * Get real-time stock quote
   */
  async getStockQuote(symbol) {
    try {
      const response = await axios.get(`${this.baseURL}/quote`, {
        params: {
          symbol: symbol,
          apikey: this.apiKey
        }
      });

      if (response.data.status === 'error') {
        throw new Error(response.data.message || 'Failed to fetch stock data');
      }

      return {
        symbol: response.data.symbol,
        name: response.data.name,
        price: parseFloat(response.data.close),
        change: parseFloat(response.data.change),
        changePercent: parseFloat(response.data.percent_change),
        high: parseFloat(response.data.high),
        low: parseFloat(response.data.low),
        open: parseFloat(response.data.open),
        previousClose: parseFloat(response.data.previous_close),
        volume: parseInt(response.data.volume),
        timestamp: response.data.datetime
      };
    } catch (error) {
      console.error('TwelveData API Error:', error.message);
      throw new Error(`Failed to fetch stock data: ${error.message}`);
    }
  }

  /**
   * Get technical indicators (RSI)
   */
  async getRSI(symbol, period = 14) {
    try {
      const response = await axios.get(`${this.baseURL}/rsi`, {
        params: {
          symbol: symbol,
          interval: '1day',
          time_period: period,
          apikey: this.apiKey
        }
      });

      if (response.data.status === 'error') {
        throw new Error(response.data.message || 'Failed to fetch RSI');
      }

      const values = response.data.values;
      if (values && values.length > 0) {
        return parseFloat(values[0].rsi);
      }
      return null;
    } catch (error) {
      console.error('RSI Fetch Error:', error.message);
      return null;
    }
  }

  /**
   * Get MACD indicator
   */
  async getMACD(symbol) {
    try {
      const response = await axios.get(`${this.baseURL}/macd`, {
        params: {
          symbol: symbol,
          interval: '1day',
          apikey: this.apiKey
        }
      });

      if (response.data.status === 'error') {
        throw new Error(response.data.message || 'Failed to fetch MACD');
      }

      const values = response.data.values;
      if (values && values.length > 0) {
        return {
          macd: parseFloat(values[0].macd),
          signal: parseFloat(values[0].macd_signal),
          histogram: parseFloat(values[0].macd_hist)
        };
      }
      return null;
    } catch (error) {
      console.error('MACD Fetch Error:', error.message);
      return null;
    }
  }

  /**
   * Get time series data for backtesting
   */
  async getTimeSeries(symbol, startDate, endDate) {
    try {
      const response = await axios.get(`${this.baseURL}/time_series`, {
        params: {
          symbol: symbol,
          interval: '1day',
          start_date: startDate,
          end_date: endDate,
          apikey: this.apiKey
        }
      });

      if (response.data.status === 'error') {
        throw new Error(response.data.message || 'Failed to fetch time series');
      }

      return response.data.values;
    } catch (error) {
      console.error('Time Series Fetch Error:', error.message);
      throw error;
    }
  }
}

module.exports = new TwelveDataService();
