
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const healthRoutes = require("./src/routes/healthRoutes");
dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/health", healthRoutes);
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "ScamSignal API is running!"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();
