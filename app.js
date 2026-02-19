const express = require("express");
const cookieParser = require("cookie-parser");

const app = express();
app.use(express.json());
app.use(cookieParser());

const authRoutes = require("./routes/auth.route");
const accountRoutes = require("./routes/account.route");
const transactionRoutes = require("./routes/transaction.route");

app.use("/api/auth", authRoutes);
app.use("/api/account", accountRoutes);
app.use("/api/transaction", transactionRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to eLedger API");
});

module.exports = app;
