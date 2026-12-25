const Alert = require("../models/Alert");
const Device = require("../models/Device");

// Construire le filtre selon le propriétaire
const getAlertFilter = async (req) => {
    if (req.user.role === "ADMIN") {
        return {};
    }

    const deviceIds = await Device.distinct("_id", {
        owner: req.user.id
    });

    return {
        device: { $in: deviceIds }
    };
};

// 1. Récupérer les alertes accessibles
const getAlerts = async (req, res) => {
    try {
        const filter = await getAlertFilter(req);

        const alerts = await Alert.find(filter)
            .populate("room", "name")
            .populate("device", "name deviceId")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: alerts.length,
            alerts
        });
    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la récupération des alertes.",
            error: error.message
        });
    }
};

// 2. Récupérer les alertes actives accessibles
const getActiveAlerts = async (req, res) => {
    try {
        const filter = await getAlertFilter(req);
        filter.isResolved = false;

        const alerts = await Alert.find(filter)
            .populate("room", "name")
            .populate("device", "name deviceId")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            count: alerts.length,
            alerts
        });
    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la récupération des alertes actives.",
            error: error.message
        });
    }
};

// 3. Marquer une alerte comme lue
const markAlertAsRead = async (req, res) => {
    try {
        const filter = await getAlertFilter(req);
        filter._id = req.params.id;

        const alert = await Alert.findOneAndUpdate(
            filter,
            { $set: { isRead: true } },
            { new: true, runValidators: true }
        )
            .populate("room", "name")
            .populate("device", "name deviceId");

        if (!alert) {
            return res.status(404).json({
                message: "Alerte introuvable ou accès refusé."
            });
        }

        return res.status(200).json({
            message: "Alerte marquée comme lue.",
            alert
        });
    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la modification de l'alerte.",
            error: error.message
        });
    }
};

module.exports = {
    getAlerts,
    getActiveAlerts,
    markAlertAsRead
};