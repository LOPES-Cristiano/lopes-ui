import type React from "react";
import type { Editor } from "@tiptap/react";
import type { LucideIcon } from "lucide-react";

export type ToolbarGroup =
  | "history"
  | "font"
  | "block"
  | "inline"
  | "format"
  | "align"
  | "list"
  | "link"
  | "table"
  | "media"
  | "callout"
  | "variables"
  | "tools";

export type RichTextVariant =
  | "default"
  | "borderless"
  | "filled"
  | "minimal"
  | "notion"
  | "document";

export type RichTextToolbarPreset =
  | "full"
  | "standard"
  | "compact"
  | "minimal"
  | "document";

export type RichTextCalloutType = "info" | "success" | "warning" | "danger";

export type RichTextAttachment = {
  id: string;
  fileName?: string;
  name?: string;
  fileSize?: number | string;
  size?: number | string;
  mimeType?: string;
  extensao?: string;
  url?: string;
  isPending?: boolean;
};

export type RichTextVariable = {
  /** Key used inside `{{key}}` merge tags (e.g. `cliente_nome`) */
  key: string;
  /** Friendly display label (e.g. `Nome do Cliente`) */
  label: string;
  /** Optional grouping category */
  category?: string;
  /** Optional example preview */
  example?: string;
};

export type RichTextSnippet = {
  id: string;
  title: string;
  category?: string;
  description?: string;
  html: string;
};

export type RichTextEditorRef = {
  editor: Editor | null;
  insertContent: (content: string) => void;
  insertVariable: (variable: RichTextVariable | string) => void;
  insertPageBreak: () => void;
  focus: () => void;
  clear: () => void;
  getHTML: () => string;
  getText: () => string;
};

export type RichTextEditorProps = {
  value?: string;
  defaultValue?: string;
  onChange?: (html: string) => void;
  placeholder?: string;
  minHeight?: string;
  maxHeight?: string;
  disabled?: boolean;
  readOnly?: boolean;
  error?: boolean;
  size?: "sm" | "md" | "lg";
  showCount?: boolean;
  maxLength?: number;
  toolbar?: ToolbarGroup[];
  toolbarPreset?: RichTextToolbarPreset;
  stickyToolbar?: boolean;
  /** Floating formatting menu above selected text. Default: true */
  bubbleMenu?: boolean;
  /** Enable `/` slash commands palette inside blocks. Default: true */
  slashCommands?: boolean;
  /** Enable `Ctrl+F` / toolbar search & replace bar. Default: true */
  searchable?: boolean;
  /** Allow switching between WYSIWYG visual mode and raw HTML source mode */
  allowSourceView?: boolean;
  /** Dynamic variables / merge tags (`{{chave}}`) available via toolbar & `{{` autocomplete */
  variables?: RichTextVariable[];
  /** Reusable clauses / templates quick-insert menu */
  snippets?: RichTextSnippet[];
  /** Optional async image uploader (avoids base64 bloat in production) */
  onUploadImage?: (file: File) => Promise<string> | string;
  /** Attached files displayed below the editor */
  attachments?: RichTextAttachment[];
  onAddAttachment?: (file: File) => Promise<void> | void;
  onRemoveAttachment?: (id: string) => Promise<void> | void;
  showAttachments?: boolean;
  /** Imperative insert registration callback for external sidebars */
  onRegisterInsertHandler?: (fn: (content: string) => void) => void;
  /** Optional document header title used in `"document"` variant and print view */
  documentTitle?: string;
  variant?: RichTextVariant;
  className?: string;
  editorClassName?: string;
  componentId?: string;
  hideIfDenied?: boolean;
  /** Optional custom compound layout (`RichTextEditor.Toolbar`, `RichTextEditor.Content`) */
  children?: React.ReactNode;
  ref?: React.Ref<RichTextEditorRef>;
};

export type RichTextControlProps = {
  icon?: LucideIcon;
  label: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  children?: React.ReactNode;
  className?: string;
};

export type RichTextContextValue = {
  editor: Editor | null;
  disabled: boolean;
  readOnly: boolean;
};

export type SlashItem = {
  id: string;
  title: string;
  description: string;
  category: string;
  keywords: string[];
  icon: LucideIcon;
  action: (editor: Editor) => void;
};

export type PaletteState = {
  mode: "slash" | "variable";
  query: string;
  range: { from: number; to: number };
  coords: { top: number; left: number };
  selectedIndex: number;
};
