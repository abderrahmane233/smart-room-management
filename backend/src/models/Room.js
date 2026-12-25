const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        default: ""
    },

    temperatureThreshold: {
        type: Number,
        default: 25
    },

    humidityThreshold: {
        type: Number,
        default: 60
    },

    comfortIndex: {
        type: Number,
        default: 0
    },

    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active"
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Room", roomSchema);