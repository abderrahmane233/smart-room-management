require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./src/models/User");

async function createAdmin() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const existingAdmin = await User.findOne({
            email: "admin@smartroom.com"
        });

        if (existingAdmin) {
            console.log("Le compte ADMIN existe déjà.");
            return;
        }

        await User.create({
            name: "Administrateur",
            email: "admin@smartroom.com",
            password: "Admin123456",
            role: "ADMIN"
        });

        console.log("Compte ADMIN créé avec succès !");
    } catch (error) {
        console.error(error);
    } finally {
        await mongoose.disconnect();
    }
}

createAdmin();