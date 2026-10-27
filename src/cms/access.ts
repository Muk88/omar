import type { Access, FieldAccess } from "payload";

type Role = "admin" | "editor";
const roleOf = (user: unknown): Role | undefined => (user as { role?: Role } | null)?.role;

export const isAdmin: Access = ({ req }) => roleOf(req.user) === "admin";
export const isAdminField: FieldAccess = ({ req }) => roleOf(req.user) === "admin";
export const isStaff: Access = ({ req }) => Boolean(req.user);

/** Public can read published documents; signed-in staff can read drafts too. */
export const publishedOrStaff: Access = ({ req }) => (req.user ? true : { _status: { equals: "published" } });

/** Staff can update their own account; admins can update anyone. */
export const adminOrSelf: Access = ({ req }) => {
  if (roleOf(req.user) === "admin") return true;
  return req.user ? { id: { equals: req.user.id } } : false;
};
