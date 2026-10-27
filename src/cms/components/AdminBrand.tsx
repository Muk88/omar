/** Admin panel logo, icon and dashboard welcome. Plain inline styles: these render inside Payload's UI. */
const mark: React.CSSProperties = {
  display: "inline-grid",
  placeItems: "center",
  width: 40,
  height: 40,
  borderRadius: 10,
  background: "#008000",
  color: "#fff",
  fontWeight: 800,
  fontSize: 18,
};

export function AdminIcon() {
  return (
    <span style={{ ...mark, width: 28, height: 28, borderRadius: 8, fontSize: 13 }}>
      H<span style={{ color: "#f5a623" }}>O</span>
    </span>
  );
}

export function AdminLogo() {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
      <span style={mark}>
        H<span style={{ color: "#f5a623" }}>O</span>
      </span>
      <span style={{ lineHeight: 1.2 }}>
        <strong style={{ display: "block", fontSize: 20 }}>Hassan Omar</strong>
        <span style={{ fontSize: 12, letterSpacing: 2, color: "#008000", fontWeight: 700 }}>WEBSITE ADMIN</span>
      </span>
    </span>
  );
}

const tasks = [
  ["Post news or a press statement", "/admin/collections/posts/create"],
  ["Add an event", "/admin/collections/events/create"],
  ["Upload photos", "/admin/collections/media/create"],
  ["Read messages", "/admin/collections/messages"],
  ["Edit the home page", "/admin/globals/home"],
  ["Update contact details & social links", "/admin/globals/site-settings"],
];

export function AdminWelcome() {
  return (
    <div style={{ marginBottom: 32, padding: 24, borderRadius: 16, background: "#eef7ee", border: "1px solid #cfe6cf" }}>
      <h2 style={{ margin: 0, fontSize: 22 }}>Welcome 👋 What would you like to do?</h2>
      <p style={{ margin: "8px 0 16px", color: "#4b5563" }}>
        Save as <strong>Draft</strong> to work privately, use <strong>Preview</strong> to see the page, then <strong>Publish</strong>. Only
        publish verified facts. See the content checklist before publishing.
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {tasks.map(([label, href]) => (
          <a
            key={href}
            href={href}
            style={{ padding: "10px 16px", borderRadius: 999, background: "#fff", border: "1px solid #008000", color: "#006400", fontWeight: 600, textDecoration: "none" }}
          >
            {label}
          </a>
        ))}
      </div>
    </div>
  );
}
