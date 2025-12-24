const express = require("express");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

// Watchlist
function getWatchlist() {
  return JSON.parse(fs.readFileSync("watchlist.json", "utf-8")).symbols;
}

// RSI
function computeRSI(closes, length = 14) {
  let gain = 0, loss = 0;
  for (let i = closes.length - length; i < closes.length - 1; i++) {
    const diff = closes[i + 1] - closes[i];
    if (diff >= 0) gain += diff;
    else loss -= diff;
  }
  if (loss === 0) return 100;
  const rs = gain / loss;
  return 100 - 100 / (1 + rs);
}

// Bias
function getBias(rsi) {
  if (rsi >= 60) return "CALL";
  if (rsi <= 40) return "PUT";
  return null;
}

// Test endpoint
app.get("/scan", (req, res) => {
  const watchlist = getWatchlist();
  const closes = Array.from({ length: 20 }, (_, i) => 100 + i);

  const results = watchlist
    .map(symbol => {
      const rsi = computeRSI(closes);
      const bias = getBias(rsi);
      if (!bias) return null;
      return { symbol, rsi: +rsi.toFixed(2), bias };
    })
    .filter(Boolean);

  res.json(results);
});

app.listen(PORT, () => {
  console.log(`Screener running on port ${PORT}`);
});
