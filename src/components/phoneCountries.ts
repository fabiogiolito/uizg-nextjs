/* Phone countries and number formatting for PhoneInput. No "use client": servers can validate with phoneValidity too. */

/** Every country and its dial code. Where several share one, the first listed is the one a bare number gets. */
const DIAL_CODES =
  "US1 CA1 " +
  "RU7 KZ7 EG20 ZA27 GR30 NL31 BE32 FR33 ES34 HU36 IT39 VA39 RO40 CH41 AT43 GB44 GG44 IM44 JE44 DK45 SE46 NO47 SJ47 PL48 DE49 PE51 MX52 CU53 AR54 BR55 CL56 CO57 VE58 " +
  "MY60 AU61 CC61 CX61 ID62 PH63 NZ64 SG65 TH66 JP81 KR82 VN84 CN86 TR90 IN91 PK92 AF93 LK94 MM95 IR98 " +
  "SS211 MA212 EH212 DZ213 TN216 LY218 GM220 SN221 MR222 ML223 GN224 CI225 BF226 NE227 TG228 BJ229 MU230 LR231 SL232 GH233 NG234 TD235 CF236 CM237 CV238 ST239 GQ240 GA241 CG242 CD243 AO244 GW245 IO246 SC248 SD249 " +
  "RW250 ET251 SO252 DJ253 KE254 TZ255 UG256 BI257 MZ258 ZM260 MG261 RE262 YT262 ZW263 NA264 MW265 LS266 BW267 SZ268 KM269 SH290 ER291 AW297 FO298 GL299 " +
  "GI350 PT351 LU352 IE353 IS354 AL355 MT356 CY357 FI358 AX358 BG359 LT370 LV371 EE372 MD373 AM374 BY375 AD376 MC377 SM378 UA380 RS381 ME382 XK383 HR385 SI386 BA387 MK389 " +
  "CZ420 SK421 LI423 FK500 BZ501 GT502 SV503 HN504 NI505 CR506 PA507 PM508 HT509 GP590 BL590 MF590 BO591 GY592 EC593 GF594 PY595 MQ596 SR597 UY598 CW599 BQ599 " +
  "TL670 NF672 BN673 NR674 PG675 TO676 SB677 VU678 FJ679 PW680 WF681 CK682 NU683 WS685 KI686 NC687 TV688 PF689 TK690 FM691 MH692 " +
  "KP850 HK852 MO853 KH855 LA856 BD880 TW886 MV960 LB961 JO962 SY963 IQ964 KW965 SA966 YE967 OM968 PS970 AE971 IL972 BH973 QA974 BT975 MN976 NP977 TJ992 TM993 AZ994 GE995 KG996 UZ998 " +
  "AG1268 AI1264 AS1684 BB1246 BM1441 BS1242 DM1767 DO1809 GD1473 GU1671 JM1876 KN1869 KY1345 LC1758 MP1670 MS1664 PR1787 SX1721 TC1649 TT1868 VC1784 VG1284 VI1340";

/**
 * How the most common countries write a number after the dial code, shortest first when there are
 * several lengths. A number is complete between the shortest and the longest; `min` lowers that for
 * countries whose shorter numbers use the same groups.
 */
const PATTERNS: Record<string, { patterns: string[]; min?: number }> = {
  US: { patterns: ["(###) ###-####"] },
  CA: { patterns: ["(###) ###-####"] },
  MX: { patterns: ["## #### ####"] },
  BR: { patterns: ["(##) ####-####", "(##) #####-####"] },
  AR: { patterns: ["## ####-####", "# ## ####-####"] },
  CO: { patterns: ["### ### ####"] },
  GB: { patterns: ["#### ######"], min: 9 },
  IE: { patterns: ["## ### ####"], min: 7 },
  FR: { patterns: ["# ## ## ## ##"] },
  ES: { patterns: ["### ## ## ##"] },
  PT: { patterns: ["### ### ###"] },
  IT: { patterns: ["### ### ####", "### #### ####"], min: 6 },
  DE: { patterns: ["### #######", "### ########"], min: 6 },
  AT: { patterns: ["### ##########"], min: 6 },
  CH: { patterns: ["## ### ## ##"] },
  NL: { patterns: ["# ########"] },
  BE: { patterns: ["# ### ## ##", "### ## ## ##"] },
  SE: { patterns: ["## ### ## ##"], min: 7 },
  NO: { patterns: ["### ## ###"] },
  DK: { patterns: ["## ## ## ##"] },
  FI: { patterns: ["## ### ####", "## ### #####"], min: 6 },
  PL: { patterns: ["### ### ###"] },
  TR: { patterns: ["### ### ## ##"] },
  RU: { patterns: ["### ###-##-##"] },
  IN: { patterns: ["##### #####"] },
  CN: { patterns: ["### #### ####"], min: 9 },
  JP: { patterns: ["# #### ####", "## #### ####"] },
  KR: { patterns: ["## #### ####"], min: 8 },
  AU: { patterns: ["### ### ###"] },
  NZ: { patterns: ["## ### ####", "## ### #####"], min: 8 },
  SG: { patterns: ["#### ####"] },
  HK: { patterns: ["#### ####"] },
  ZA: { patterns: ["## ### ####"] },
  AE: { patterns: ["## ### ####"], min: 8 },
  SA: { patterns: ["## ### ####"] },
  IL: { patterns: ["## ### ####"], min: 8 },
};

/** Countries whose numbers really start with 0; elsewhere a leading 0 is only dialed inside the country. */
const KEEPS_ZERO = new Set(["IT", "VA", "SM", "CI", "CG", "BJ"]);

export type PhoneCountry = { code: string; dial: string };

export const phoneCountries: PhoneCountry[] = DIAL_CODES.split(" ").map((c) => ({ code: c.slice(0, 2), dial: c.slice(2) }));
export const phoneCountry = (code: string) => phoneCountries.find((c) => c.code === code.toUpperCase()) ?? phoneCountries[0];

/** The country's flag as an emoji: its two letters as regional indicators. */
export const flagEmoji = (code: string) => String.fromCodePoint(...[...code].map((c) => c.charCodeAt(0) + 0x1f1a5));

const names = new Map<string, Intl.DisplayNames>();
export function countryName(code: string, locale = "en") {
  if (!names.has(locale)) names.set(locale, new Intl.DisplayNames(locale, { type: "region" }));
  return names.get(locale)!.of(code) ?? code;
}

export const phoneDigits = (text: string) => text.replace(/\D/g, "");

/** The country with the longest dial code that `digits` (after the +) starts with. */
export function detectCountry(digits: string) {
  let best: PhoneCountry | undefined;
  for (const c of phoneCountries) if (digits.startsWith(c.dial) && c.dial.length > (best?.dial.length ?? 0)) best = c;
  return best;
}

/** Drops the prefix only dialed inside the country: 0 in most, 1 in North America, 8 in Russia and Kazakhstan. */
export function stripTrunk({ code, dial }: PhoneCountry, national: string) {
  if (dial === "1") return national.replace(/^1/, "");
  if (dial === "7") return national.length > 10 ? national.replace(/^8/, "") : national;
  return KEEPS_ZERO.has(code) ? national : national.replace(/^0+/, "");
}

/** Splits an E.164 value. Countries that share a dial code can't be told apart, so `preferred` wins when it fits. */
export function splitPhone(value: string, preferred: PhoneCountry) {
  const digits = phoneDigits(value);
  if (!value.startsWith("+")) return { country: preferred, national: digits };
  const country = digits.startsWith(preferred.dial) ? preferred : detectCountry(digits);
  return country ? { country, national: digits.slice(country.dial.length) } : { country: preferred, national: digits };
}

const size = (pattern: string) => pattern.split("#").length - 1;
const patternFor = (code: string, length: number) => {
  const patterns = PATTERNS[code]?.patterns;
  return patterns?.find((p) => size(p) >= length) ?? patterns?.at(-1);
};

/** Formats the digits after the dial code as far as they go. Extra digits follow the pattern; no pattern groups by three. */
export function formatNational(code: string, national: string) {
  const pattern = patternFor(code, national.length);
  if (!pattern) return national.replace(/(\d{3})(?=\d{2})/g, "$1 ");
  let out = "";
  let i = 0;
  for (const ch of pattern) {
    if (i >= national.length) break;
    out += ch === "#" ? national[i++] : ch;
  }
  return out + national.slice(i);
}

/** The country's pattern with zeros, as a placeholder. */
export const phoneExample = (code: string) => (PATTERNS[code]?.patterns.at(-1) ?? "### ### ###").replaceAll("#", "0");

export type PhoneValidity = "too-short" | "too-long" | "invalid";

/**
 * What is wrong with an E.164 number, or null when it is fine or empty: too short or too long for its
 * country, or invalid when it isn't + and a known dial code. Checks length only, not whether the number exists.
 */
export function phoneValidity(value: string, country?: string): PhoneValidity | null {
  if (!value) return null;
  const detected = /^\+\d+$/.test(value) ? detectCountry(value.slice(1)) : undefined;
  if (!detected) return "invalid";
  const { country: c, national } = splitPhone(value, country ? phoneCountry(country) : detected);
  const entry = PATTERNS[c.code];
  // Without a pattern: anything from 4 digits up to E.164's 15 in total.
  const min = entry ? entry.min ?? size(entry.patterns[0]) : 4;
  const max = entry ? size(entry.patterns.at(-1)!) : 15 - c.dial.length;
  return national.length < min ? "too-short" : national.length > max ? "too-long" : null;
}
