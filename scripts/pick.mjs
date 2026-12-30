// Choosing in the site's dropdown (src/components/Combo.tsx) as a person does: open it, then take a row.

/** `field` is the form name, or a locator of the text field itself. `wanted`: the value, { label } or { index }. */
export async function pick(scope, field, wanted) {
  const box = typeof field === "string" ? scope.locator(`span:has(> input[type=hidden][name="${field}"])`) : field.locator("xpath=..");
  await box.locator("> [role=combobox]").click();
  const rows = box.locator("[role=option]");
  if (typeof wanted === "string") await box.locator(`[role=option][data-value="${wanted}"]`).click();
  else if (wanted.label) await rows.filter({ hasText: wanted.label }).first().click();
  else await rows.nth(wanted.index).click();
}

/** What a dropdown with a form name will send. */
export const picked = (scope, name) => scope.locator(`input[type=hidden][name="${name}"]`).first().inputValue();
