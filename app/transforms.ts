// Pure text transforms shared by Text tools and Clipboard tabs.

export type Transform =
  | "json-format"
  | "json-minify"
  | "base64-encode"
  | "base64-decode"
  | "url-encode"
  | "url-decode"
  | "trim-lines"
  | "dedupe-lines"
  | "sort-lines"
  | "reverse-lines"
  | "uppercase"
  | "lowercase"
  | "camelCase"
  | "snake_case"
  | "kebab-case";

export const TRANSFORMS: { id: Transform; label: string }[] = [
  { id: "json-format", label: "JSON format" },
  { id: "json-minify", label: "JSON minify" },
  { id: "base64-encode", label: "Base64 encode" },
  { id: "base64-decode", label: "Base64 decode" },
  { id: "url-encode", label: "URL encode" },
  { id: "url-decode", label: "URL decode" },
  { id: "trim-lines", label: "Trim lines" },
  { id: "dedupe-lines", label: "Dedupe lines" },
  { id: "sort-lines", label: "Sort lines" },
  { id: "reverse-lines", label: "Reverse lines" },
  { id: "uppercase", label: "UPPERCASE" },
  { id: "lowercase", label: "lowercase" },
  { id: "camelCase", label: "camelCase" },
  { id: "snake_case", label: "snake_case" },
  { id: "kebab-case", label: "kebab-case" },
];

function b64encode(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function b64decode(s: string): string {
  const bin = atob(s.trim());
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function toCase(text: string, mode: "camelCase" | "snake_case" | "kebab-case"): string {
  const words = text
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[\s_\-]+/)
    .filter(Boolean);
  if (mode === "camelCase") {
    return words
      .map((w, i) =>
        i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(),
      )
      .join("");
  }
  const sep = mode === "snake_case" ? "_" : "-";
  return words.map((w) => w.toLowerCase()).join(sep);
}

export function applyTransform(id: Transform, input: string): string {
  const text = input;
  switch (id) {
    case "json-format":
      return JSON.stringify(JSON.parse(text), null, 2);
    case "json-minify":
      return JSON.stringify(JSON.parse(text));
    case "base64-encode":
      return b64encode(text);
    case "base64-decode":
      return b64decode(text);
    case "url-encode":
      return encodeURIComponent(text);
    case "url-decode":
      return decodeURIComponent(text);
    case "trim-lines":
      return text
        .split("\n")
        .map((l) => l.trim())
        .join("\n");
    case "dedupe-lines":
      return [...new Set(text.split("\n"))].join("\n");
    case "sort-lines":
      return text.split("\n").sort().join("\n");
    case "reverse-lines":
      return text.split("\n").reverse().join("\n");
    case "uppercase":
      return text.toUpperCase();
    case "lowercase":
      return text.toLowerCase();
    case "camelCase":
    case "snake_case":
    case "kebab-case":
      return toCase(text, id);
    default:
      return text;
  }
}
