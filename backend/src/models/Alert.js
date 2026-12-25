const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema({
    room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Room",
        required: true
    },

    device: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Device",
        default: null
    },

    type: {
        type: String,
        enum: ["HIGH_TEMPERATURE", "LOW_TEMPERATURE", "HIGH_HUMIDITY", "LOW_HUMIDITY", "DEVICE_OFFLINE"],
        required: true
    },

    message: {
        type: String,
        required: true
    },

    value: {
        type: Number,
        default: null
    },

    isRead: {
        type: Boolean,
        default: false
    },

    isResolved: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Alert", alertSchema);