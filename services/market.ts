
const TWELVE_DATA_API_KEY = "ef01782d7212449fb9e802c4330d13b8";
const BASE_URL = "https://api.twelvedata.com";

export async function getStockPrice(symbol: string): Promise<number | null> {
  try {
    const response = await fetch(`${BASE_URL}/price?symbol=${symbol}&apikey=${TWELVE_DATA_API_KEY}`);
    const data = await response.json();
    if (data.price) {
      return parseFloat(data.price);
    }
    return null;
  } catch (error) {
    console.error("Market API Error:", error);
    return null;
  }
}

export async function getStockQuote(symbol: string) {
  try {
    const response = await fetch(`${BASE_URL}/quote?symbol=${symbol}&apikey=${TWELVE_DATA_API_KEY}`);
    const data = await response.json();
    if (data.symbol) {
      return {
        price: parseFloat(data.price || data.close || 0),
        change: parseFloat(data.change || 0),
        changePercent: parseFloat(data.percent_change || 0),
        name: data.name || symbol,
        currency: data.currency || 'USD'
      };
    }
    return null;
  } catch (error) {
    console.error("Market API Quote Error:", error);
    return null;
  }
}
