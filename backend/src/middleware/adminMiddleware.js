const admin = (req, res, next) => {
    if (req.user && req.user.role === "ADMIN") {
        next();
    } else {
        res.status(403).json({
            message: "Accès interdit. Réservé aux administrateurs."
        });
    }
};

module.exports = admin;