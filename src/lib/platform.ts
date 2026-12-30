/**
 * The platform behind the admin, from one place. Its brand appears only on the staff sign-in pages,
 * the admin frame and the admin loader: never on the public website or in any email.
 */
export type PlatformInfo = { name: string; poweredBy: string; maker: string; website: string; supportEmail: string; supportPhone: string };

/** The words before the name in "Powered by EJO 100", for the two-line credit. */
export function poweredByLead(p: PlatformInfo) {
  const i = p.poweredBy.lastIndexOf(p.name);
  return (i > 0 ? p.poweredBy.slice(0, i) : "Powered by").trim();
}
