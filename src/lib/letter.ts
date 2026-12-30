/** The words of an email, filled in and set out with the logo. Used to send and to preview. */
export const fill = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (all, key: string) => values[key] ?? all);

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function letter(text: string, site: string) {
  const body = escape(text).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#1f7a3d">$1</a>').replace(/\n/g, "<br>");
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#eef3ef;font-family:Arial,sans-serif;color:#17301f">
<div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden">
<div style="padding:24px 28px;border-bottom:4px solid #1f7a3d"><img src="${escape(site)}/brand/logo.png" alt="Afri Ventures" width="186" style="display:block;border:0"></div>
<div style="padding:28px;font-size:16px;line-height:1.6">${body}</div>
</div></body></html>`;
}
