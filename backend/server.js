require("dotenv").config();
const connectDB = require("./db");
const express = require("express");
const mongoose = require("mongoose");
const cors = require ("cors");
const db = require("./db");

const transactionRoutes = require("./routes/transactions");
const notificationRoutes = require("./routes/notificationRoutes");
const authRoutes = require("./routes/auth");
const app = express();
app.use(cors());

const PORT = process.env.PORT || 3000;
connectDB().then(() =>{
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});

app.use(express.json());
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});
app.use("/api/auth", require("./routes/auth"));
app.use("/api/budgets", require("./routes/BudgetRoutes"));
app.use("/api/transactions", require("./routes/transactions"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/auth", authRoutes);
// Transaction routes (Use Case 3)
app.use("/api/transactions", transactionRoutes);
app.use("/api/notifications", notificationRoutes);
// Spending charts endpoint (teammates' functionality)
app.get("/api/spending-charts", (req, res) => {
  res.status(200).json({
    totalSpent: 0,
    totalBudget: null,
    categories: [],
  });
});

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB successfully!");

    // Health check route
    app.get("/api/health", (req, res) => {
      res.status(200).json({ status: "ok" });
    });

    // Start server
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error);
  });
