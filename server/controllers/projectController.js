// const prisma = require("../config/prisma");

// GET: All projects

// exports.getProjects = async (req, res) => {
//   try {
//     const projects = await prisma.project.findMany({
//       orderBy: { createdAt: "desc" },
//     });

//     res.json({ success: true, data: projects });
//   } catch (error) {
//     console.error("Get projects error:", error.message);
//     res.status(500).json({
//       success: false,
//       message: "Projects load nahi ho sake.",
//     });
//   }
// };

// POST: Create project

// exports.createProject = async (req, res) => {
//   try {
//     const {
//       projectCode,
//       projectName,
//       customerName,
//       workOrderNumber,
//       projectType,
//       orderValue,
//       startDate,
//       deliveryDate,
//       priority,
//       status,
//       description,
//     } = req.body;

//     if (
//       !projectCode?.trim() ||
//       !projectName?.trim() ||
//       !customerName?.trim() ||
//       !projectType?.trim()
//     ) {
//       return res.status(400).json({
//         success: false,
//         message:
//           "Project Code, Project Name, Customer Name aur Project Type required hain.",
//       });
//     }

//     const project = await prisma.project.create({
//       data: {
//         projectCode: projectCode.trim(),
//         projectName: projectName.trim(),
//         customerName: customerName.trim(),
//         workOrderNumber: workOrderNumber || null,
//         projectType: projectType.trim(),
//         orderValue:
//           orderValue === "" || orderValue == null
//             ? 0
//             : Number(orderValue),
//         startDate: startDate ? new Date(startDate) : null,
//         deliveryDate: deliveryDate ? new Date(deliveryDate) : null,
//         priority: priority || "MEDIUM",
//         status: status || "PLANNING",
//         description: description || null,
//       },
//     });

//     res.status(201).json({
//       success: true,
//       message: "Project successfully save ho gaya.",
//       data: project,
//     });

//   } catch (error) {
//     if (error.code === "P2002") {
//       return res.status(409).json({
//         success: false,
//         message: "Ye Project Code pehle se exist karta hai.",
//       });
//     }

//     console.error("Create project error:", error.message);
//     res.status(500).json({
//       success: false,
//       message: "Project save nahi ho saka.",
//     });
//   }
// };

// PUT: Update project

// exports.updateProject = async (req, res) => {
//   try {
//     const id = Number(req.params.id);

//     if (!Number.isInteger(id) || id <= 0) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid project ID.",
//       });
//     }

//     const {
//       projectCode,
//       projectName,
//       customerName,
//       workOrderNumber,
//       projectType,
//       orderValue,
//       startDate,
//       deliveryDate,
//       priority,
//       status,
//       description,
//     } = req.body;

//     if (
//       !projectCode?.trim() ||
//       !projectName?.trim() ||
//       !customerName?.trim() ||
//       !projectType?.trim()
//     ) {
//       return res.status(400).json({
//         success: false,
//         message:
//           "Project Code, Project Name, Customer Name aur Project Type required hain.",
//       });
//     }

//     const project = await prisma.project.update({
//       where: { id },
//       data: {
//         projectCode: projectCode.trim(),
//         projectName: projectName.trim(),
//         customerName: customerName.trim(),
//         workOrderNumber: workOrderNumber || null,
//         projectType: projectType.trim(),
//         orderValue:
//           orderValue === "" || orderValue == null
//             ? 0
//             : Number(orderValue),
//         startDate: startDate ? new Date(startDate) : null,
//         deliveryDate: deliveryDate ? new Date(deliveryDate) : null,
//         priority: priority || "MEDIUM",
//         status: status || "PLANNING",
//         description: description || null,
//       },
//     });

//     res.json({
//       success: true,
//       message: "Project successfully update ho gaya.",
//       data: project,
//     });
//   } catch (error) {
//     if (error.code === "P2002") {
//       return res.status(409).json({
//         success: false,
//         message: "Ye Project Code kisi doosre project mein use ho raha hai.",
//       });
//     }

//     console.error("Update project error:", error.message);

//     res.status(error.code === "P2025" ? 404 : 500).json({
//       success: false,
//       message:
//         error.code === "P2025"
//           ? "Project nahi mila."
//           : "Project update nahi ho saka.",
//     });
//   }
// };

// DELETE: Delete project

// exports.deleteProject = async (req, res) => {
//   try {
//     const id = Number(req.params.id);

//     if (!Number.isInteger(id) || id <= 0) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid project ID.",
//       });
//     }

//     await prisma.project.delete({
//       where: { id },
//     });

//     res.json({
//       success: true,
//       message: "Project successfully delete ho gaya.",
//     });
//   } catch (error) {
//     console.error("Delete project error:", error.message);

//     res.status(error.code === "P2025" ? 404 : 500).json({
//       success: false,
//       message:
//         error.code === "P2025"
//           ? "Project nahi mila."
//           : "Project delete nahi ho saka.",
//     });
//   }
// };









const prisma = require("../config/prisma");

// Allowed project statuses

const VALID_STATUSES = [
  "PLANNING",
  "IN_PROGRESS",
  "COMPLETED",
  "ON_HOLD",
];

// Allowed project priorities

const VALID_PRIORITIES = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
];

// Normalize status values received from frontend

const normalizeStatus = (status) => {
  const normalized = String(status || "PLANNING")
    .trim()
    .toUpperCase()
    .replaceAll(" ", "_");

  return VALID_STATUSES.includes(normalized)
    ? normalized
    : null;
};

// Validate and normalize date

const parseDate = (value) => {
  if (!value) return null;

  const dateString = String(value).trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    throw new Error("Invalid date format. Use YYYY-MM-DD.");
  }

  const date = new Date(`${dateString}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== dateString
  ) {
    throw new Error("Please enter a valid date.");
  }

  return date;
};

// Validate and prepare project data

const prepareProjectData = (body) => {
  const {
    projectCode,
    projectName,
    customerName,
    workOrderNumber,
    projectType,
    orderValue,
    startDate,
    deliveryDate,
    priority,
    status,
    description,
  } = body;

  if (
    typeof projectCode !== "string" ||
    !projectCode.trim() ||
    typeof projectName !== "string" ||
    !projectName.trim() ||
    typeof customerName !== "string" ||
    !customerName.trim() ||
    typeof projectType !== "string" ||
    !projectType.trim()
  ) {
    throw new Error(

      "Project Code, Project Name, Customer Name, and Project Type are required."
    );
  }

  const numericOrderValue =
    orderValue === "" || orderValue == null
      ? 0
      : Number(orderValue);

  if (
    !Number.isFinite(numericOrderValue) ||
    numericOrderValue < 0 ||
    numericOrderValue > 9999999999999.99
  ) {
    throw new Error("Please enter a valid non-negative order value.");
  }

  const normalizedStatus = normalizeStatus(status);

  if (!normalizedStatus) {
    throw new Error("Invalid project status selected.");
  }

  const normalizedPriority = String(priority || "MEDIUM")
    .trim()
    .toUpperCase();

  if (!VALID_PRIORITIES.includes(normalizedPriority)) {
    throw new Error("Invalid project priority selected.");
  }

  const parsedStartDate = parseDate(startDate);
  const parsedDeliveryDate = parseDate(deliveryDate);

  if (
    parsedStartDate &&
    parsedDeliveryDate &&
    parsedDeliveryDate < parsedStartDate
  ) {
    throw new Error(
      "Delivery date cannot be earlier than the start date."
    );
  }

  return {
    projectCode: projectCode.trim(),
    projectName: projectName.trim(),
    customerName: customerName.trim(),
    workOrderNumber: workOrderNumber
      ? String(workOrderNumber).trim() || null
      : null,
    projectType: projectType.trim(),
    orderValue: numericOrderValue,
    startDate: parsedStartDate,
    deliveryDate: parsedDeliveryDate,
    priority: normalizedPriority,
    status: normalizedStatus,
    description: description
      ? String(description).trim() || null
      : null,
  };

};

// GET: All projects

exports.getProjects = async (req, res) => {
  try {
    const projects = await prisma.project.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      data: projects,
    });
  } catch (error) {
    console.error("Get projects error:", error);

    return res.status(500).json({
      success: false,
      message: "Projects cannot load.",
    });
  }
};

// POST: Create project

exports.createProject = async (req, res) => {
  try {
    const projectData = prepareProjectData(req.body);

    const project = await prisma.project.create({
      data: projectData,
    });

    return res.status(201).json({
      success: true,
      message: "Project  saved successfully",
      data: project,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "This Project Code already exists..",
      });
    }

    if (error.message && !error.code) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create project error:", error);

    return res.status(500).json({
      success: false,
      message: "Project save nahi ho saka.",
    });
  }
};


// PUT: Update project

exports.updateProject = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
      });
    }

    const projectData = prepareProjectData(req.body);

    const project = await prisma.project.update({
      where: { id },
      data: projectData,
    });

    return res.status(200).json({
      success: true,
      message: "Project updated  successfully.",
      data: project,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "This Project Code is already being used by another project.",
      });
    }

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Project not found..",
      });
    }

    if (error.message && !error.code) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Update project error:", error);

    return res.status(500).json({
      success: false,
      message: "Project could not be updated.",
    });
  }
};

// DELETE: Delete project

exports.deleteProject = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
      });
    }

    await prisma.project.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully.",
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Project not Found",
      });
    }

    if (error.code === "P2003" || error.code === "P2014") {
      return res.status(409).json({
        success: false,
        message:
          "This project cannot be deleted because related records exist. Remove or reassign linked BOM and Dispatch records first.",
      });
    }

    console.error("Delete project error:", error);

    return res.status(500).json({
      success: false,
      message: "Project cannot delete .",
    });
  }
};

