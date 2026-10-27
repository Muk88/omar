import type { CollectionConfig, PayloadRequest } from "payload";
import { isAdmin, isStaff } from "../access";

const csvCell = (v: unknown) => {
  const s = v == null ? "" : String(v);
  // Neutralise spreadsheet formulas (CSV injection) and quote every cell.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
};

/** Contact form and media inquiries. Personal data: collected with consent, visible to staff only. */
export const Messages: CollectionConfig = {
  slug: "messages",
  labels: { singular: "Message", plural: "Messages & inquiries" },
  admin: {
    group: "Inbox",
    useAsTitle: "subject",
    defaultColumns: ["subject", "name", "type", "status", "createdAt"],
    description:
      "Messages sent through the Contact Us form. Personal data: do not share outside the office. Delete a message when the sender asks (Kenya Data Protection Act).",
    components: { beforeListTable: ["/cms/components/ExportMessagesButton#ExportMessagesButton"] },
  },
  // Public submissions go through the server action (validated, rate limited), never the REST API.
  access: { read: isStaff, create: () => false, update: isStaff, delete: isAdmin },
  defaultSort: "-createdAt",
  timestamps: true,
  fields: [
    {
      type: "row",
      fields: [
        { name: "name", type: "text", required: true, admin: { readOnly: true } },
        { name: "email", type: "email", required: true, admin: { readOnly: true } },
        { name: "phone", type: "text", admin: { readOnly: true } },
      ],
    },
    {
      name: "type",
      type: "select",
      required: true,
      defaultValue: "general",
      options: [
        { label: "General", value: "general" },
        { label: "Media inquiry", value: "media" },
      ],
      admin: { readOnly: true },
    },
    { name: "organisation", label: "Organisation / media house", type: "text", admin: { readOnly: true } },
    { name: "subject", type: "text", required: true, admin: { readOnly: true } },
    { name: "message", type: "textarea", required: true, admin: { readOnly: true } },
    {
      name: "status",
      type: "select",
      defaultValue: "new",
      options: [
        { label: "New", value: "new" },
        { label: "Read", value: "read" },
        { label: "Replied", value: "replied" },
      ],
      admin: { position: "sidebar" },
    },
    { name: "notes", label: "Internal notes", type: "textarea", admin: { position: "sidebar" } },
    { name: "consentAt", label: "Consent given at", type: "date", admin: { position: "sidebar", readOnly: true, date: { pickerAppearance: "dayAndTime" } } },
    { name: "locale", type: "text", admin: { position: "sidebar", readOnly: true } },
    // Salted hash of the sender's IP, used only for rate limiting. The raw IP is never stored.
    { name: "ipHash", type: "text", index: true, admin: { hidden: true } },
  ],
  endpoints: [
    {
      path: "/export.csv",
      method: "get",
      handler: async (req: PayloadRequest) => {
        if (!req.user) return Response.json({ error: "Unauthorized" }, { status: 401 });
        const type = req.searchParams.get("type");
        const { docs } = await req.payload.find({
          collection: "messages",
          where: type ? { type: { equals: type } } : {},
          sort: "-createdAt",
          limit: 10000,
          depth: 0,
          req,
        });
        const cols = ["createdAt", "type", "status", "name", "email", "phone", "organisation", "subject", "message"] as const;
        const rows = [cols.join(","), ...docs.map((d) => cols.map((c) => csvCell(d[c])).join(","))];
        return new Response("﻿" + rows.join("\r\n"), {
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="messages-${new Date().toISOString().slice(0, 10)}.csv"`,
            "Cache-Control": "no-store",
          },
        });
      },
    },
  ],
};
