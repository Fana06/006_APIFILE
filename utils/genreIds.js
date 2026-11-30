function parseGenreIds(value) {
  if (value === undefined) return undefined;
  if (Array.isArray(value)) return normalizeIds(value);
  if (typeof value !== "string") {
    throw Object.assign(new Error("genre_ids harus berupa daftar ID."), { status: 400 });
  }

  let parsed;
  try {
    parsed = JSON.parse(value);
  } catch {
    parsed = value.split(",").map((id) => id.trim());
  }

  if (!Array.isArray(parsed)) {
    throw Object.assign(new Error("genre_ids harus berupa array ID."), { status: 400 });
  }
  return normalizeIds(parsed);
}

function normalizeIds(values) {
  const isPositiveInteger = (value) =>
    (typeof value === "number" && Number.isSafeInteger(value) && value > 0) ||
    (typeof value === "string" && /^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value)));
  if (values.some((value) => !isPositiveInteger(value))) {
    throw Object.assign(new Error("Setiap ID genre harus berupa bilangan bulat positif."), { status: 400 });
  }
  return [...new Set(values.map(Number))];
}

module.exports = { parseGenreIds };
