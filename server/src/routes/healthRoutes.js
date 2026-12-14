
const express = require("express");

const router = express.Router();

// Check API status
router.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "ScamSignal API is healthy",
        status: "Active"
    });
});

module.exports = router;
