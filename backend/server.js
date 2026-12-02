const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const transactionRoutes = require("./routes/transactions");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use("/api/transactions", transactionRoutes);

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