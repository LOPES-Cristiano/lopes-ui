"use client";

import React from "react";
import { Plus } from "lucide-react";
import Button from "@/components/Button";
import NumberField from "@/components/form/NumberField";
import SelectField from "@/components/form/SelectField";
import Switch from "@/components/form/Switch";
import TextareaField from "@/components/form/TextareaField";
import TextField from "@/components/form/TextField";
import { ICON_SELECT_OPTIONS } from "../catalog-and-defaults";
import { asBool, asNum, asStr, type ElementPropsEditorProps } from "./helpers";

export default function LayoutNavPropsEditors({
  el,
  p,
  updateSingleProp,
  renderArrayRowControls,
}: ElementPropsEditorProps) {
  return (
    <>
      {el.type === "container_panel" && (
        <div className="space-y-3 border-t border-border pt-3">
          <Switch
            size="sm"
            label="Exibir Cabeçalho da Seção"
            checked={asBool(p.showHeader, true)}
            onChange={(v) => updateSingleProp("showHeader", v)}
          />
          {asBool(p.showHeader, true) && (
            <>
              <TextField
                size="sm"
                label="Título da Seção"
                value={asStr(p.title)}
                onChange={(e) => updateSingleProp("title", e.target.value)}
              />
              <TextField
                size="sm"
                label="Subtítulo"
                value={asStr(p.subtitle)}
                onChange={(e) => updateSingleProp("subtitle", e.target.value)}
              />
            </>
          )}
          <SelectField
            size="sm"
            label="Tom da Superfície"
            value={asStr(p.tone, "surface")}
            options={[
              { value: "surface", label: "Branco / Surface Card" },
              { value: "muted", label: "Cinza Suave (Muted)" },
              { value: "brand", label: "Destaque Indigo" },
              { value: "transparent", label: "Transparente (Wireframe)" },
            ]}
            onChange={(v) => updateSingleProp("tone", v)}
          />
          <Switch
            size="sm"
            label="Borda Tracejada"
            checked={asBool(p.dashed, false)}
            onChange={(v) => updateSingleProp("dashed", v)}
          />
        </div>
      )}

      {el.type === "card" && (
        <div className="space-y-3 border-t border-border pt-3">
          <TextField
            size="sm"
            label="Título do Card"
            value={asStr(p.title)}
            onChange={(e) => updateSingleProp("title", e.target.value)}
          />
          <TextField
            size="sm"
            label="Subtítulo"
            value={asStr(p.description)}
            onChange={(e) => updateSingleProp("description", e.target.value)}
          />
          <TextareaField
            size="sm"
            label="Conteúdo do Corpo"
            rows={3}
            value={asStr(p.body)}
            onChange={(e) => updateSingleProp("body", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Variante"
              value={asStr(p.variant, "default")}
              options={[
                { value: "default", label: "Default" },
                { value: "outlined", label: "Outlined" },
                { value: "elevated", label: "Elevated" },
                { value: "filled", label: "Filled" },
              ]}
              onChange={(v) => updateSingleProp("variant", v)}
            />
            <SelectField
              size="sm"
              label="Cor Temática"
              value={asStr(p.color, "primary")}
              options={[
                { value: "default", label: "Neutro" },
                { value: "primary", label: "Indigo" },
                { value: "success", label: "Emerald" },
                { value: "warning", label: "Amber" },
                { value: "danger", label: "Danger" },
                { value: "info", label: "Sky" },
                { value: "teal", label: "Teal" },
              ]}
              onChange={(v) => updateSingleProp("color", v)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Ícone"
              searchable
              value={asStr(p.iconName, "Sofa")}
              options={ICON_SELECT_OPTIONS}
              onChange={(v) => updateSingleProp("iconName", v)}
            />
            <TextField
              size="sm"
              label="Badge Topo"
              value={asStr(p.badgeText)}
              onChange={(e) => updateSingleProp("badgeText", e.target.value)}
            />
          </div>
          <Switch
            size="sm"
            label="Barra Superior de Destaque (Accent)"
            checked={asBool(p.accent, true)}
            onChange={(v) => updateSingleProp("accent", v)}
          />
          <Switch
            size="sm"
            label="Exibir Rodapé com Ações"
            checked={asBool(p.showFooter, true)}
            onChange={(v) => updateSingleProp("showFooter", v)}
          />
          {asBool(p.showFooter, true) && (
            <div className="grid grid-cols-2 gap-2">
              <TextField
                size="sm"
                label="CTA Primário"
                value={asStr(p.footerPrimary)}
                onChange={(e) => updateSingleProp("footerPrimary", e.target.value)}
              />
              <TextField
                size="sm"
                label="CTA Secundário"
                value={asStr(p.footerSecondary)}
                onChange={(e) => updateSingleProp("footerSecondary", e.target.value)}
              />
            </div>
          )}
        </div>
      )}

      {el.type === "typography" && (
        <div className="space-y-3 border-t border-border pt-3">
          <TextField
            size="sm"
            label="Texto Principal"
            value={asStr(p.text)}
            onChange={(e) => updateSingleProp("text", e.target.value)}
          />
          <TextField
            size="sm"
            label="Subtexto Opcional"
            value={asStr(p.subtext)}
            onChange={(e) => updateSingleProp("subtext", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Hierarquia"
              value={asStr(p.level, "h2")}
              options={[
                { value: "h1", label: "H1 (24px)" },
                { value: "h2", label: "H2 (18px)" },
                { value: "h3", label: "H3 (16px)" },
                { value: "body", label: "Parágrafo (14px)" },
                { value: "eyebrow", label: "Eyebrow / Rótulo" },
              ]}
              onChange={(v) => updateSingleProp("level", v)}
            />
            <SelectField
              size="sm"
              label="Peso"
              value={asStr(p.weight, "bold")}
              options={[
                { value: "normal", label: "Normal" },
                { value: "medium", label: "Medium" },
                { value: "semibold", label: "Semibold" },
                { value: "bold", label: "Bold" },
                { value: "extrabold", label: "Extrabold" },
              ]}
              onChange={(v) => updateSingleProp("weight", v)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Alinhamento"
              value={asStr(p.align, "left")}
              options={[
                { value: "left", label: "Esquerda" },
                { value: "center", label: "Centro" },
                { value: "right", label: "Direita" },
              ]}
              onChange={(v) => updateSingleProp("align", v)}
            />
            <SelectField
              size="sm"
              label="Cor"
              value={asStr(p.tone, "default")}
              options={[
                { value: "default", label: "Padrão" },
                { value: "muted", label: "Secundário" },
                { value: "primary", label: "Indigo" },
                { value: "emerald", label: "Emerald" },
              ]}
              onChange={(v) => updateSingleProp("tone", v)}
            />
          </div>
        </div>
      )}

      {el.type === "separator" && (
        <div className="space-y-3 border-t border-border pt-3">
          <SelectField
            size="sm"
            label="Orientação"
            value={asStr(p.orientation, "horizontal")}
            options={[
              { value: "horizontal", label: "Horizontal" },
              { value: "vertical", label: "Vertical" },
            ]}
            onChange={(v) => updateSingleProp("orientation", v)}
          />
          <TextField
            size="sm"
            label="Rótulo do Divisor"
            value={asStr(p.label)}
            onChange={(e) => updateSingleProp("label", e.target.value)}
          />
          <SelectField
            size="sm"
            label="Posição do Rótulo"
            value={asStr(p.labelAlign, "center")}
            options={[
              { value: "start", label: "Início (Esquerda)" },
              { value: "center", label: "Centro" },
              { value: "end", label: "Fim (Direita)" },
            ]}
            onChange={(v) => updateSingleProp("labelAlign", v)}
          />
        </div>
      )}

      {el.type === "page_header" && (
        <div className="space-y-3 border-t border-border pt-3">
          <TextField
            size="sm"
            label="Título Principal"
            value={asStr(p.title)}
            onChange={(e) => updateSingleProp("title", e.target.value)}
          />
          <TextareaField
            size="sm"
            label="Descrição / Subtítulo"
            rows={2}
            value={asStr(p.description)}
            onChange={(e) => updateSingleProp("description", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Ícone"
              searchable
              value={asStr(p.iconName, "Store")}
              options={ICON_SELECT_OPTIONS}
              onChange={(v) => updateSingleProp("iconName", v)}
            />
            <TextField
              size="sm"
              label="Status Badge"
              value={asStr(p.badgeText)}
              onChange={(e) => updateSingleProp("badgeText", e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <TextField
              size="sm"
              label="Botão Primário"
              value={asStr(p.primaryAction)}
              onChange={(e) => updateSingleProp("primaryAction", e.target.value)}
            />
            <TextField
              size="sm"
              label="Botão Secundário"
              value={asStr(p.secondaryAction)}
              onChange={(e) => updateSingleProp("secondaryAction", e.target.value)}
            />
          </div>
        </div>
      )}

      {el.type === "breadcrumb" && (
        <div className="space-y-3 border-t border-border pt-3">
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Separador"
              value={asStr(p.separator, "chevron")}
              options={[
                { value: "chevron", label: "Seta (>)" },
                { value: "slash", label: "Barra (/)" },
                { value: "dot", label: "Ponto (·)" },
              ]}
              onChange={(v) => updateSingleProp("separator", v)}
            />
            <div className="pt-5">
              <Switch
                size="sm"
                label="Ícone Home"
                checked={asBool(p.homeIcon, true)}
                onChange={(v) => updateSingleProp("homeIcon", v)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground">Níveis</span>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Plus size={12} />}
                onClick={() => {
                  const cur = Array.isArray(p.items) ? [...p.items] : [];
                  cur.push({ label: "Nova Seção" });
                  updateSingleProp("items", cur);
                }}
              >
                Adicionar
              </Button>
            </div>
            {(Array.isArray(p.items) ? p.items : []).map((it, idx, arr) => {
              const obj = (it && typeof it === "object" ? it : {}) as Record<string, unknown>;
              return (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={asStr(obj.label)}
                    onChange={(e) => {
                      const next = [...arr];
                      next[idx] = { ...obj, label: e.target.value };
                      updateSingleProp("items", next);
                    }}
                    className="flex-1 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-2 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                  {renderArrayRowControls(arr, idx, "items")}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {el.type === "tabs" && (
        <div className="space-y-3 border-t border-border pt-3">
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Estilo"
              value={asStr(p.variant, "pills")}
              options={[
                { value: "pills", label: "Pills" },
                { value: "underline", label: "Underline" },
                { value: "enclosed", label: "Enclosed" },
                { value: "lifted", label: "Lifted" },
                { value: "bordered", label: "Bordered" },
              ]}
              onChange={(v) => updateSingleProp("variant", v)}
            />
            <SelectField
              size="sm"
              label="Tamanho"
              value={asStr(p.size, "md")}
              options={[
                { value: "sm", label: "Pequeno" },
                { value: "md", label: "Médio" },
                { value: "lg", label: "Grande" },
              ]}
              onChange={(v) => updateSingleProp("size", v)}
            />
          </div>
          <Switch
            size="sm"
            label="Exibir Conteúdo da Aba Ativa"
            checked={asBool(p.showPanelContent, true)}
            onChange={(v) => updateSingleProp("showPanelContent", v)}
          />
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground">Abas</span>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Plus size={12} />}
                onClick={() => {
                  const cur = Array.isArray(p.items) ? [...p.items] : [];
                  cur.push({
                    value: `aba_${cur.length + 1}`,
                    label: `Nova Aba ${cur.length + 1}`,
                    badge: "12",
                    content: "Conteúdo descritivo da aba selecionada.",
                  });
                  updateSingleProp("items", cur);
                }}
              >
                Aba
              </Button>
            </div>
            {(Array.isArray(p.items) ? p.items : []).map((it, idx, arr) => {
              const obj = (it && typeof it === "object" ? it : {}) as Record<string, unknown>;
              return (
                <div
                  key={idx}
                  className="rounded-[var(--radius-control)] border border-border bg-surface p-2 space-y-1.5"
                >
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={asStr(obj.label)}
                      placeholder="Rótulo"
                      onChange={(e) => {
                        const next = [...arr];
                        next[idx] = { ...obj, label: e.target.value };
                        updateSingleProp("items", next);
                      }}
                      className="flex-1 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-2 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    />
                    <input
                      type="text"
                      value={asStr(obj.badge)}
                      placeholder="Badge"
                      onChange={(e) => {
                        const next = [...arr];
                        next[idx] = { ...obj, badge: e.target.value };
                        updateSingleProp("items", next);
                      }}
                      className="w-14 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-1.5 py-1 text-xs text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    />
                    {renderArrayRowControls(arr, idx, "items")}
                  </div>
                  <input
                    type="text"
                    value={asStr(obj.content)}
                    placeholder="Texto interno da aba..."
                    onChange={(e) => {
                      const next = [...arr];
                      next[idx] = { ...obj, content: e.target.value };
                      updateSingleProp("items", next);
                    }}
                    className="w-full rounded-[var(--radius-control)] border border-input-border bg-surface-muted text-foreground px-2 py-1 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {el.type === "segmented_control" && (
        <div className="space-y-3 border-t border-border pt-3">
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Tamanho"
              value={asStr(p.size, "sm")}
              options={[
                { value: "xs", label: "XS" },
                { value: "sm", label: "SM" },
                { value: "md", label: "MD" },
              ]}
              onChange={(v) => updateSingleProp("size", v)}
            />
            <SelectField
              size="sm"
              label="Variante"
              value={asStr(p.variant, "default")}
              options={[
                { value: "default", label: "Default" },
                { value: "primary", label: "Primary" },
                { value: "outline", label: "Outline" },
              ]}
              onChange={(v) => updateSingleProp("variant", v)}
            />
          </div>
          <Switch
            size="sm"
            label="Ocupar 100% da Largura"
            checked={asBool(p.fullWidth, true)}
            onChange={(v) => updateSingleProp("fullWidth", v)}
          />
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Opções</span>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Plus size={12} />}
                onClick={() => {
                  const cur = Array.isArray(p.items) ? [...p.items] : [];
                  cur.push({ value: `opt_${cur.length + 1}`, label: `Opção ${cur.length + 1}` });
                  updateSingleProp("items", cur);
                }}
              >
                Opção
              </Button>
            </div>
            {(Array.isArray(p.items) ? p.items : []).map((it, idx, arr) => {
              const obj = (it && typeof it === "object" ? it : {}) as Record<string, unknown>;
              return (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={asStr(obj.label)}
                    onChange={(e) => {
                      const next = [...arr];
                      next[idx] = { ...obj, label: e.target.value };
                      updateSingleProp("items", next);
                    }}
                    className="flex-1 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-2 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                  {renderArrayRowControls(arr, idx, "items")}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {el.type === "stepper" && (
        <div className="space-y-3 border-t border-border pt-3">
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              size="sm"
              label="Etapa Ativa (0..N)"
              min={0}
              max={10}
              showControls
              value={asNum(p.activeStep, 1)}
              onValueChange={(v) => updateSingleProp("activeStep", v ?? 0)}
            />
            <SelectField
              size="sm"
              label="Orientação"
              value={asStr(p.orientation, "horizontal")}
              options={[
                { value: "horizontal", label: "Horizontal" },
                { value: "vertical", label: "Vertical" },
              ]}
              onChange={(v) => updateSingleProp("orientation", v)}
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Etapas</span>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Plus size={12} />}
                onClick={() => {
                  const cur = Array.isArray(p.steps) ? [...p.steps] : [];
                  cur.push({ title: `Etapa ${cur.length + 1}`, description: "Descrição" });
                  updateSingleProp("steps", cur);
                }}
              >
                Etapa
              </Button>
            </div>
            {(Array.isArray(p.steps) ? p.steps : []).map((stItem, idx, arr) => {
              const obj = (stItem && typeof stItem === "object" ? stItem : {}) as Record<string, unknown>;
              return (
                <div
                  key={idx}
                  className="rounded-[var(--radius-control)] border border-border bg-surface p-2 space-y-1"
                >
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={asStr(obj.title)}
                      onChange={(e) => {
                        const next = [...arr];
                        next[idx] = { ...obj, title: e.target.value };
                        updateSingleProp("steps", next);
                      }}
                      className="flex-1 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-2 py-1 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    />
                    {renderArrayRowControls(arr, idx, "steps")}
                  </div>
                  <input
                    type="text"
                    value={asStr(obj.description)}
                    placeholder="Subtítulo..."
                    onChange={(e) => {
                      const next = [...arr];
                      next[idx] = { ...obj, description: e.target.value };
                      updateSingleProp("steps", next);
                    }}
                    className="w-full rounded-[var(--radius-control)] border border-input-border bg-surface-muted text-foreground px-2 py-1 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
