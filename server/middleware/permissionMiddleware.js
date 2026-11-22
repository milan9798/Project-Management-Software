


const authorizePermission = (moduleName, action = "view") => {
  return (req, res, next) => {
    try {
      // Master Admin ko complete access
      if (req.user?.role === "master_admin") {
        return next();
      }

      // Sirf normal admin ko permission check
      if (req.user?.role !== "admin") {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to access this resource.",
        });
      }

      const permissions = req.user.permissions || {};
      const modulePermissions = permissions[moduleName];

      if (!modulePermissions || modulePermissions[action] !== true) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to perform this action.",
        });
      }

      next();
    } catch (error) {
      console.error("[PERMISSION] Error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Permission verification failed.",
      });
    }
  };
};

module.exports = authorizePermission;
