"use client";

import React from "react";
import type { Editor } from "@tiptap/react";
import { ToolbarSeparator } from "./Controls";
import type { RichTextSnippet, RichTextVariable, ToolbarGroup } from "./types";
import { ColorHighlightControls } from "./toolbar/ColorHighlightControls";
import { FontControls } from "./toolbar/FontControls";
import {
  AlignGroup,
  BlockGroup,
  HistoryGroup,
  InlineGroup,
  ListGroup,
} from "./toolbar/FormattingGroups";
import { ImagePopoverControl } from "./toolbar/ImagePopoverControl";
import { CalloutMenu, DynamicInsertMenus } from "./toolbar/InsertMenus";
import { LinkControl } from "./toolbar/LinkControl";
import { TableControls } from "./toolbar/TableControls";
import { UtilityToolsGroup } from "./toolbar/UtilityToolsGroup";

export function Toolbar({
  editor,
  groups,
  variables,
  snippets,
  onUploadImage,
  uploadingImage,
  onUploadFileTrigger,
  allowSourceView,
  sourceMode,
  onToggleSourceMode,
  searchable,
  searchOpen,
  onToggleSearch,
  isDocumentVariant,
  onPrint,
}: {
  editor: Editor;
  groups: ToolbarGroup[];
  variables?: RichTextVariable[];
  snippets?: RichTextSnippet[];
  onUploadImage?: (file: File) => Promise<string> | string;
  uploadingImage?: boolean;
  onUploadFileTrigger: (file: File) => Promise<void>;
  allowSourceView?: boolean;
  sourceMode: boolean;
  onToggleSourceMode: () => void;
  searchable: boolean;
  searchOpen: boolean;
  onToggleSearch: () => void;
  isDocumentVariant: boolean;
  onPrint: () => void;
}) {
  const has = (g: ToolbarGroup) => groups.includes(g);
  const after = (...rest: ToolbarGroup[]) => rest.some(has);

  const hasVariables = Boolean(variables && variables.length > 0);
  const hasSnippets = Boolean(snippets && snippets.length > 0);
  const showTools = has("tools") || Boolean(allowSourceView) || isDocumentVariant;

  return (
    <div className="relative flex flex-wrap items-center gap-0.5 p-1.5 select-none">
      {has("history") && (
        <>
          <HistoryGroup editor={editor} sourceMode={sourceMode} />
          {after(
            "font",
            "block",
            "inline",
            "format",
            "align",
            "list",
            "callout",
            "link",
            "table",
            "media"
          ) && <ToolbarSeparator />}
        </>
      )}

      {has("font") && !sourceMode && (
        <>
          <FontControls editor={editor} />
          {after(
            "block",
            "inline",
            "format",
            "align",
            "list",
            "callout",
            "link",
            "table",
            "media"
          ) && <ToolbarSeparator />}
        </>
      )}

      {has("block") && !sourceMode && (
        <>
          <BlockGroup editor={editor} />
          {after("inline", "format", "align", "list", "callout", "link", "table", "media") && (
            <ToolbarSeparator />
          )}
        </>
      )}

      {has("inline") && !sourceMode && (
        <>
          <InlineGroup editor={editor} />
          {after("format", "align", "list", "callout", "link", "table", "media") && (
            <ToolbarSeparator />
          )}
        </>
      )}

      {has("format") && !sourceMode && (
        <>
          <ColorHighlightControls editor={editor} />
          {after("align", "list", "callout", "link", "table", "media") && <ToolbarSeparator />}
        </>
      )}

      {has("align") && !sourceMode && (
        <>
          <AlignGroup editor={editor} />
          {after("list", "callout", "link", "table", "media") && <ToolbarSeparator />}
        </>
      )}

      {has("list") && !sourceMode && (
        <>
          <ListGroup editor={editor} isDocumentVariant={isDocumentVariant} />
          {after("callout", "link", "table", "media") && <ToolbarSeparator />}
        </>
      )}

      {has("callout") && !sourceMode && (
        <>
          <CalloutMenu editor={editor} />
          {after("link", "table", "media") && <ToolbarSeparator />}
        </>
      )}

      {has("link") && !sourceMode && (
        <>
          <LinkControl editor={editor} />
          {after("table", "media") && <ToolbarSeparator />}
        </>
      )}

      {has("table") && !sourceMode && (
        <>
          <TableControls editor={editor} />
          {has("media") && <ToolbarSeparator />}
        </>
      )}

      {has("media") && !sourceMode && (
        <ImagePopoverControl
          editor={editor}
          onUploadImage={onUploadImage}
          uploadingImage={uploadingImage}
          onUploadFileTrigger={onUploadFileTrigger}
        />
      )}

      {(hasVariables || hasSnippets) && !sourceMode && (
        <>
          <ToolbarSeparator />
          <DynamicInsertMenus editor={editor} variables={variables} snippets={snippets} />
        </>
      )}

      {(searchable || showTools) && (
        <>
          <ToolbarSeparator />
          <UtilityToolsGroup
            editor={editor}
            searchable={searchable}
            searchOpen={searchOpen}
            onToggleSearch={onToggleSearch}
            showTools={showTools}
            allowSourceView={allowSourceView}
            sourceMode={sourceMode}
            onToggleSourceMode={onToggleSourceMode}
            isDocumentVariant={isDocumentVariant}
            onPrint={onPrint}
          />
        </>
      )}
    </div>
  );
}
