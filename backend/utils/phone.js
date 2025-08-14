function normalizePhoneNumber(input) {
  if (!input) return null;
  const raw = String(input).trim();

  // keep leading + then digits; otherwise only digits
  const hasPlus = raw.startsWith("+");
  const digits = raw.replace(/[^\d]/g, "");
  let e164 = hasPlus ? `+${digits}` : digits;

  const defaultCode = process.env.DEFAULT_COUNTRY_CODE || "+91";
  if (!hasPlus && e164.length === 10) {
    e164 = `${defaultCode}${e164}`;
  }

  // must start with +
  if (!e164.startsWith("+")) return null;
  return e164;
}

module.exports = { normalizePhoneNumber };
