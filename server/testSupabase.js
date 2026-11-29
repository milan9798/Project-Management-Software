const supabase = require("./config/supabase");

async function testSupabase() {
  const { data, error } = await supabase.storage.listBuckets();

  if (error) {
    console.error("Supabase connection failed:", error.message);
    return;
  }

  console.log("Supabase connected successfully!");

  console.log(
    "Design BOM bucket available:",
    data.some((bucket) => bucket.name === "design-bom")
  );
}

testSupabase();
