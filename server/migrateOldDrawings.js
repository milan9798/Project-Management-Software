const db = require("./config/db");
const supabase = require("./config/supabase");
const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const BUCKET = process.env.SUPABASE_BUCKET || "design-bom";

async function migrateDrawings() {
  const [drawings] = await db.query(`
    SELECT id, stored_file_name, original_file_name, mime_type, storage_path
    FROM design_drawings
    WHERE storage_path IS NULL OR storage_path = ''
  `);

  console.log("Drawings to migrate:", drawings.length);

  for (const drawing of drawings) {
    const localPath = path.join(
      __dirname,
      "uploads",
      "design-bom",
      drawing.stored_file_name
    );

    if (!fs.existsSync(localPath)) {
      console.log("File missing:", drawing.stored_file_name);
      continue;
    }

    const fileBuffer = fs.readFileSync(localPath);
    const extension = path.extname(drawing.stored_file_name);
    const storagePath =
      `drawings/${drawing.id}/${randomUUID()}${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, fileBuffer, {
        contentType: drawing.mime_type || "application/pdf",
        upsert: false,
      });

    if (uploadError) {
      console.error("Upload failed:", drawing.id, uploadError.message);
      continue;
    }

    await db.query(
      "UPDATE design_drawings SET storage_path = ? WHERE id = ?",
      [storagePath, drawing.id]
    );

    console.log("Migrated successfully:", drawing.original_file_name);
  }

  console.log("Drawing migration completed.");
}

migrateDrawings()
  .catch((error) => console.error("Migration error:", error.message))
  .finally(async () => {
    if (typeof db.end === "function") {
      await db.end();
    }
  });
