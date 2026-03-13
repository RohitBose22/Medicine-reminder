const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const protect = require("./middleware/authMiddleware");
const reminderRoutes = require("./routes/reminderRoutes");
const { startAgenda } = require("./services/schedulerService");


dotenv.config();

const app = express();
connectDB();
startAgenda();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/reminders", reminderRoutes);

app.get("/", (req, res) => {
  res.send("Welcome to your medicine reminder system");
});

app.get("/api/test", protect, (req, res) => {
  res.json({ message: "Protected route working", user: req.user });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
