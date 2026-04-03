const express = require("express");
const axios = require("axios");
const router = express.Router();

// Fetch cryptocurrency prices from CoinGecko
const fetchCryptoPrices = async () => {
  try {
    const response = await axios.get(
      "https://api.coingecko.com/api/v3/simple/price",
      {
        params: {
          ids: "bitcoin,ethereum,solana,binancecoin,ripple",
          vs_currencies: "usd",
          include_24hr_change: true,
        },
      }
    );
    return {
      bitcoin: response.data.bitcoin,
      ethereum: response.data.ethereum,
      solana: response.data.solana,
      binancecoin: response.data.binancecoin,
      ripple: response.data.ripple,
    };
  } catch (err) {
    console.error("Crypto API error:", err.message);
    return null;
  }
};

// Fetch traditional assets from exchangerate-api
const fetchTraditionalPrices = async () => {
  try {
    // Fetch EUR/USD
    const eurResponse = await axios.get(
      "https://api.exchangerate-api.com/v4/latest/EUR"
    );
    const eurUsd = eurResponse.data.rates.USD;

    // For demonstration, we'll create a simple response
    // In production, you'd connect to Alpha Vantage, IEX Cloud, or Yahoo Finance
    return {
      "sp-500": {
        usd: 5250.45, // Mock data - replace with real API
        usd_24h_change: 1.25,
      },
      gold: {
        usd: 2050.75, // Mock data - price per ounce
        usd_24h_change: 0.85,
      },
      "eur-usd": {
        usd: eurUsd,
        usd_24h_change: 0.5,
      },
    };
  } catch (err) {
    console.error("Traditional assets API error:", err.message);
    return null;
  }
};

router.get("/prices", async (req, res) => {
  try {
    // Fetch both crypto and traditional prices in parallel
    const [cryptoData, traditionalData] = await Promise.all([
      fetchCryptoPrices(),
      fetchTraditionalPrices(),
    ]);

    if (!cryptoData || !traditionalData) {
      return res.status(500).json({ error: "Failed to fetch price data" });
    }

    // Combine all data
    const allPrices = {
      crypto: cryptoData,
      traditional: traditionalData,
      timestamp: new Date().toISOString(),
    };

    res.json(allPrices);
  } catch (err) {
    res.status(500).json({ error: "API failed" });
  }
});

module.exports = router;