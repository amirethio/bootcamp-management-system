export function cleanBody(body: Record<string, any>) {
  const cleaned: Record<string, any> = {};

  for (const key in body) {
    const value = body[key];

    if (typeof value === "string" && value.trim() === "") {
      continue;
    }

    cleaned[key] = value;
  }

  return cleaned;
}
