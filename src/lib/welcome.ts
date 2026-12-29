/** Runs before the first paint: the welcome is for the first page of a visit only. */
export function markVisit() {
  try {
    if (sessionStorage.getItem("welcomed")) document.documentElement.dataset.welcomed = "";
    sessionStorage.setItem("welcomed", "1");
  } catch {
    // Without storage the welcome simply shows again.
  }
}

