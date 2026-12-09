import {
  File,
  FileText,
  FileSpreadsheet,
  FileImage,
  FileVideo,
  FileAudio,
  FileArchive,
  Code2,
} from "lucide-react";
import type { ToolbarGroup } from "../RichTextEditor";
import type {
  EmailRecipient,
  EmailSenderOption,
  EmailSignatureOption,
} from "./types";

export const DEFAULT_TOOLBAR: ToolbarGroup[] = ["history", "inline", "align", "list", "link"];
export const NO_SIGNATURE_ID = "__none__";

export function attachIcon(mime: string, name?: string) {
  const lowerMime = (mime ?? "").toLowerCase();
  const lowerName = (name ?? "").toLowerCase();
  if (lowerMime.startsWith("image/") || /\.(png|jpe?g|gif|webp|svg|bmp|ico)$/.test(lowerName)) {
    return FileImage;
  }
  if (lowerMime.startsWith("video/") || /\.(mp4|webm|mov|avi|mkv)$/.test(lowerName)) {
    return FileVideo;
  }
  if (lowerMime.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|flac)$/.test(lowerName)) {
    return FileAudio;
  }
  if (
    lowerMime.includes("spreadsheet") ||
    lowerMime.includes("excel") ||
    lowerMime.includes("csv") ||
    /\.(xlsx?|csv|ods)$/.test(lowerName)
  ) {
    return FileSpreadsheet;
  }
  if (
    lowerMime.includes("pdf") ||
    lowerMime.includes("text") ||
    lowerMime.includes("word") ||
    /\.(pdf|docx?|txt|md|rtf)$/.test(lowerName)
  ) {
    return FileText;
  }
  if (
    lowerMime.includes("zip") ||
    lowerMime.includes("compressed") ||
    lowerMime.includes("tar") ||
    lowerMime.includes("gz") ||
    lowerMime.includes("rar") ||
    /\.(zip|rar|7z|tar|gz)$/.test(lowerName)
  ) {
    return FileArchive;
  }
  if (
    lowerMime.includes("javascript") ||
    lowerMime.includes("json") ||
    lowerMime.includes("xml") ||
    /\.(js|ts|tsx|jsx|json|xml|html|css)$/.test(lowerName)
  ) {
    return Code2;
  }
  return File;
}

export function fmtSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function parseRecipientInput(raw: string): EmailRecipient | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^(.+?)\s*<([^>]+)>$/) ?? null;
  if (match) {
    return { name: match[1].trim(), email: match[2].trim() };
  }
  if (trimmed.includes("@")) {
    return { email: trimmed };
  }
  return null;
}

export function filterRecipientSuggestions(
  suggestions: readonly EmailRecipient[],
  recipients: readonly EmailRecipient[],
  query: string,
): EmailRecipient[] {
  const normalized = query.toLowerCase();
  return suggestions.filter(
    (s) =>
      (s.name?.toLowerCase().includes(normalized) ||
        s.email.toLowerCase().includes(normalized)) &&
      !recipients.find((r) => r.email === s.email),
  );
}

export function mergeUniqueRecipients(
  current: readonly EmailRecipient[],
  incoming: readonly EmailRecipient[],
): EmailRecipient[] {
  const existing = new Set(current.map((r) => r.email.trim().toLowerCase()));
  const additions = incoming.filter((r) => {
    const key = r.email.trim().toLowerCase();
    if (!key || existing.has(key)) return false;
    existing.add(key);
    return true;
  });
  return additions.length > 0 ? [...current, ...additions] : [...current];
}

export function resolveInitialFromId(
  fromOptions: readonly EmailSenderOption[],
  defaultFromId?: string,
): string {
  if (defaultFromId && fromOptions.some((o) => o.id === defaultFromId)) {
    return defaultFromId;
  }
  return fromOptions[0]?.id ?? "";
}

export function resolveInitialSignatureId(
  signatures: readonly EmailSignatureOption[],
  defaultSignatureId?: string,
): string {
  if (defaultSignatureId && signatures.some((s) => s.id === defaultSignatureId)) {
    return defaultSignatureId;
  }
  return signatures[0]?.id ?? "";
}

export function resolveSignatureHtml({
  signatures,
  selectedSignatureId,
  fallbackSignature,
}: {
  signatures: readonly EmailSignatureOption[];
  selectedSignatureId: string;
  fallbackSignature?: string;
}): string {
  if (signatures.length === 0) {
    return fallbackSignature ?? "";
  }
  if (selectedSignatureId === NO_SIGNATURE_ID) {
    return "";
  }
  return signatures.find((s) => s.id === selectedSignatureId)?.html ?? "";
}
