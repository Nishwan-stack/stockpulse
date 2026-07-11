// Reference implementation — Supabase server client (service-role, RLS-aware via user JWT passthrough).

const { createClient } = require("@supabase/supabase-js");

// SUPABASE_SERVICE_ROLE_KEY must only ever be used server-side.
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

module.exports = { supabase };
