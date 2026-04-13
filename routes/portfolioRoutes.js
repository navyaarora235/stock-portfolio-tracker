const express = require("express");
const router = express.Router();

const Portfolio = require("../models/Portfolio");
const authMiddleware = require("../middleware/authMiddleware");
const getStockPrice = require("../utils/stockApi");

// ADD STOCK
router.post("/add", authMiddleware, async (req, res) => {
  try {
    const { symbol, quantity, buyPrice } = req.body;

    const newStock = new Portfolio({
      user: req.user.userId,
      symbol,
      quantity,
      buyPrice
    });

    await newStock.save();

    res.status(201).json({
      message: "Stock added successfully",
      stock: newStock
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET USER PORTFOLIO WITH LIVE DETAILS
router.get("/", authMiddleware, async (req, res) => {
  try {
    const stocks = await Portfolio.find({ user: req.user.userId });

    const portfolioWithDetails = [];

    for (let stock of stocks) {
      const currentPrice = await getStockPrice(stock.symbol);

      const investedAmount = stock.quantity * stock.buyPrice;
      const currentValue = stock.quantity * currentPrice;
      const profitLoss = currentValue - investedAmount;

      portfolioWithDetails.push({
        _id: stock._id,
        symbol: stock.symbol,
        quantity: stock.quantity,
        buyPrice: stock.buyPrice,
        currentPrice: Number(currentPrice.toFixed(2)),
        investedAmount: Number(investedAmount.toFixed(2)),
        currentValue: Number(currentValue.toFixed(2)),
        profitLoss: Number(profitLoss.toFixed(2)),
        createdAt: stock.createdAt,
        updatedAt: stock.updatedAt
      });
    }

    res.status(200).json(portfolioWithDetails);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE STOCK
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const stock = await Portfolio.findOneAndDelete({
      _id: req.params.id,
      user: req.user.userId
    });

    if (!stock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    res.status(200).json({ message: "Stock deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// UPDATE STOCK
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { symbol, quantity, buyPrice } = req.body;

    const updatedStock = await Portfolio.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.userId
      },
      {
        symbol,
        quantity,
        buyPrice
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedStock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    res.status(200).json({
      message: "Stock updated successfully",
      stock: updatedStock
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET PORTFOLIO SUMMARY WITH PROFIT/LOSS
router.get("/summary", authMiddleware, async (req, res) => {
  try {
    const stocks = await Portfolio.find({ user: req.user.userId });

    let totalInvested = 0;
    let currentValue = 0;

    for (let stock of stocks) {
      const invested = stock.quantity * stock.buyPrice;

      const currentPrice = await getStockPrice(stock.symbol);

      const value = stock.quantity * currentPrice;

      totalInvested += invested;
      currentValue += value;
    }

    const profitLoss = currentValue - totalInvested;

    res.status(200).json({
  totalStocks: stocks.length,
  totalInvested: Number(totalInvested.toFixed(2)),
  currentValue: Number(currentValue.toFixed(2)),
  profitLoss: Number(profitLoss.toFixed(2))
});
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;