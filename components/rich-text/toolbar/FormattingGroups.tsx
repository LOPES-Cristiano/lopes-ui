"use client";

import React from "react";
import type { Editor } from "@tiptap/react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  FileCode2,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo,
  RemoveFormatting,
  ScissorsLineDashed,
  SquareCheck,
  Strikethrough,
  Subscript as SubscriptIcon,
  Superscript as SuperscriptIcon,
  Underline as UnderlineIcon,
  Undo,
} from "lucide-react";
import { RichTextControl } from "../Controls";

export function HistoryGroup({ editor, sourceMode }: { editor: Editor; sourceMode: boolean }) {
  return (
    <>
      <RichTextControl
        icon={Undo}
        label="Desfazer (Ctrl+Z)"
        onClick={() => editor.chain().focus().undo().run()}
        disabled={sourceMode || !editor.can().undo()}
      />
      <RichTextControl
        icon={Redo}
        label="Refazer (Ctrl+Y)"
        onClick={() => editor.chain().focus().redo().run()}
        disabled={sourceMode || !editor.can().redo()}
      />
    </>
  );
}

export function BlockGroup({ editor }: { editor: Editor }) {
  return (
    <>
      <RichTextControl
        icon={Pilcrow}
        label="Parágrafo"
        onClick={() => editor.chain().focus().setParagraph().run()}
        active={editor.isActive("paragraph")}
      />
      <RichTextControl
        icon={Heading1}
        label="Título 1"
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        active={editor.isActive("heading", { level: 1 })}
      />
      <RichTextControl
        icon={Heading2}
        label="Título 2"
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        active={editor.isActive("heading", { level: 2 })}
      />
      <RichTextControl
        icon={Heading3}
        label="Título 3"
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        active={editor.isActive("heading", { level: 3 })}
      />
      <RichTextControl
        icon={FileCode2}
        label="Bloco de Código"
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        active={editor.isActive("codeBlock")}
      />
    </>
  );
}

export function InlineGroup({ editor }: { editor: Editor }) {
  return (
    <>
      <RichTextControl
        icon={Bold}
        label="Negrito (Ctrl+B)"
        onClick={() => editor.chain().focus().toggleBold().run()}
        active={editor.isActive("bold")}
      />
      <RichTextControl
        icon={Italic}
        label="Itálico (Ctrl+I)"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        active={editor.isActive("italic")}
      />
      <RichTextControl
        icon={UnderlineIcon}
        label="Sublinhado (Ctrl+U)"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        active={editor.isActive("underline")}
      />
      <RichTextControl
        icon={Strikethrough}
        label="Tachado"
        onClick={() => editor.chain().focus().toggleStrike().run()}
        active={editor.isActive("strike")}
      />
      <RichTextControl
        icon={SubscriptIcon}
        label="Subscrito"
        onClick={() => editor.chain().focus().toggleSubscript().run()}
        active={editor.isActive("subscript")}
      />
      <RichTextControl
        icon={SuperscriptIcon}
        label="Sobrescrito"
        onClick={() => editor.chain().focus().toggleSuperscript().run()}
        active={editor.isActive("superscript")}
      />
      <RichTextControl
        icon={Code}
        label="Código inline"
        onClick={() => editor.chain().focus().toggleCode().run()}
        active={editor.isActive("code")}
      />
      <RichTextControl
        icon={RemoveFormatting}
        label="Limpar formatação"
        onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
      />
    </>
  );
}

export function AlignGroup({ editor }: { editor: Editor }) {
  return (
    <>
      <RichTextControl
        icon={AlignLeft}
        label="Alinhar à esquerda"
        onClick={() => editor.chain().focus().setTextAlign("left").run()}
        active={editor.isActive({ textAlign: "left" })}
      />
      <RichTextControl
        icon={AlignCenter}
        label="Centralizar"
        onClick={() => editor.chain().focus().setTextAlign("center").run()}
        active={editor.isActive({ textAlign: "center" })}
      />
      <RichTextControl
        icon={AlignRight}
        label="Alinhar à direita"
        onClick={() => editor.chain().focus().setTextAlign("right").run()}
        active={editor.isActive({ textAlign: "right" })}
      />
      <RichTextControl
        icon={AlignJustify}
        label="Justificar"
        onClick={() => editor.chain().focus().setTextAlign("justify").run()}
        active={editor.isActive({ textAlign: "justify" })}
      />
    </>
  );
}

export function ListGroup({
  editor,
  isDocumentVariant,
}: {
  editor: Editor;
  isDocumentVariant: boolean;
}) {
  return (
    <>
      <RichTextControl
        icon={List}
        label="Lista com marcadores"
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        active={editor.isActive("bulletList")}
      />
      <RichTextControl
        icon={ListOrdered}
        label="Lista numerada"
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        active={editor.isActive("orderedList")}
      />
      <RichTextControl
        icon={SquareCheck}
        label="Checklist de tarefas"
        onClick={() => editor.chain().focus().toggleTaskList().run()}
        active={editor.isActive("taskList")}
      />
      <RichTextControl
        icon={Quote}
        label="Citação"
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        active={editor.isActive("blockquote")}
      />
      <RichTextControl
        icon={Minus}
        label="Separador horizontal"
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
      />
      {isDocumentVariant && (
        <RichTextControl
          icon={ScissorsLineDashed}
          label="Inserir quebra de página"
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertContent([{ type: "pageBreak" }, { type: "paragraph" }])
              .run()
          }
        />
      )}
    </>
  );
}
