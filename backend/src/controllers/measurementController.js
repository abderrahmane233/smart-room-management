const Measurement = require("../models/Measurement");
const Device = require("../models/Device");

// Récupérer les mesures avec filtres et contrôle d'accès
const getMeasurements = async (req, res) => {
    try {
        const { room, device, startDate, endDate } = req.query;

        // ADMIN : accès à tous les appareils
        // USER : accès uniquement à ses appareils
        let deviceFilter = {};

        if (req.user.role !== "ADMIN") {
            deviceFilter.owner = req.user.id;
        }

        // Récupérer les appareils autorisés
        const authorizedDevices = await Device.find(deviceFilter).select("_id");

        const authorizedDeviceIds = authorizedDevices.map(
            item => item._id
        );

        // Construire les critères des mesures
        const filter = {
            device: { $in: authorizedDeviceIds }
        };

        if (room) {
            filter.room = room;
        }

        if (device) {
            filter.device = device;

            // Vérifier que l'appareil appartient à l'utilisateur
            if (!authorizedDeviceIds.some(id => id.toString() === device)) {
                return res.status(403).json({
                    message: "Accès refusé à cet appareil."
                });
            }
        }

        if (startDate || endDate) {
            filter.timestamp = {};

            if (startDate) {
                filter.timestamp.$gte = new Date(startDate);
            }

            if (endDate) {
                filter.timestamp.$lte = new Date(endDate);
            }
        }

        const measurements = await Measurement.find(filter)
            .populate("device", "name deviceId")
            .populate("room", "name")
            .sort({ timestamp: -1 })
            .limit(100);

        return res.status(200).json({
            count: measurements.length,
            filters: {
                room: room || null,
                device: device || null,
                startDate: startDate || null,
                endDate: endDate || null
            },
            measurements
        });

    } catch (error) {
        return res.status(500).json({
            message: "Erreur lors de la récupération des mesures",
            error: error.message
        });
    }
};

module.exports = { getMeasurements };