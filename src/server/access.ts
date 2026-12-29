import "server-only";
import type { User } from "./auth";

/** Administrators see every enquiry; anyone else only their own team's. Use as `and ${seen(user, n)}`. */
export const seen = (user: User, n: number) => ({ sql: `($${n} or team = $${n + 1})`, values: [user.role === "admin", user.team || "-"] });
