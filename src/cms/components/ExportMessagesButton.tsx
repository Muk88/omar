/** Shown above the Messages list in the admin: one-click CSV downloads. */
export function ExportMessagesButton() {
  const link: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    padding: "8px 16px",
    borderRadius: 999,
    background: "#008000",
    color: "#fff",
    fontWeight: 600,
    textDecoration: "none",
    marginRight: 8,
  };
  return (
    <div style={{ margin: "0 0 20px", display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
      <a href="/api/messages/export.csv" style={link}>
        Export all messages (CSV)
      </a>
      <a href="/api/messages/export.csv?type=media" style={{ ...link, background: "#f5a623", color: "#0a0a0a" }}>
        Export media inquiries (CSV)
      </a>
    </div>
  );
}
