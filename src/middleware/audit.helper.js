const auditModel = require("../db/models/audit.model");
async function logAudit(req, user, action) {
  try {
    const audit = new auditModel({
      user: req.user?._id || user._id || null,
      route: req.originalUrl,
      method: req.method,
      ip: req.ip,
      userAgent: req.get("user-agent"),
      action,
    });
    await audit.save();
  } catch (err) {
    console.log(err);
  }
}
module.exports = logAudit;
