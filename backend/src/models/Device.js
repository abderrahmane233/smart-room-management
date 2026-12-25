const mongoose = require("mongoose");

const deviceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    deviceId: {
        type: String,
        required: true,
        unique: true
    },

    type: {
        type: String,
        enum: ["ESP32", "LED", "SENSOR", "FAN", "HEATER"],
        required: true
    },

    room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Room",
        required: true
    },

    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    status: {
        type: String,
        enum: ["online", "offline"],
        default: "offline"
    },

    isActive: {
        type: Boolean,
        default: false
    },

    lastSeen: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Device", deviceSchema);