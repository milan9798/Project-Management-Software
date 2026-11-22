
// const prisma = require("../config/prisma");
// const bcrypt = require("bcryptjs");

// GET ALL USERS

// exports.getUsers = async (req, res) => {
//   try {
//     const users = await prisma.users.findMany({
//       select: {
//         id: true,
//         name: true,
//         email: true,
//         role: true,
//         is_active: true,
//         created_at: true,
//       },
//       orderBy: {
//         created_at: "desc",
//       },
//     });

//     return res.status(200).json({
//       success: true,
//       users,
//     });
//   } catch (error) {
//     console.error("Get Users Error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to fetch users.",
//     });
//   }
// };

// CREATE ADMIN USER

// exports.createUser = async (req, res) => {
//   try {
//     const { name, email, password } = req.body;

//     if (!name || !email || !password) {
//       return res.status(400).json({
//         success: false,
//         message: "Name, email and password are required.",
//       });
//     }

//     if (password.length < 8) {
//       return res.status(400).json({
//         success: false,
//         message: "Password must contain at least 8 characters.",
//       });
//     }

//     const normalizedEmail = email.trim().toLowerCase();

//     const existingUser = await prisma.users.findUnique({
//       where: { email: normalizedEmail },
//     });

//     if (existingUser) {
//       return res.status(409).json({
//         success: false,
//         message: "This email address is already registered.",
//       });
//     }

//     // Only two normal admin accounts are allowed.
//     const adminCount = await prisma.users.count({
//       where: { role: "admin" },
//     });

//     if (adminCount >= 2) {
//       return res.status(400).json({
//         success: false,
//         message: "Maximum two admin accounts are allowed.",
//       });
//     }

//     const hashedPassword = await bcrypt.hash(password, 12);

//     const user = await prisma.users.create({
//       data: {
//         name: name.trim(),
//         email: normalizedEmail,
//         password: hashedPassword,
//         role: "admin",
//         is_active: true,
//       },
//       select: {
//         id: true,
//         name: true,
//         email: true,
//         role: true,
//         is_active: true,
//         created_at: true,
//       },
//     });

//     return res.status(201).json({
//       success: true,
//       message: "Admin account created successfully.",
//       user,
//     });
//   } catch (error) {
//     console.error("Create User Error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to create admin account.",
//     });
//   }
// };

// UPDATE USER

// exports.updateUser = async (req, res) => {
//   try {
//     const userId = Number(req.params.id);

//     if (!Number.isInteger(userId) || userId <= 0) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid user ID.",
//       });
//     }

//     const existingUser = await prisma.users.findUnique({
//       where: { id: userId },
//     });

//     if (!existingUser) {
//       return res.status(404).json({
//         success: false,
//         message: "User not found.",
//       });
//     }

//     const { name, email, password, is_active } = req.body;

//     if (existingUser.role === "master_admin" && is_active === false) {
//       return res.status(400).json({
//         success: false,
//         message: "Master Admin cannot be deactivated.",
//       });
//     }

//     if (
//       existingUser.id === req.user.id &&
//       is_active === false
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "You cannot deactivate your own account.",
//       });
//     }

//     const updateData = {};

//     if (name !== undefined) {
//       if (!name.trim()) {
//         return res.status(400).json({
//           success: false,
//           message: "Name cannot be empty.",
//         });
//       }

//       updateData.name = name.trim();
//     }

//     if (email !== undefined) {
//       if (!email.trim()) {
//         return res.status(400).json({
//           success: false,
//           message: "Email cannot be empty.",
//         });
//       }

//       updateData.email = email.trim().toLowerCase();
//     }

//     if (password !== undefined) {
//       if (password.length < 8) {
//         return res.status(400).json({
//           success: false,
//           message: "Password must contain at least 8 characters.",
//         });
//       }

//       updateData.password = await bcrypt.hash(password, 12);
//     }

//     if (typeof is_active === "boolean") {
//       updateData.is_active = is_active;
//     }

//     const updatedUser = await prisma.users.update({
//       where: { id: userId },
//       data: updateData,
//       select: {
//         id: true,
//         name: true,
//         email: true,
//         role: true,
//         is_active: true,
//         created_at: true,
//       },
//     });

//     return res.status(200).json({
//       success: true,
//       message: "User updated successfully.",
//       user: updatedUser,
//     });
//   } catch (error) {
//     console.error("Update User Error:", error);

//     if (error.code === "P2002") {
//       return res.status(409).json({
//         success: false,
//         message: "This email address is already registered.",
//       });
//     }

//     return res.status(500).json({
//       success: false,
//       message: "Unable to update user.",
//     });
//   }
// };


















const prisma = require("../config/prisma");
const bcrypt = require("bcryptjs");

// GET ALL USERS

exports.getUsers = async (req, res) => {
  try {
    const users = await prisma.users.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        login_id: true,
        role: true,
        is_active: true,
        created_at: true,
      },
      orderBy: {
        created_at: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Get Users Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch users.",
    });
  }
};


// COMMON PERMISSIONS FOR ALL NORMAL ADMIN ACCOUNTS

const DEFAULT_ADMIN_PERMISSIONS = {
  projects: {
    view: true,
    create: true,
    edit: true,
    delete: true,
  },

  design_bom: {
    view_drawings: true,
    upload_drawing: true,
    view_bom: true,
    create_bom: true,
    view_revisions: true,
    upload_revision: true,
    delete_revision: true,
  },

  dispatch: {
    view: true,
    create: true,
    update_status: true,
    delete: true,
  },
};


// CREATE ADMIN USER

exports.createUser = async (req, res) => {
  try {
    const { name, email, login_id, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof login_id !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, Login ID and password are required.",
      });
    }

    const normalizedName = name.trim();
    const normalizedLoginId = login_id.trim().toLowerCase();

    const normalizedEmail =
      typeof email === "string" && email.trim()
        ? email.trim().toLowerCase()
        : null;

    if (!normalizedName || !normalizedLoginId || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, Login ID and password are required.",
      });
    }

    if (normalizedName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name cannot exceed 100 characters.",
      });
    }

    if (
      normalizedLoginId.length > 50 ||
      !/^[a-z0-9_-]{3,50}$/.test(normalizedLoginId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Login ID must be 3-50 characters and use only letters, numbers, hyphens or underscores.",
      });
    }

    if (normalizedEmail) {
      if (
        normalizedEmail.length > 150 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid email address.",
        });
      }
    }

    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({
        success: false,
        message: "Password must contain between 8 and 72 characters.",
      });
    }

    // Check duplicate Login ID
    const existingLoginId = await prisma.users.findUnique({
      where: {
        login_id: normalizedLoginId,
      },
    });

    if (existingLoginId) {
      return res.status(409).json({
        success: false,
        message: "This Login ID is already registered.",
      });
    }

    // Check duplicate email only when email is provided
    if (normalizedEmail) {
      const existingEmail = await prisma.users.findUnique({
        where: {
          email: normalizedEmail,
        },
      });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: "This email address is already registered.",
        });
      }
    }

    // Maximum two normal Admin accounts

    // const adminCount = await prisma.users.count({
    //   where: {
    //     role: "admin",
    //   },
    // });

    // if (adminCount >= 2) {
    //   return res.status(400).json({
    //     success: false,
    //     message: "Maximum two admin accounts are allowed.",
    //   });
    // }



      // Maximum three normal Admin accounts

const adminCount = await prisma.users.count({
  where: {
    role: "admin",
  },
});

if (adminCount >= 3) {
  return res.status(400).json({
    success: false,
    message: "Maximum three admin accounts are allowed.",
  });
}




    const hashedPassword = await bcrypt.hash(password, 12);



    const user = await prisma.users.create({

      data: {
       name: normalizedName,
       email: normalizedEmail,
       login_id: normalizedLoginId,
       password: hashedPassword,
       role: "admin",
       permissions: DEFAULT_ADMIN_PERMISSIONS,
       is_active: true,
      },


      select: {
        id: true,
        name: true,
        email: true,
        login_id: true,
        role: true,
        is_active: true,
        created_at: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Admin account created successfully.",
      user,
    });
  } catch (error) {
    console.error("Create User Error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "This Login ID or email address is already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create admin account.",
    });
  }
};

// UPDATE USER

exports.updateUser = async (req, res) => {
  try {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const existingUser = await prisma.users.findUnique({
      where: {
        id: userId,
      },
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Never allow changes to the existing Master Admin account
    if (existingUser.role === "master_admin") {
      return res.status(403).json({
        success: false,
        message: "Master Admin account cannot be modified here.",
      });
    }

    const { name, email, login_id, password, is_active } = req.body;

    const updateData = {};

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 100
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid name.",
        });
      }

      updateData.name = name.trim();
    }

    if (login_id !== undefined) {
      if (typeof login_id !== "string") {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid Login ID.",
        });
      }

      const normalizedLoginId = login_id.trim().toLowerCase();

      if (
        !/^[a-z0-9_-]{3,50}$/.test(normalizedLoginId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Login ID must be 3-50 characters and use only letters, numbers, hyphens or underscores.",
        });
      }

      updateData.login_id = normalizedLoginId;
    }

    if (email !== undefined) {
      if (email === null || email === "") {
        updateData.email = null;
      } else {
        if (typeof email !== "string") {
          return res.status(400).json({
            success: false,
            message: "Please enter a valid email address.",
          });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (
          !normalizedEmail ||
          normalizedEmail.length > 150 ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
        ) {
          return res.status(400).json({
            success: false,
            message: "Please enter a valid email address.",
          });
        }

        updateData.email = normalizedEmail;
      }
    }

    if (password !== undefined) {
      if (
        typeof password !== "string" ||
        password.length < 8 ||
        password.length > 72
      ) {
        return res.status(400).json({
          success: false,
          message: "Password must contain between 8 and 72 characters.",
        });
      }

      updateData.password = await bcrypt.hash(password, 12);
    }

    if (is_active !== undefined) {
      if (typeof is_active !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "Invalid account status.",
        });
      }

      // Prevent an Admin from deactivating their own account
      if (
        Number(req.user.id) === existingUser.id &&
        is_active === false
      ) {
        return res.status(400).json({
          success: false,
          message: "You cannot deactivate your own account.",
        });
      }

      updateData.is_active = is_active;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid changes were provided.",
      });
    }

    const updatedUser = await prisma.users.update({
      where: {
        id: userId,
      },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        login_id: true,
        role: true,
        is_active: true,
        created_at: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "User updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update User Error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "This Login ID or email address is already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update user.",
    });
  }
};


// UPDATE ADMIN PERMISSIONS

// exports.updateUserPermissions = async (req, res) => {
//   try {
//     const userId = Number(req.params.id);
//     const permissions = req.body.permissions;

//     if (!Number.isInteger(userId) || userId <= 0) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid user ID.",
//       });
//     }

//     if (
//       !permissions ||
//       typeof permissions !== "object" ||
//       Array.isArray(permissions)
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Valid permissions object is required.",
//       });
//     }

//     const allowedPermissions = {
//       projects: ["view", "create", "edit", "delete"],
//       design_bom: [
//         "view_drawings",
//         "upload_drawing",
//         "view_bom",
//         "create_bom",
//         "view_revisions",
//         "upload_revision",
//         "delete_revision",
//       ],
//       dispatch: ["view", "create", "update_status", "delete"],
//     };

//     // Reject unknown modules and permission names

//     for (const [moduleName, actions] of Object.entries(permissions)) {
//       if (!allowedPermissions[moduleName]) {
//         return res.status(400).json({
//           success: false,
//           message: `Invalid module: ${moduleName}`,
//         });
//       }

//       if (
//         !actions ||
//         typeof actions !== "object" ||
//         Array.isArray(actions)
//       ) {
//         return res.status(400).json({
//           success: false,
//           message: `Invalid permissions for ${moduleName}.`,
//         });
//       }

//       for (const [action, value] of Object.entries(actions)) {
//         if (!allowedPermissions[moduleName].includes(action)) {
//           return res.status(400).json({
//             success: false,
//             message: `Invalid permission: ${action}`,
//           });
//         }

//         if (typeof value !== "boolean") {
//           return res.status(400).json({
//             success: false,
//             message: `Permission ${action} must be true or false.`,
//           });
//         }
//       }
//     }

//     const existingUser = await prisma.users.findUnique({
//       where: { id: userId },
//       select: {
//         id: true,
//         role: true,
//       },
//     });

//     if (!existingUser) {
//       return res.status(404).json({
//         success: false,
//         message: "User not found.",
//       });
//     }

//     if (existingUser.role !== "admin") {
//       return res.status(403).json({
//         success: false,
//         message: "Permissions can only be assigned to normal Admin accounts.",
//       });
//     }

//     const updatedUser = await prisma.users.update({
//       where: { id: userId },
//       data: { permissions },
//       select: {
//         id: true,
//         name: true,
//         login_id: true,
//         role: true,
//         permissions: true,
//       },
//     });

//     return res.status(200).json({
//       success: true,
//       message: "Admin permissions updated successfully.",
//       user: updatedUser,
//     });
    
//   } catch (error) {
//     console.error("Update Permissions Error:", error);

//     return res.status(500).json({
//       success: false,
//       message: "Unable to update admin permissions.",
//     });
//   }
// };




// UPDATE COMMON PERMISSIONS FOR ALL NORMAL ADMIN ACCOUNTS

exports.updateUserPermissions = async (req, res) => {
  try {
    const userId = Number(req.params.id);
    const permissions = req.body.permissions;

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (
      !permissions ||
      typeof permissions !== "object" ||
      Array.isArray(permissions)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid permissions object is required.",
      });
    }

    const allowedPermissions = {
      projects: ["view", "create", "edit", "delete"],
      design_bom: [
        "view_drawings",
        "upload_drawing",
        "view_bom",
        "create_bom",
        "view_revisions",
        "upload_revision",
        "delete_revision",
      ],
      dispatch: ["view", "create", "update_status", "delete"],
    };

    // Validate all permission modules and actions
    for (const [moduleName, actions] of Object.entries(permissions)) {
      if (!allowedPermissions[moduleName]) {
        return res.status(400).json({
          success: false,
          message: `Invalid module: ${moduleName}`,
        });
      }

      if (
        !actions ||
        typeof actions !== "object" ||
        Array.isArray(actions)
      ) {
        return res.status(400).json({
          success: false,
          message: `Invalid permissions for ${moduleName}.`,
        });
      }

      for (const [action, value] of Object.entries(actions)) {
        if (
          !allowedPermissions[moduleName].includes(action) ||
          typeof value !== "boolean"
        ) {
          return res.status(400).json({
            success: false,
            message: `Invalid permission: ${action}`,
          });
        }
      }
    }

    const existingUser = await prisma.users.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
      },
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (existingUser.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Permissions can only be assigned to normal Admin accounts.",
      });
    }

    // Build a complete permission object
    const commonPermissions = {};

    for (const [moduleName, actions] of Object.entries(allowedPermissions)) {
      commonPermissions[moduleName] = {};

      for (const action of actions) {
        commonPermissions[moduleName][action] =
          permissions[moduleName]?.[action] === true;
      }
    }

    // Apply identical permissions to every normal Admin
    const result = await prisma.users.updateMany({
      where: {
        role: "admin",
      },
      data: {
        permissions: commonPermissions,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Common permissions updated for all Admin accounts.",
      updatedAccounts: result.count,
    });

  } catch (error) {
    console.error("Update Permissions Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update admin permissions.",
    });
  }
};




// DELETE ADMIN USER

exports.deleteUser = async (req, res) => {
  try {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const existingUser = await prisma.users.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        role: true,
      },
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    // Protect Master Admin
    if (existingUser.role === "master_admin") {
      return res.status(403).json({
        success: false,
        message: "Master Admin account cannot be deleted.",
      });
    }

    // Prevent deleting your own account
    if (Number(req.user.id) === existingUser.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account.",
      });
    }

    await prisma.users.delete({
      where: { id: userId },
    });

    return res.status(200).json({
      success: true,
      message: "Admin account deleted successfully.",
    });

  } catch (error) {
    console.error("Delete User Error:", error);

    if (error.code === "P2003") {
      return res.status(409).json({
        success: false,
        message: "This Admin account is linked to other records and cannot be deleted.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to delete admin account.",
    });
  }
};
