
// const { createClient } = require("@supabase/supabase-js");

// const supabaseUrl = process.env.SUPABASE_URL;
// const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

// if (!supabaseUrl || !supabaseSecretKey) {
//   throw new Error(
//     "Missing Supabase environment variables. Check Render settings."
//   );
// }

// const supabase = createClient(
//   supabaseUrl,
//   supabaseSecretKey,
//   {
//     auth: {
//       autoRefreshToken: false,
//       persistSession: false,
//     },
//   }
// );

// module.exports = supabase;









const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.SUPABASE_URL?.trim();
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY?.trim();

console.log("[SUPABASE CONFIG CHECK]", {
  urlPresent: Boolean(supabaseUrl),
  secretKeyPresent: Boolean(supabaseSecretKey),
  bucketPresent: Boolean(process.env.SUPABASE_BUCKET?.trim()),
  secretKeyPrefix: supabaseSecretKey
    ? supabaseSecretKey.substring(0, 11)
    : "MISSING",
});

if (!supabaseUrl || !supabaseSecretKey) {
  throw new Error(
    "Missing Supabase environment variables: check SUPABASE_URL and SUPABASE_SECRET_KEY in Render."
  );
}

const supabase = createClient(
  supabaseUrl,
  supabaseSecretKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

module.exports = supabase;
