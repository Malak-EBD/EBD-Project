require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const transactionRoutes = require("./routes/transactions");
const notificationRoutes = require("./routes/notificationRoutes");
const authRoutes = require("./routes/auth");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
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
