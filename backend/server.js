const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./src/config/database");

// Charger les variables d'environnement
dotenv.config();

// Initialiser Express
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Connexion MongoDB
connectDB();

// Routes API
app.use("/api/auth", require("./src/routes/authRoutes"));
app.use("/api/users", require("./src/routes/userRoutes"));
app.use("/api/admin", require("./src/routes/adminRoutes"));
app.use("/api/rooms", require("./src/routes/roomRoutes"));
app.use("/api/devices", require("./src/routes/deviceRoutes"));
app.use("/api/measurements", require("./src/routes/measurementRoutes"));
app.use("/api/alerts", require("./src/routes/alertRoutes"));

// Route de test
app.get("/", (req, res) => {
    res.json({
        message: "Smart Room API fonctionne correctement !"
    });
});

// Gestion des erreurs 404
app.use((req, res) => {
    res.status(404).json({
        message: "Route API introuvable."
    });
});

// Démarrage du serveur
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);

    // Connexion MQTT après démarrage du serveur
    require("./src/mqtt/mqttClient");
});
