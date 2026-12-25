const Notification = require("../models/Notification");
module.exports = async (user, title, message, type = "system", link = "") => {
  try { await Notification.create({ user, title, message, type, link }); } catch (e) {
    console.error("Notification creation failed:", e.message);
  }
};
