import type { Choice } from "@/components/Combo";

// Every country and territory of ISO 3166, by its two letters.
const CODES =
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW";

/** Other names and short forms people type. */
const ALSO: Record<string, string[]> = {
  CI: ["Ivory Coast", "Cote d'Ivoire"],
  AE: ["UAE", "Emirates", "Dubai", "Abu Dhabi"],
  GB: ["UK", "Britain", "Great Britain", "England", "Scotland", "Wales"],
  US: ["USA", "America"],
  NG: ["Lagos"],
  IN: ["Bharat", "Mumbai"],
  CD: ["DRC", "Congo Kinshasa"],
  CG: ["Congo Brazzaville"],
  CN: ["PRC"],
  CZ: ["Czech Republic"],
  SZ: ["Swaziland"],
  MM: ["Burma"],
  NL: ["Holland"],
  KR: ["Korea"],
  CV: ["Cape Verde"],
  TR: ["Turkey"],
  VN: ["Viet Nam"],
};

/** The name of a country by its two letters, in English. */
export function countryName(code: string) {
  try {
    return code ? (new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? "") : "";
  } catch {
    return "";
  }
}

/**
 * The countries where the group has a company, then one row for everywhere else. That row is also found by the
 * name of any other country, so that typing "Germany" does not end in nothing. The value sent is the name.
 */
export function countryChoices(own: { code: string; name: string }[], elsewhere: string): Choice[] {
  const also = (code: string) => [code, ...(ALSO[code] ?? [])];
  const has = new Set(own.map((c) => c.code));
  const others = CODES.split(" ").filter((code) => !has.has(code)).flatMap((code) => [countryName(code), ...(ALSO[code] ?? [])]);
  return [...own.map((c) => ({ value: c.name, label: c.name, also: also(c.code) })), { value: elsewhere, label: elsewhere, also: others, last: true }];
}
