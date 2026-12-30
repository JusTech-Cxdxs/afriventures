import "server-only";
import type { User } from "./auth";

/**
 * Which enquiries a person may see: an administrator all; Human resources the CVs; anyone else their
 * team's and those given to them. Use as `and ${seen(user, n).sql}`, its values starting at $n.
 */
export const seen = (user: User, n: number) => ({
  sql: `($${n}::boolean or ($${n + 1}::boolean and kind = 'cv') or team = $${n + 2} or assignee = $${n + 3}::int)`,
  values: [user.role === "admin", user.role === "hr", user.role === "hr" ? "-" : user.team || "-", user.role === "hr" ? 0 : user.id] as unknown[],
});
