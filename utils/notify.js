const User = require("../models/User");

exports.pushNotification = async (userId, message) => {
  await User.findByIdAndUpdate(userId, {
    $push: { notifications: { message } }
  });
};
