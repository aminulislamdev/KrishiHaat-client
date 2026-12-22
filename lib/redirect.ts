// Only same-site absolute paths are valid post-login destinations.
// Rejects absolute URLs, protocol-relative URLs ("//evil.com"), backslash
// tricks ("/\\evil.com") and schemes like "javascript:".
export const safeInternalPath = (value: string | null | undefined): string | null => {
  if (!value) return null;

  // Must be a path, and the first segment must not be a host.
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return null;

  try {
    // Resolve against a fixed origin: anything that escapes it is not a path.
    const url = new URL(value, "http://internal.invalid");
    if (url.origin !== "http://internal.invalid") return null;

    // Dot segments can normalize back to a protocol-relative path
    // ("/..//evil.com" -> "//evil.com"), so check the RESULT too.
    const path = url.pathname + url.search + url.hash;
    if (path.startsWith("//") || path.startsWith("/\\")) return null;

    return path;
  } catch {
    return null;
  }
};
