import "server-only";
import type { PlatformInfo } from "@/lib/platform";

const pick = (value: string | undefined, usual = "") => value?.trim() || usual;

/** Every value is a server setting. */
export function platform(): PlatformInfo {
  const name = pick(process.env.PLATFORM_NAME, "EJO 100");
  const url = pick(process.env.PLATFORM_URL, "https://justech-dev.vercel.app");
  return {
    name,
    poweredBy: pick(process.env.PLATFORM_POWERED_BY, `Powered by ${name}`),
    maker: pick(process.env.PLATFORM_MAKER, "Just Technologies (JusTech)"),
    website: /^https?:\/\/[^\s"'<>]+$/i.test(url) ? url : "https://justech-dev.vercel.app",
    supportEmail: pick(process.env.PLATFORM_SUPPORT_EMAIL),
    supportPhone: pick(process.env.PLATFORM_SUPPORT_PHONE),
  };
}
