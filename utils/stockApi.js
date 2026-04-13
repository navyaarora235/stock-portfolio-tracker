const axios = require("axios");

const getStockPrice = async (symbol) => {
  try {
    const url = `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${process.env.STOCK_API_KEY}`;
    console.log("Requesting:", url);

    const response = await axios.get(url);

    console.log("Finnhub response:", response.data);

    if (response.data.c === 0 || response.data.c === undefined || response.data.c === null) {
      throw new Error(`No valid price returned for ${symbol}`);
    }

    return response.data.c;
  } catch (error) {
    console.log("Stock API error:", error.response?.data || error.message);
    throw new Error("Failed to fetch stock price");
  }
};

module.exports = getStockPrice;