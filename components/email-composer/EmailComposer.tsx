"use client";

import React, { useRef, useState, useCallback, useId, useEffect } from "react";
import { createPortal } from "react-dom";
import { twMerge } from "tailwind-merge";
import {
  Send,
  Paperclip,
  X,
  ChevronDown,
  ChevronUp,
  Minus,
  Maximize2,
  Minimize2,
  AlertCircle,
  Sparkles,
  UploadCloud,
  Users,
  PenLine,
  Check,
} from "lucide-react";
import RichTextEditor from "../RichTextEditor";
import { useAccessControl } from "../useAccessControl";
import { useBodyScrollLock } from "../../hooks/useBodyScrollLock";
import { safeSetHTML } from "../../utils/sanitize";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../primitives/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../primitives/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../primitives/popover";
import { emailPayloadSchema } from "../schemas/email-composer";
import type {
  EmailBroadcastList,
  EmailComposerProps,
  EmailRecipient,
} from "./types";
import {
  attachIcon,
  DEFAULT_TOOLBAR,
  fmtSize,
  mergeUniqueRecipients,
  NO_SIGNATURE_ID,
  resolveInitialFromId,
  resolveInitialSignatureId,
  resolveSignatureHtml,
} from "./helpers";
import { RecipientField } from "./RecipientField";

export default function EmailComposer({
  fromOptions = [],
  defaultFromId,
  onFromChange,
  defaultTo = [],
  defaultCc = [],
  defaultBcc = [],
  defaultSubject = "",
  defaultBody = "",
  signature,
  signatures = [],
  defaultSignatureId,
  broadcastLists = [],
  contactSuggestions = [],
  templates = [],
  bodyToolbar = DEFAULT_TOOLBAR,
  title = "Nova mensagem",
  mode = "window",
  minimized: controlledMinimized,
  onSend,
  onDiscard,
  onAttach,
  onRemoveAttachment,
  onUploadImage,
  attachments = [],
  sending = false,
  className,
  componentId,
  hideIfDenied = false,
}: EmailComposerProps) {
  const { canAccess } = useAccessControl();
  const hasPermission = !componentId || canAccess(componentId);

  const [fromId, setFromId] = useState<string>(() =>
    resolveInitialFromId(fromOptions, defaultFromId),
  );
  const [selectedSignatureId, setSelectedSignatureId] = useState<string>(() =>
    resolveInitialSignatureId(signatures, defaultSignatureId),
  );
  const [to, setTo] = useState<EmailRecipient[]>(defaultTo);
  const [cc, setCc] = useState<EmailRecipient[]>(defaultCc);
  const [bcc, setBcc] = useState<EmailRecipient[]>(defaultBcc);
  const [subject, setSubject] = useState(defaultSubject);
  const [body, setBody] = useState(defaultBody);
  const [showCc, setShowCc] = useState(defaultCc.length > 0);
  const [showBcc, setShowBcc] = useState(defaultBcc.length > 0);
  const [minimized, setMinimized] = useState(controlledMinimized ?? false);
  const [maximized, setMaximized] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [signatureOpen, setSignatureOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const signatureRef = useRef<HTMLDivElement>(null);
  const subjectInputId = useId();

  const activeFromId =
    fromOptions.length > 0
      ? (fromOptions.some((o) => o.id === fromId) ? fromId : fromOptions[0].id)
      : undefined;

  const hasSignatureOptions = signatures.length > 0;
  const activeSignature = hasSignatureOptions
    ? signatures.find((s) => s.id === selectedSignatureId)
    : undefined;
  const resolvedSignatureHtml = resolveSignatureHtml({
    signatures,
    selectedSignatureId,
    fallbackSignature: signature,
  });

  useBodyScrollLock(maximized);

  useEffect(() => {
    if (!signatureRef.current) return;
    safeSetHTML(signatureRef.current, resolvedSignatureHtml);
  }, [resolvedSignatureHtml, minimized, maximized]);

  const handleAddBroadcastList = useCallback((list: EmailBroadcastList) => {
    setTo((prev) => mergeUniqueRecipients(prev, list.recipients));
    setValidationError(null);
    setBroadcastOpen(false);
  }, []);

  useEffect(() => {
    if (!maximized && !templatesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (templatesOpen) {
        e.preventDefault();
        e.stopPropagation();
        setTemplatesOpen(false);
        return;
      }
      if (maximized) {
        e.preventDefault();
        e.stopPropagation();
        setMaximized(false);
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [maximized, templatesOpen]);

  if (!hasPermission && hideIfDenied) return null;

  const handleSend = async () => {
    if (!onSend || sending) return;
    setValidationError(null);
    const validation = emailPayloadSchema.safeParse({
      to,
      cc,
      bcc,
      subject,
      body,
      attachments,
    });
    if (!validation.success) {
      const issue = validation.error.issues[0];
      setValidationError(issue ? issue.message : "Verifique os destinatários e o assunto do e-mail.");
      return;
    }
    await onSend({
      ...validation.data,
      ...(activeFromId ? { fromId: activeFromId } : {}),
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    await onAttach?.(files);
    e.target.value = "";
  };

  const isWindow = mode === "window";

  const windowCls = twMerge(
    "relative flex flex-col bg-surface text-foreground border border-border shadow-[var(--shadow-overlay)] transition-[color,background-color,border-color,box-shadow,opacity] duration-150",
    maximized
      ? "fixed inset-3 sm:inset-6 z-[9500] !w-auto !max-w-none rounded-[var(--radius-overlay)] overscroll-contain"
      : isWindow
        ? "w-[560px] max-w-full"
        : "w-full",
    !maximized && (isWindow && !minimized ? "rounded-[var(--radius-overlay)]" : "rounded-t-[var(--radius-overlay)]"),
    isDragOver && "ring-2 ring-primary",
    !hasPermission && "opacity-60 pointer-events-none",
    className,
  );

  const composerElement = (
    <TooltipProvider delayDuration={250}>
      <div
        data-component-id={componentId}
        data-floating-open={maximized ? "true" : undefined}
        role={maximized ? "dialog" : undefined}
        aria-modal={maximized ? true : undefined}
        aria-label={maximized ? title : undefined}
        className={windowCls}
        onDragOver={(e) => {
          if (!onAttach) return;
          e.preventDefault();
          if (!isDragOver) setIsDragOver(true);
        }}
        onDragLeave={(e) => {
          if (!onAttach) return;
          if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
          setIsDragOver(false);
        }}
        onDrop={(e) => {
          if (!onAttach) return;
          e.preventDefault();
          setIsDragOver(false);
          const files = Array.from(e.dataTransfer.files ?? []);
          if (files.length > 0) void onAttach(files);
        }}
      >
        {/* Drag-and-drop overlay */}
        {!minimized && isDragOver && onAttach && (
          <div
            aria-live="polite"
            className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center gap-2 rounded-[inherit] border-2 border-dashed border-primary bg-surface/90 backdrop-blur-xs"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-soft text-brand">
              <UploadCloud size={22} />
            </div>
            <p className="text-sm font-semibold text-foreground">
              Solte os arquivos para anexar
            </p>
            <p className="text-xs text-muted-foreground">
              Os arquivos serão adicionados à mensagem
            </p>
          </div>
        )}
        {/* Title bar */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <span className="truncate text-sm font-semibold text-foreground">{title}</span>
          <div className="flex items-center gap-1">
            {!maximized && (
              <button
                data-component-id={componentId ? `${componentId}.minimize` : undefined}
                type="button"
                onClick={() => setMinimized((s) => !s)}
                aria-label={minimized ? "Expandir janela" : "Minimizar janela"}
                className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors cursor-pointer"
              >
                {minimized ? <ChevronUp size={13} /> : <Minus size={13} />}
              </button>
            )}
            {isWindow && (
              <button
                data-component-id={componentId ? `${componentId}.maximize` : undefined}
                type="button"
                onClick={() => {
                  setMinimized(false);
                  setMaximized((m) => !m);
                }}
                aria-label={maximized ? "Restaurar janela" : "Maximizar janela"}
                className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors cursor-pointer"
              >
                {maximized ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
              </button>
            )}
            {onDiscard && (
              <button
                data-component-id={componentId ? `${componentId}.discard` : undefined}
                type="button"
                aria-label="Descartar mensagem"
                onClick={onDiscard}
                className="flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors cursor-pointer"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Body (hidden when minimized) */}
        {!minimized && (
          <>
            {validationError && (
              <div
                role="alert"
                className="flex items-center justify-between gap-2 border-b border-danger/30 bg-danger/10 px-4 py-2 text-xs font-medium text-danger"
              >
                <span className="flex items-center gap-1.5">
                  <AlertCircle size={13} className="shrink-0" />
                  {validationError}
                </span>
                <button
                  type="button"
                  aria-label="Fechar aviso"
                  onClick={() => setValidationError(null)}
                  className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-danger/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                >
                  <X size={12} />
                </button>
              </div>
            )}

            {/* Recipient fields */}
            <div className="shrink-0">
              {fromOptions.length > 0 && (
                <div className="flex min-h-8 items-center gap-2 border-b border-border px-4 py-1.5">
                  <span className="w-8 shrink-0 text-xs font-semibold text-muted-foreground">
                    De
                  </span>
                  <div className="min-w-0 flex-1">
                    <Select
                      value={activeFromId}
                      onValueChange={(value) => {
                        setFromId(value);
                        onFromChange?.(value);
                      }}
                    >
                      <SelectTrigger
                        aria-label="Selecionar remetente"
                        componentId={componentId ? `${componentId}.from` : undefined}
                        className="h-8 border-transparent bg-surface-muted/60 px-2.5 text-xs shadow-none hover:bg-surface-hover focus-visible:border-primary"
                      >
                        <SelectValue placeholder="Selecione um remetente" />
                      </SelectTrigger>
                      <SelectContent className="z-[9600]">
                        {fromOptions.map((opt) => (
                          <SelectItem key={opt.id} value={opt.id} className="text-xs">
                            <span className="font-medium text-foreground">{opt.label}</span>
                            <span className="ml-1.5 text-muted-foreground">&lt;{opt.email}&gt;</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              <RecipientField
                label="Para"
                recipients={to}
                onChange={(next) => {
                  setTo(next);
                  if (validationError) setValidationError(null);
                }}
                suggestions={contactSuggestions}
                endAdornment={
                  broadcastLists.length > 0 ? (
                    <Popover open={broadcastOpen} onOpenChange={setBroadcastOpen}>
                      <PopoverTrigger asChild>
                        <button
                          data-component-id={
                            componentId ? `${componentId}.broadcast-lists` : undefined
                          }
                          type="button"
                          aria-label="Adicionar lista de distribuição"
                          className="mt-0.5 inline-flex h-6 shrink-0 items-center gap-1 rounded-[var(--radius-control)] border border-border bg-surface-muted/60 px-2 text-[11px] font-medium text-muted-foreground hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors cursor-pointer"
                        >
                          <Users size={12} />
                          <span>Listas</span>
                        </button>
                      </PopoverTrigger>
                      <PopoverContent align="end" className="z-[9600] w-64 p-1.5">
                        <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Listas de distribuição
                        </p>
                        <div className="mt-0.5 space-y-0.5">
                          {broadcastLists.map((list) => (
                            <button
                              key={list.id}
                              type="button"
                              onClick={() => handleAddBroadcastList(list)}
                              className="flex w-full items-center justify-between gap-2 rounded-[var(--radius-control)] px-2.5 py-1.5 text-left text-xs hover:bg-surface-hover focus-visible:outline-none focus-visible:bg-surface-hover transition-colors cursor-pointer"
                            >
                              <span className="truncate font-medium text-foreground">
                                {list.label}
                              </span>
                              <span className="shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold tabular-nums text-brand">
                                {list.count ?? list.recipients.length}
                              </span>
                            </button>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                  ) : undefined
                }
                componentId={componentId ? `${componentId}.to` : undefined}
              />
              {showCc && (
                <RecipientField
                  label="CC"
                  recipients={cc}
                  onChange={setCc}
                  suggestions={contactSuggestions}
                  componentId={componentId ? `${componentId}.cc` : undefined}
                />
              )}
              {showBcc && (
                <RecipientField
                  label="BCC"
                  recipients={bcc}
                  onChange={setBcc}
                  suggestions={contactSuggestions}
                  componentId={componentId ? `${componentId}.bcc` : undefined}
                />
              )}

              {(!showCc || !showBcc) && (
                <div className="flex items-center gap-3 border-b border-border px-4 py-1.5">
                  {!showCc && (
                    <button
                      data-component-id={componentId ? `${componentId}.show-cc` : undefined}
                      type="button"
                      onClick={() => setShowCc(true)}
                      className="min-h-6 px-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded transition-colors cursor-pointer"
                    >
                      + CC
                    </button>
                  )}
                  {!showBcc && (
                    <button
                      data-component-id={componentId ? `${componentId}.show-bcc` : undefined}
                      type="button"
                      onClick={() => setShowBcc(true)}
                      className="min-h-6 px-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded transition-colors cursor-pointer"
                    >
                      + BCC
                    </button>
                  )}
                </div>
              )}

              {/* Subject */}
              <div className="flex items-center gap-2 border-b border-border px-4 py-2">
                <label
                  htmlFor={subjectInputId}
                  className="w-14 shrink-0 text-xs font-semibold text-muted-foreground"
                >
                  Assunto
                </label>
                <input
                  id={subjectInputId}
                  data-component-id={componentId ? `${componentId}.subject` : undefined}
                  type="text"
                  value={subject}
                  onChange={(e) => {
                    setSubject(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Assunto do e-mail"
                  className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 outline-none"
                />
              </div>
            </div>

            {/* Body editor */}
            <div className="flex-1 min-h-0 flex flex-col">
              <RichTextEditor
                value={body}
                onChange={setBody}
                toolbar={bodyToolbar}
                onUploadImage={onUploadImage}
                variant="borderless"
                minHeight={maximized ? "20rem" : "12rem"}
                maxHeight={maximized ? "none" : "28rem"}
                placeholder="Escreva sua mensagem ou digite '/' para comandos..."
                editorClassName="text-sm"
                componentId={componentId ? `${componentId}.body` : undefined}
              />
            </div>

            {/* Sanitized Signature */}
            {resolvedSignatureHtml && (
              <div className="border-t border-dashed border-border px-4 py-3">
                <div
                  ref={signatureRef}
                  className="text-xs text-muted-foreground [&_a]:text-primary [&_a]:underline"
                />
              </div>
            )}

            {/* Attachments */}
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 border-t border-border px-4 py-2.5">
                {attachments.map((att) => {
                  const AttIcon = attachIcon(att.type, att.name);
                  return (
                    <div
                      key={att.id}
                      className="flex items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-surface-muted/60 pl-2.5 pr-1 py-1"
                    >
                      <AttIcon size={13} className="shrink-0 text-brand" />
                      <span className="max-w-[140px] truncate text-xs text-foreground">
                        {att.name}
                      </span>
                      <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
                        {fmtSize(att.size)}
                      </span>
                      {onRemoveAttachment && (
                        <button
                          data-component-id={
                            componentId ? `${componentId}.attachment.remove` : undefined
                          }
                          type="button"
                          aria-label={`Remover ${att.name}`}
                          onClick={() => onRemoveAttachment(att.id)}
                          className="ml-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors cursor-pointer"
                        >
                          <X size={11} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Footer actions */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-t border-border px-4 py-2.5">
              <div className="flex items-center gap-1">
                <input
                  data-component-id={componentId ? `${componentId}.attachment.file` : undefined}
                  ref={fileRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFileChange}
                />
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      data-component-id={componentId ? `${componentId}.attachment.add` : undefined}
                      type="button"
                      aria-label="Anexar arquivo"
                      onClick={() => fileRef.current?.click()}
                      className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors cursor-pointer"
                    >
                      <Paperclip size={15} />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>Anexar arquivo (ou arraste para a janela)</TooltipContent>
                </Tooltip>

                {templates.length > 0 && (
                  <div className="relative">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          aria-label="Inserir modelo de e-mail"
                          aria-expanded={templatesOpen}
                          onClick={() => setTemplatesOpen((p) => !p)}
                          className="inline-flex h-8 items-center gap-1 rounded-[var(--radius-control)] px-2 text-xs font-medium text-muted-foreground hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors cursor-pointer"
                        >
                          <Sparkles size={13} />
                          <span className="hidden sm:inline">Modelos</span>
                        </button>
                      </TooltipTrigger>
                      <TooltipContent>Inserir modelo de e-mail</TooltipContent>
                    </Tooltip>
                    {templatesOpen && (
                      <div
                        data-floating-open="true"
                        className="absolute bottom-full left-0 mb-1.5 z-[9200] w-60 rounded-[var(--radius-card)] border border-border bg-surface p-1 shadow-[var(--shadow-floating)]"
                      >
                        {templates.map((tpl) => (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => {
                              if (tpl.subject) setSubject(tpl.subject);
                              setBody(tpl.body);
                              setTemplatesOpen(false);
                            }}
                            className="flex w-full flex-col rounded-lg px-2.5 py-1.5 text-left hover:bg-surface-hover focus-visible:outline-none focus-visible:bg-surface-hover cursor-pointer"
                          >
                            <span className="text-xs font-semibold text-foreground">{tpl.label}</span>
                            {tpl.subject && (
                              <span className="truncate text-[10px] text-muted-foreground">
                                {tpl.subject}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {hasSignatureOptions && (
                  <Popover open={signatureOpen} onOpenChange={setSignatureOpen}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <PopoverTrigger asChild>
                          <button
                            data-component-id={componentId ? `${componentId}.signatures` : undefined}
                            type="button"
                            aria-label="Selecionar assinatura"
                            className="inline-flex h-8 items-center gap-1 rounded-[var(--radius-control)] px-2 text-xs font-medium text-muted-foreground hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors cursor-pointer"
                          >
                            <PenLine size={13} />
                            <span className="hidden sm:inline max-w-[110px] truncate">
                              {activeSignature ? activeSignature.label : "Sem assinatura"}
                            </span>
                          </button>
                        </PopoverTrigger>
                      </TooltipTrigger>
                      <TooltipContent>Alterar assinatura</TooltipContent>
                    </Tooltip>
                    <PopoverContent side="top" align="start" className="z-[9600] w-60 p-1.5">
                      <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Assinatura
                      </p>
                      <div className="mt-0.5 space-y-0.5">
                        {signatures.map((sig) => {
                          const isSelected = selectedSignatureId === sig.id;
                          return (
                            <button
                              key={sig.id}
                              type="button"
                              onClick={() => {
                                setSelectedSignatureId(sig.id);
                                setSignatureOpen(false);
                              }}
                              className={twMerge(
                                "flex w-full items-center justify-between gap-2 rounded-[var(--radius-control)] px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer",
                                isSelected
                                  ? "bg-brand-soft text-brand font-semibold"
                                  : "text-foreground hover:bg-surface-hover",
                              )}
                            >
                              <span className="truncate">{sig.label}</span>
                              {isSelected && <Check size={13} className="shrink-0" />}
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSignatureId(NO_SIGNATURE_ID);
                            setSignatureOpen(false);
                          }}
                          className={twMerge(
                            "flex w-full items-center justify-between gap-2 rounded-[var(--radius-control)] px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer",
                            selectedSignatureId === NO_SIGNATURE_ID
                              ? "bg-brand-soft text-brand font-semibold"
                              : "text-muted-foreground hover:bg-surface-hover hover:text-foreground",
                          )}
                        >
                          <span>Sem assinatura</span>
                          {selectedSignatureId === NO_SIGNATURE_ID && (
                            <Check size={13} className="shrink-0" />
                          )}
                        </button>
                      </div>
                    </PopoverContent>
                  </Popover>
                )}

                <button
                  data-component-id={componentId ? `${componentId}.more-options` : undefined}
                  type="button"
                  aria-label="Mostrar CC e BCC"
                  onClick={() => {
                    setShowCc(true);
                    setShowBcc(true);
                  }}
                  className="hidden sm:flex h-8 w-8 items-center justify-center rounded-[var(--radius-control)] text-muted-foreground hover:bg-surface-hover hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 transition-colors cursor-pointer"
                >
                  <ChevronDown size={15} />
                </button>
              </div>

              <button
                data-component-id={componentId ? `${componentId}.send` : undefined}
                type="button"
                onClick={handleSend}
                disabled={sending || to.length === 0}
                className={twMerge(
                  "inline-flex items-center gap-2 rounded-[var(--radius-control)] px-4 py-2 text-sm font-semibold transition-[color,background-color,border-color,box-shadow,opacity] cursor-pointer",
                  "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  sending && "cursor-wait",
                )}
              >
                <Send size={14} className={sending ? "animate-pulse" : ""} />
                {sending ? "Enviando..." : "Enviar"}
              </button>
            </div>
          </>
        )}
      </div>
    </TooltipProvider>
  );

  if (maximized && typeof document !== "undefined") {
    return createPortal(
      <>
        <div
          className="fixed inset-0 z-[9490] bg-black/50 backdrop-blur-xs"
          onClick={() => setMaximized(false)}
        />
        {composerElement}
      </>,
      document.body,
    );
  }

  return composerElement;
}
