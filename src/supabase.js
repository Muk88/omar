const config = require("./config");

const isEnabled = () => process.env.NODE_ENV !== "test" && Boolean(config.supabase.url && config.supabase.serviceRoleKey);

const headers = () => ({
  apikey: config.supabase.serviceRoleKey,
  Authorization: `Bearer ${config.supabase.serviceRoleKey}`,
  "Content-Type": "application/json",
});

/**
 * Syncs admin users from Supabase admin_users table into store if store has no users.
 */
async function syncFromSupabase(store) {
  if (!isEnabled()) return false;
  try {
    const res = await fetch(`${config.supabase.url}/rest/v1/admin_users?select=*`, {
      headers: headers(),
    });
    if (!res.ok) return false;
    const rows = await res.json();
    if (Array.isArray(rows) && rows.length > 0) {
      const existing = store.all("users");
      const existingEmails = new Set(existing.map((u) => u.email.toLowerCase()));
      let changed = false;
      const merged = [...existing];
      for (const r of rows) {
        if (!existingEmails.has(r.email.toLowerCase())) {
          merged.push({
            id: r.id,
            email: r.email,
            name: r.name,
            role: r.role,
            passwordHash: r.password_hash,
            sessionVersion: r.session_version || 1,
            createdAt: r.created_at,
            updatedAt: r.updated_at,
          });
          existingEmails.add(r.email.toLowerCase());
          changed = true;
        }
      }
      if (changed) {
        store.write("users", merged);
      }
      return true;
    }
  } catch (err) {
    console.warn("[supabase] User sync failed:", err.message);
  }
  return false;
}

/**
 * Pushes a user to Supabase admin_users table.
 */
async function saveAdminUser(user) {
  if (!isEnabled()) return false;
  try {
    const row = {
      id: user.id,
      email: user.email.toLowerCase(),
      name: user.name,
      role: user.role,
      password_hash: user.passwordHash,
      session_version: user.sessionVersion || 1,
      created_at: user.createdAt || new Date().toISOString(),
      updated_at: user.updatedAt || new Date().toISOString(),
    };
    await fetch(`${config.supabase.url}/rest/v1/admin_users`, {
      method: "POST",
      headers: { ...headers(), Prefer: "resolution=merge-duplicates" },
      body: JSON.stringify(row),
    });
    return true;
  } catch (err) {
    console.warn("[supabase] Failed to save user:", err.message);
    return false;
  }
}

/**
 * Pushes a contact form message to Supabase messages table.
 */
async function saveMessage(msg) {
  if (!isEnabled()) return false;
  try {
    const row = {
      id: msg.id,
      type: msg.type || "general",
      name: (msg.name || "").slice(0, 100),
      email: (msg.email || "").slice(0, 200),
      phone: (msg.phone || "").slice(0, 30),
      organisation: (msg.organisation || "").slice(0, 150),
      subject: (msg.subject || "").slice(0, 150),
      message: (msg.message || "").slice(0, 5000),
      status: msg.status || "new",
      notes: (msg.notes || "").slice(0, 3000),
      locale: msg.locale === "sw" ? "sw" : "en",
      consent_at: msg.consentAt || new Date().toISOString(),
      ip_hash: msg.ipHash || "",
      created_at: msg.createdAt || new Date().toISOString(),
      updated_at: msg.updatedAt || new Date().toISOString(),
    };
    await fetch(`${config.supabase.url}/rest/v1/messages`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(row),
    });
    return true;
  } catch (err) {
    console.warn("[supabase] Failed to save message:", err.message);
    return false;
  }
}

module.exports = { isEnabled, syncFromSupabase, saveAdminUser, saveMessage };
