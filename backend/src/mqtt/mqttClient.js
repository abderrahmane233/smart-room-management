const mqtt = require("mqtt");

const Device = require("../models/Device");
const Measurement = require("../models/Measurement");
const Room = require("../models/Room");
const Alert = require("../models/Alert");

// Connexion au broker MQTT
const client = mqtt.connect("mqtt://localhost:1883");

// Seuils minimums provisoires
const MIN_TEMPERATURE = 18;
const MIN_HUMIDITY = 30;

// Calcul de l'indice de confort
function calculateComfortIndex(temperature, humidity) {
    const temperatureDifference = Math.abs(temperature - 22);
    const humidityDifference = Math.abs(humidity - 50);

    let index =
        100 -
        (5 * temperatureDifference) -
        humidityDifference;

    // Garder l'indice entre 0 et 100
    index = Math.max(0, Math.min(100, index));

    return Math.round(index);
}

// Gestion d'une alerte
async function manageAlert(
    room,
    device,
    type,
    message,
    value,
    condition
) {
    const filter = {
        room: room._id,
        device: device._id,
        type: type,
        isResolved: false
    };

    if (condition) {
        await Alert.findOneAndUpdate(
            filter,
            {
                $set: {
                    message: message,
                    value: value
                },
                $setOnInsert: {
                    isRead: false,
                    isResolved: false
                }
            },
            {
                upsert: true,
                returnDocument: "after",
                setDefaultsOnInsert: true
            }
        );

        console.log("Alerte active :", type);

    } else {
        const result = await Alert.updateMany(
            filter,
            {
                $set: {
                    isResolved: true
                }
            }
        );

        if (result.modifiedCount > 0) {
            console.log("Alerte résolue :", type);
        }
    }
}

// Vérification des seuils de la chambre
async function checkAlerts(
    room,
    device,
    temperature,
    humidity
) {

    // Température élevée
    await manageAlert(
        room,
        device,
        "HIGH_TEMPERATURE",
        "Température trop élevée !",
        temperature,
        temperature > room.temperatureThreshold
    );

    // Température basse
    await manageAlert(
        room,
        device,
        "LOW_TEMPERATURE",
        "Température trop basse !",
        temperature,
        temperature <= MIN_TEMPERATURE
    );

    // Humidité élevée
    await manageAlert(
        room,
        device,
        "HIGH_HUMIDITY",
        "Humidité trop élevée !",
        humidity,
        humidity > room.humidityThreshold
    );

    // Humidité basse
    await manageAlert(
        room,
        device,
        "LOW_HUMIDITY",
        "Humidité trop basse !",
        humidity,
        humidity <= MIN_HUMIDITY
    );
}

// Connexion MQTT
client.on("connect", () => {
    console.log("MQTT connecté avec succès !");

    client.subscribe(
        "smart-room/measurements",
        (err) => {
            if (err) {
                console.log(
                    "Erreur abonnement MQTT :",
                    err.message
                );
            } else {
                console.log(
                    "Abonné au topic smart-room/measurements"
                );
            }
        }
    );
});

// Réception des mesures MQTT
client.on("message", async (topic, message) => {
    try {
        const data = JSON.parse(message.toString());

        console.log("Mesure reçue :", data);

        // Vérification des données
        if (
            !data.deviceId ||
            typeof data.temperature !== "number" ||
            !Number.isFinite(data.temperature) ||
            typeof data.humidity !== "number" ||
            !Number.isFinite(data.humidity) ||
            !["real", "simulated"].includes(data.source)
        ) {
            console.log("Données MQTT invalides !");
            return;
        }

        // Recherche de l'appareil
        const device = await Device.findOne({
            deviceId: data.deviceId
        });

        if (!device) {
            console.log(
                "Appareil introuvable :",
                data.deviceId
            );
            return;
        }

        // Recherche de la chambre
        const room = await Room.findById(device.room);

        if (!room) {
            console.log("Chambre introuvable !");
            return;
        }

        // Enregistrement de la mesure
        const measurement = await Measurement.create({
            device: device._id,
            room: device.room,
            temperature: data.temperature,
            humidity: data.humidity,
            source: data.source,
            timestamp: data.timestamp
                ? new Date(data.timestamp)
                : new Date()
        });

        console.log(
            "Mesure enregistrée dans MongoDB :",
            measurement._id
        );

        // Calcul de l'indice de confort
        const comfortIndex = calculateComfortIndex(
            data.temperature,
            data.humidity
        );

        // Mise à jour de la chambre
        room.comfortIndex = comfortIndex;
        await room.save();

        console.log(
            "Indice de confort :",
            comfortIndex,
            "/100"
        );

        // Vérification des alertes
        await checkAlerts(
            room,
            device,
            data.temperature,
            data.humidity
        );

        // Mise à jour du statut de l'appareil
        device.status = "online";
        device.lastSeen = new Date();

        await device.save();

        console.log("Appareil mis à jour : online");

    } catch (error) {
        console.log("Erreur MQTT :", error.message);
    }
});

// Gestion des erreurs MQTT
client.on("error", (error) => {
    console.log(
        "Erreur de connexion MQTT :",
        error.message
    );
});

module.exports = client;