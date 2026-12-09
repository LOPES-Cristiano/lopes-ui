import type { ToolbarGroup } from "../RichTextEditor";
import type {
  EmailAttachment,
  EmailPayload as BaseEmailPayload,
  EmailRecipient,
} from "../schemas/email-composer";

export type EmailPayload = BaseEmailPayload & {
  fromId?: string;
};

export type { EmailAttachment, EmailRecipient };

export type EmailSenderOption = {
  id: string;
  label: string;
  email: string;
};

export type EmailSignatureOption = {
  id: string;
  label: string;
  html: string;
};

export type EmailBroadcastList = {
  id: string;
  label: string;
  count?: number;
  recipients: EmailRecipient[];
};

export type EmailTemplate = {
  id: string;
  label: string;
  subject?: string;
  body: string;
};

export type EmailComposerProps = {
  /** Available sender accounts for the "De:" selector */
  fromOptions?: EmailSenderOption[];
  /** Initially selected sender account id */
  defaultFromId?: string;
  /** Called when the active sender account changes */
  onFromChange?: (id: string) => void;
  /** Initial TO recipients */
  defaultTo?: EmailRecipient[];
  /** Initial CC */
  defaultCc?: EmailRecipient[];
  /** Initial BCC */
  defaultBcc?: EmailRecipient[];
  /** Initial subject */
  defaultSubject?: string;
  /** Initial HTML body */
  defaultBody?: string;
  /** HTML email signature — shown below body, styled and sanitized separately */
  signature?: string;
  /** Selectable HTML signatures (overrides single `signature` when provided) */
  signatures?: EmailSignatureOption[];
  /** Initially selected signature id */
  defaultSignatureId?: string;
  /** Distribution / broadcast lists for 1-click recipient insertion */
  broadcastLists?: EmailBroadcastList[];
  /** Autocomplete suggestions for recipient fields */
  contactSuggestions?: EmailRecipient[];
  /** Canned email templates for quick fill */
  templates?: EmailTemplate[];
  /** Toolbar groups for the body editor */
  bodyToolbar?: ToolbarGroup[];
  /** Shown in the window title bar */
  title?: string;
  /** Controls the windowed state */
  mode?: "window" | "inline";
  /** Window is minimized */
  minimized?: boolean;
  onSend?: (payload: EmailPayload) => void | Promise<void>;
  onDiscard?: () => void;
  /** Called when files are attached */
  onAttach?: (files: File[]) => void | Promise<EmailAttachment[]>;
  /** Called when an attachment is removed */
  onRemoveAttachment?: (id: string) => void;
  /** Async image uploader passed down to RichTextEditor */
  onUploadImage?: (file: File) => Promise<string> | string;
  attachments?: EmailAttachment[];
  sending?: boolean;
  className?: string;
  componentId?: string;
  hideIfDenied?: boolean;
};
