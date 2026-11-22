
// const jwt = require("jsonwebtoken");

// const authMiddleware = (req, res, next) => {
//   try {
//     const authHeader = req.headers.authorization;

//     if (!authHeader || !authHeader.startsWith("Bearer ")) {
//       return res.status(401).json({
//         success: false,
//         message: "Authentication token is required.",
//       });
//     }

//     const token = authHeader.split(" ")[1];

//     if (!process.env.JWT_SECRET) {
//       console.error("JWT_SECRET is not configured.");

//       return res.status(500).json({
//         success: false,
//         message: "Authentication configuration error.",
//       });
//     }

//     const decoded = jwt.verify(token, process.env.JWT_SECRET);

//     req.user = {
//       id: decoded.id,
//       name: decoded.name,
//       email: decoded.email || null,
//       login_id: decoded.login_id || null,
//       role: decoded.role,
//       permissions: decoded.permissions || {},
//     };

//     next();
//   } catch (error) {
//     console.error("JWT Verification Error:", error.name, error.message);

//     return res.status(401).json({
//       success: false,
//       message: "Invalid or expired authentication token.",
//     });
    
//   }
// };

// module.exports = authMiddleware;
















const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Token missing
  
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      code: "AUTH_REQUIRED",
      message: "Authentication token is required.",
    });
  }

  const token = authHeader.split(" ")[1];

  // Invalid or empty Bearer token

  if (!token) {
    return res.status(401).json({
      success: false,
      code: "INVALID_TOKEN",
      message: "Invalid authentication token.",
    });
  }

  // JWT secret configuration check

  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not configured.");

    return res.status(500).json({
      success: false,
      code: "AUTH_CONFIG_ERROR",
      message: "Authentication configuration error.",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = {
      id: decoded.id,
      name: decoded.name,
      email: decoded.email || null,
      login_id: decoded.login_id || null,
      role: decoded.role,
      permissions: decoded.permissions || {},
    };

    return next();
  } catch (error) {

    // Expired token: normal session expiry, no console spam

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        code: "TOKEN_EXPIRED",
        message: "Your session has expired. Please login again.",
      });
    }

    // Token is invalid or malformed

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        success: false,
        code: "INVALID_TOKEN",
        message: "Invalid authentication token. Please login again.",
      });
    }

    // Unexpected authentication error

    console.error("Authentication middleware error:", error.message);
    return res.status(401).json({
      success: false,
      code: "AUTH_ERROR",
      message: "Authentication failed.",
    });
  }
};

module.exports = authMiddleware;
