
const db = require("../config/db");

// ==========================================
// TOPLAND ENGINE - WORKFLOW SUMMARY
// Fetch actual metrics from MySQL database
// ==========================================

const getWorkflowSummary = async (req, res) => {
  try {
    const [
      [projectRows],
      [drawingRows],
      [bomRows],
      [dispatchRows],
      [dispatchStatusRows],
      [revenueRows],
      [expenseRows],
    ] = await Promise.all([
      // Total projects and project status breakdown
      db.query(`
        SELECT
          COUNT(*) AS totalProjects
        FROM project
      `),

      // Total design drawings
      db.query(`
        SELECT
          COUNT(*) AS totalDrawings
        FROM design_drawings
      `),

      // Total BOM items
      db.query(`
        SELECT
          COUNT(*) AS totalBOMItems
        FROM design_bom_items
      `),

      // Total dispatches
      db.query(`
        SELECT
          COUNT(*) AS totalDispatches
        FROM dispatches
      `),

      // Dispatch status breakdown
      db.query(`
        SELECT
          status,
          COUNT(*) AS total
        FROM dispatches
        GROUP BY status
      `),

      // Revenue summary
      db.query(`
        SELECT
          COALESCE(SUM(amount), 0) AS totalRevenue,
          COALESCE(
            SUM(
              CASE
                WHEN invoiceDate >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
                THEN amount
                ELSE 0
              END
            ),
            0
          ) AS monthlyRevenue
        FROM revenue
      `),

      // Expense summary
      db.query(`
        SELECT
          COALESCE(SUM(amount), 0) AS totalExpenses,
          COALESCE(
            SUM(
              CASE
                WHEN expenseDate >= DATE_FORMAT(CURDATE(), '%Y-%m-01')
                THEN amount
                ELSE 0
              END
            ),
            0
          ) AS monthlyExpenses
        FROM expense
      `),
    ]);

    // Convert dispatch status rows into an object
    const dispatchStatus = {};

    dispatchStatusRows.forEach((row) => {
      dispatchStatus[row.status] = Number(row.total);
    });

    const summary = {
      projects: {
        total: Number(projectRows[0].totalProjects),
      },

      designBOM: {
        totalDrawings: Number(drawingRows[0].totalDrawings),
        totalBOMItems: Number(bomRows[0].totalBOMItems),
      },

      dispatch: {
        total: Number(dispatchRows[0].totalDispatches),
        status: dispatchStatus,
      },

      finance: {
        totalRevenue: Number(revenueRows[0].totalRevenue),
        monthlyRevenue: Number(revenueRows[0].monthlyRevenue),
        totalExpenses: Number(expenseRows[0].totalExpenses),
        monthlyExpenses: Number(expenseRows[0].monthlyExpenses),
      },
    };

    return res.status(200).json({
      success: true,
      message: "Workflow summary fetched successfully.",
      data: summary,
    });
  } catch (error) {
    console.error("Workflow summary error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch workflow summary.",
    });
  }
};

module.exports = {
  getWorkflowSummary,
};
