/** Puts the visitor's chosen colour mode on the page. Also run before the first paint, so nothing flashes. */
export function applyTheme() {
  let choice: string | null = null;
  try {
    choice = localStorage.getItem("theme");
  } catch {
    // Storage can be closed to the page; light is the default.
  }
  const dark = choice === "dark" || (choice === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}
