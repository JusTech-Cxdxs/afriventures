import "server-only";

/** The country the server in front names for this connection, as two letters. Nothing else is read or kept. */
export const connectionCountry = (headers: Headers) => headers.get(process.env.COUNTRY_HEADER || "x-vercel-ip-country")?.slice(0, 2).toUpperCase() ?? "";
