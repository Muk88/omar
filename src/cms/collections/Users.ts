import type { CollectionConfig } from "payload";
import { adminOrSelf, isAdmin, isAdminField, isStaff } from "../access";

export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Team member", plural: "Team members" },
  auth: { maxLoginAttempts: 5, lockTime: 15 * 60 * 1000, tokenExpiration: 8 * 60 * 60 },
  admin: { useAsTitle: "email", defaultColumns: ["name", "email", "role"], group: "Settings" },
  access: { read: isStaff, create: isAdmin, update: adminOrSelf, delete: isAdmin, admin: ({ req }) => Boolean(req.user) },
  hooks: {
    // The very first account becomes an Admin so someone can manage the team.
    beforeChange: [
      async ({ data, req, operation }) => {
        if (operation === "create") {
          const { totalDocs } = await req.payload.count({ collection: "users", overrideAccess: true });
          if (totalDocs === 0) data.role = "admin";
        }
        return data;
      },
    ],
  },
  fields: [
    { name: "name", type: "text", required: true },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "editor",
      saveToJWT: true,
      options: [
        { label: "Admin (full access, manages team)", value: "admin" },
        { label: "Editor (manages content)", value: "editor" },
      ],
      access: { update: isAdminField, create: isAdminField },
    },
  ],
};
