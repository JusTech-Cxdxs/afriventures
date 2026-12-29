import "server-only";

/** The small line under the admin's loader and in its footer. A server setting: change it, or set it empty to remove it. */
export const credit = () => (process.env.ADMIN_CREDIT ?? "Powered by EJO 100").trim();
