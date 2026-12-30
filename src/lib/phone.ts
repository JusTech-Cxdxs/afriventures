/** Shown until the client gives the real number. It is never a link, so that nobody is called by mistake. */
export const PLACEHOLDER = "+234 123 456 7890";

/** The number, or nothing while only the placeholder stands there. */
export const realNumber = (number: string) => (number.replace(/\D/g, "").includes("1234567890") ? "" : number);
