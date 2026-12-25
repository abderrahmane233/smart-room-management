
const mongoose = require("mongoose");

const measurementSchema = new mongoose.Schema({
    device: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Device",
        required: true
    },

    room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Room",
        required: true
    },

    temperature: {
        type: Number,
        required: true
    },

    humidity: {
        type: Number,
        required: true
    },

    source: {
        type: String,
        enum: ["real", "simulated"],
        required: true
    },

    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Index pour accélérer la recherche par pièce et par date
measurementSchema.index({ room: 1, timestamp: -1 });

module.exports = mongoose.model("Measurement", measurementSchema);