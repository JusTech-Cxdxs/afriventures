/** Who may do what in the admin. Every page, action and address checks it. */
export const ROLES = {
  admin: "Administrator",
  editor: "Editor (website and news)",
  member: "Team member (own enquiries)",
  hr: "Human resources (CVs and job openings)",
} as const;
export type Role = keyof typeof ROLES;

export type Area = "dashboard" | "enquiries" | "news" | "jobs" | "pages" | "media" | "logos" | "companies" | "menus" | "teams" | "email" | "people" | "activity" | "assistant";

const WEBSITE: Area[] = ["news", "jobs", "pages", "media", "logos", "companies", "menus"];
const MAY: Record<Role, Area[]> = {
  admin: ["dashboard", "enquiries", ...WEBSITE, "teams", "email", "people", "activity", "assistant"],
  editor: ["dashboard", "enquiries", ...WEBSITE],
  member: ["dashboard", "enquiries"],
  hr: ["dashboard", "enquiries", "jobs"],
};

export const can = (user: { role: Role }, area: Area) => MAY[user.role]?.includes(area) ?? false;
