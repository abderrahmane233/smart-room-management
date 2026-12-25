const mqtt = require("mqtt");

const client = mqtt.connect("mqtt://localhost:1883");

const deviceId = "ESP32-ROOM-101";

client.on("connect", () => {
    console.log("Simulateur MQTT connecté !");

    setInterval(() => {
        // Générer des valeurs simulées
        const temperature = Number((22 + Math.random() * 8).toFixed(1));
        const humidity = Math.floor(40 + Math.random() * 31);

        const measurement = {
            deviceId: deviceId,
            temperature: temperature,
            humidity: humidity,
            source: "simulated",
            timestamp: new Date().toISOString()
        };

        // Envoyer la mesure à MQTT
        client.publish(
            "smart-room/measurements",
            JSON.stringify(measurement)
        );

        console.log("Mesure envoyée :", measurement);

    }, 5000);
});

client.on("error", (error) => {
    console.log("Erreur du simulateur :", error.message);
});