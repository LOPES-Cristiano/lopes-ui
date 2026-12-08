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

export default function FormFeedbackPropsEditors({
  el,
  p,
  updateSingleProp,
  renderArrayRowControls,
}: ElementPropsEditorProps) {
  return (
    <>
      {(el.type === "text_field" ||
        el.type === "textarea_field" ||
        el.type === "number_field" ||
        el.type === "price_input" ||
        el.type === "select_field" ||
        el.type === "date_picker_field" ||
        el.type === "slider_field" ||
        el.type === "rating_field") && (
        <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <TextField
            size="sm"
            label="Label do Campo"
            value={asStr(p.label)}
            onChange={(e) => updateSingleProp("label", e.target.value)}
          />
          {(el.type === "text_field" ||
            el.type === "textarea_field" ||
            el.type === "select_field" ||
            el.type === "date_picker_field") && (
            <TextField
              size="sm"
              label="Placeholder"
              value={asStr(p.placeholder)}
              onChange={(e) => updateSingleProp("placeholder", e.target.value)}
            />
          )}
          {el.type === "text_field" && (
            <>
              <TextField
                size="sm"
                label="Valor Inicial"
                value={asStr(p.defaultValue)}
                onChange={(e) => updateSingleProp("defaultValue", e.target.value)}
              />
              <SelectField
                size="sm"
                label="Máscara Brasileira"
                value={asStr(p.mask, "none")}
                options={[
                  { value: "none", label: "Sem máscara (Texto livre)" },
                  { value: "cpf", label: "CPF (000.000.000-00)" },
                  { value: "cnpj", label: "CNPJ" },
                  { value: "cpf-cnpj", label: "CPF ou CNPJ Dinâmico" },
                  { value: "phone", label: "Telefone / WhatsApp (11) / (41)" },
                  { value: "cep", label: "CEP (00000-000)" },
                  { value: "plate", label: "Placa Veículo Frota" },
                  { value: "nfe-key", label: "Chave NF-e (44 dígitos)" },
                ]}
                onChange={(v) => updateSingleProp("mask", v)}
              />
            </>
          )}
          {el.type === "price_input" && (
            <NumberField
              size="sm"
              label="Valor Monetário Inicial (R$)"
              prefix="R$"
              value={asNum(p.defaultValue, 0)}
              onValueChange={(v) => updateSingleProp("defaultValue", v ?? 0)}
            />
          )}
          {el.type === "number_field" && (
            <div className="grid grid-cols-2 gap-2">
              <NumberField
                size="sm"
                label="Valor Inicial"
                value={asNum(p.defaultValue, 1)}
                onValueChange={(v) => updateSingleProp("defaultValue", v ?? 0)}
              />
              <TextField
                size="sm"
                label="Sufixo (un, m, %)"
                value={asStr(p.suffix)}
                onChange={(e) => updateSingleProp("suffix", e.target.value)}
              />
            </div>
          )}
          {el.type === "select_field" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Opções do Dropdown</span>
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<Plus size={12} />}
                  onClick={() => {
                    const cur = Array.isArray(p.options) ? [...p.options] : [];
                    cur.push({ value: `opt_${cur.length + 1}`, label: "Nova Filial" });
                    updateSingleProp("options", cur);
                  }}
                >
                  Opção
                </Button>
              </div>
              {(Array.isArray(p.options) ? p.options : []).map((opt, idx, arr) => {
                const obj = (opt && typeof opt === "object" ? opt : {}) as Record<string, unknown>;
                return (
                  <div key={idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={asStr(obj.label)}
                      onChange={(e) => {
                        const next = [...arr];
                        next[idx] = { ...obj, label: e.target.value };
                        updateSingleProp("options", next);
                      }}
                      className="flex-1 rounded border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2 py-1 text-xs"
                    />
                    {renderArrayRowControls(arr, idx, "options")}
                  </div>
                );
              })}
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Tamanho"
              value={asStr(p.size, "md")}
              options={[
                { value: "sm", label: "Compacto (SM)" },
                { value: "md", label: "Padrão (MD)" },
                { value: "lg", label: "Amplo (LG)" },
              ]}
              onChange={(v) => updateSingleProp("size", v)}
            />
            <div className="pt-5">
              <Switch
                size="sm"
                label="Obrigatório"
                checked={asBool(p.required, false)}
                onChange={(v) => updateSingleProp("required", v)}
              />
            </div>
          </div>
        </div>
      )}

      {(el.type === "switch_field" || el.type === "checkbox_field") && (
        <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <TextField
            size="sm"
            label="Rótulo Principal"
            value={asStr(p.label)}
            onChange={(e) => updateSingleProp("label", e.target.value)}
          />
          <TextField
            size="sm"
            label="Descrição Auxiliar"
            value={asStr(p.description)}
            onChange={(e) => updateSingleProp("description", e.target.value)}
          />
          <Switch
            size="sm"
            label="Marcado por Padrão"
            checked={asBool(p.defaultChecked, true)}
            onChange={(v) => updateSingleProp("defaultChecked", v)}
          />
        </div>
      )}

      {el.type === "file_dropzone" && (
        <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <TextField
            size="sm"
            label="Título"
            value={asStr(p.title)}
            onChange={(e) => updateSingleProp("title", e.target.value)}
          />
          <TextareaField
            size="sm"
            label="Instruções de Formato"
            rows={2}
            value={asStr(p.description)}
            onChange={(e) => updateSingleProp("description", e.target.value)}
          />
          <Switch
            size="sm"
            label="Modo Compacto"
            checked={asBool(p.compact, true)}
            onChange={(v) => updateSingleProp("compact", v)}
          />
        </div>
      )}

      {el.type === "button" && (
        <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <TextField
            size="sm"
            label="Rótulo do Botão"
            value={asStr(p.label)}
            onChange={(e) => updateSingleProp("label", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Variante"
              value={asStr(p.variant, "primary")}
              options={[
                { value: "primary", label: "Primary" },
                { value: "secondary", label: "Secondary" },
                { value: "outline", label: "Outline" },
                { value: "dashed", label: "Dashed (AntD)" },
                { value: "tonal", label: "Tonal (AntD)" },
                { value: "filled", label: "Filled (AntD)" },
                { value: "ghost", label: "Ghost" },
                { value: "success", label: "Success" },
                { value: "warning", label: "Warning" },
                { value: "destructive", label: "Destructive" },
                { value: "danger-outline", label: "Danger Outline" },
                { value: "danger-dashed", label: "Danger Dashed" },
              ]}
              onChange={(v) => updateSingleProp("variant", v)}
            />
            <SelectField
              size="sm"
              label="Ícone"
              searchable
              value={asStr(p.iconName, "CheckCircle2")}
              options={[{ value: "none", label: "Sem ícone" }, ...ICON_SELECT_OPTIONS]}
              onChange={(v) => updateSingleProp("iconName", v)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Switch
              size="sm"
              label="Largura 100%"
              checked={asBool(p.fullWidth, true)}
              onChange={(v) => updateSingleProp("fullWidth", v)}
            />
            <Switch
              size="sm"
              label="Formato Pill"
              checked={asBool(p.pill, false)}
              onChange={(v) => updateSingleProp("pill", v)}
            />
          </div>
        </div>
      )}

      {(el.type === "badge" || el.type === "status_badge") && (
        <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <TextField
            size="sm"
            label="Texto da Etiqueta"
            value={asStr(p.label)}
            onChange={(e) => updateSingleProp("label", e.target.value)}
          />
          {el.type === "badge" ? (
            <SelectField
              size="sm"
              label="Cor"
              value={asStr(p.variant, "primary")}
              options={[
                { value: "primary", label: "Primary" },
                { value: "success", label: "Success" },
                { value: "warning", label: "Warning" },
                { value: "danger", label: "Danger" },
                { value: "info", label: "Info" },
                { value: "violet", label: "Violet" },
                { value: "teal", label: "Teal" },
                { value: "neutral", label: "Neutral" },
              ]}
              onChange={(v) => updateSingleProp("variant", v)}
            />
          ) : (
            <SelectField
              size="sm"
              label="Tom de Status"
              value={asStr(p.tone, "success")}
              options={[
                { value: "success", label: "Sucesso (Verde)" },
                { value: "info", label: "Info (Azul)" },
                { value: "warning", label: "Alerta (Âmbar)" },
                { value: "danger", label: "Crítico (Vermelho)" },
                { value: "primary", label: "Primário (Indigo)" },
                { value: "neutral", label: "Neutro" },
              ]}
              onChange={(v) => updateSingleProp("tone", v)}
            />
          )}
          <Switch
            size="sm"
            label="Indicador Ponto (Dot)"
            checked={asBool(p.dot, true)}
            onChange={(v) => updateSingleProp("dot", v)}
          />
        </div>
      )}

      {el.type === "avatar" && (
        <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <TextField
            size="sm"
            label="Nome Completo"
            value={asStr(p.name)}
            onChange={(e) => updateSingleProp("name", e.target.value)}
          />
          <TextField
            size="sm"
            label="Cargo / Filial"
            value={asStr(p.role)}
            onChange={(e) => updateSingleProp("role", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Presença"
              value={asStr(p.status, "online")}
              options={[
                { value: "online", label: "Online" },
                { value: "away", label: "Ausente" },
                { value: "busy", label: "Ocupado" },
                { value: "offline", label: "Offline" },
              ]}
              onChange={(v) => updateSingleProp("status", v)}
            />
            <SelectField
              size="sm"
              label="Formato"
              value={asStr(p.shape, "circle")}
              options={[
                { value: "circle", label: "Circular" },
                { value: "square", label: "Quadrado Suave" },
              ]}
              onChange={(v) => updateSingleProp("shape", v)}
            />
          </div>
        </div>
      )}

      {el.type === "barcode" && (
        <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <TextField
            size="sm"
            label="Código (EAN / SKU / Chave NF-e 44 dígitos)"
            value={asStr(p.value)}
            onChange={(e) => updateSingleProp("value", e.target.value)}
          />
          <TextField
            size="sm"
            label="Cabeçalho da Etiqueta"
            value={asStr(p.label)}
            onChange={(e) => updateSingleProp("label", e.target.value)}
          />
          <TextField
            size="sm"
            label="Subtítulo (Filial / Série)"
            value={asStr(p.sublabel)}
            onChange={(e) => updateSingleProp("sublabel", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              size="sm"
              label="Altura Barras"
              suffix="px"
              min={24}
              max={120}
              value={asNum(p.height, 46)}
              onValueChange={(v) => updateSingleProp("height", v ?? 46)}
            />
            <NumberField
              size="sm"
              label="Agrupar Dígitos"
              min={0}
              max={8}
              value={asNum(p.groupDigits, 4)}
              onValueChange={(v) => updateSingleProp("groupDigits", v ?? 0)}
            />
          </div>
        </div>
      )}

      {(el.type === "alert" || el.type === "callout" || el.type === "empty_state") && (
        <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <TextField
            size="sm"
            label="Título"
            value={asStr(p.title)}
            onChange={(e) => updateSingleProp("title", e.target.value)}
          />
          <TextareaField
            size="sm"
            label="Mensagem"
            rows={3}
            value={asStr(el.type === "callout" ? p.body : p.description)}
            onChange={(e) =>
              updateSingleProp(el.type === "callout" ? "body" : "description", e.target.value)
            }
          />
          {el.type !== "empty_state" && (
            <SelectField
              size="sm"
              label="Severidade / Tom"
              value={asStr(p.variant, "info")}
              options={[
                { value: "info", label: "Informação (Azul)" },
                ...(el.type === "callout" ? [{ value: "tip", label: "Dica (Violeta)" }] : []),
                { value: "success", label: "Sucesso (Verde)" },
                { value: "warning", label: "Atenção (Âmbar)" },
                { value: "danger", label: "Crítico (Vermelho)" },
                { value: "neutral", label: "Neutro" },
              ]}
              onChange={(v) => updateSingleProp("variant", v)}
            />
          )}
        </div>
      )}

      {(el.type === "modal_trigger" ||
        el.type === "drawer_trigger" ||
        el.type === "confirm_dialog_trigger") && (
        <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <TextField
            size="sm"
            label="Rótulo do Botão Gatilho"
            value={asStr(p.triggerLabel)}
            onChange={(e) => updateSingleProp("triggerLabel", e.target.value)}
          />
          <TextField
            size="sm"
            label="Título do Overlay"
            value={asStr(
              el.type === "modal_trigger"
                ? p.modalTitle
                : el.type === "drawer_trigger"
                  ? p.drawerTitle
                  : p.dialogTitle,
            )}
            onChange={(e) =>
              updateSingleProp(
                el.type === "modal_trigger"
                  ? "modalTitle"
                  : el.type === "drawer_trigger"
                    ? "drawerTitle"
                    : "dialogTitle",
                e.target.value,
              )
            }
          />
          <TextareaField
            size="sm"
            label="Conteúdo ao Abrir no Preview"
            rows={3}
            value={asStr(
              el.type === "modal_trigger"
                ? p.modalBody
                : el.type === "drawer_trigger"
                  ? p.drawerBody
                  : p.dialogDescription,
            )}
            onChange={(e) =>
              updateSingleProp(
                el.type === "modal_trigger"
                  ? "modalBody"
                  : el.type === "drawer_trigger"
                    ? "drawerBody"
                    : "dialogDescription",
                e.target.value,
              )
            }
          />
        </div>
      )}

      {(el.type === "cascader_field" || el.type === "tree_select_field") && (
        <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <TextField
            size="sm"
            label="Rótulo do Campo"
            value={asStr(p.label)}
            onChange={(e) => updateSingleProp("label", e.target.value)}
          />
          <TextField
            size="sm"
            label="Placeholder"
            value={asStr(p.placeholder)}
            onChange={(e) => updateSingleProp("placeholder", e.target.value)}
          />
          {el.type === "cascader_field" && (
            <SelectField
              size="sm"
              label="Gatilho de Expansão"
              value={asStr(p.expandTrigger, "hover")}
              options={[
                { value: "hover", label: "Passar o Mouse (Hover)" },
                { value: "click", label: "Clique (Click)" },
              ]}
              onChange={(v) => updateSingleProp("expandTrigger", v)}
            />
          )}
          <Switch
            size="sm"
            label="Habilitar Busca Interna"
            checked={asBool(p.searchable, true)}
            onChange={(v) => updateSingleProp("searchable", v)}
          />
          <Switch
            size="sm"
            label="Botão Limpar Seleção"
            checked={asBool(p.clearable, true)}
            onChange={(v) => updateSingleProp("clearable", v)}
          />
        </div>
      )}

      {el.type === "tags_input" && (
        <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <TextField
            size="sm"
            label="Rótulo do Grupo de Tags"
            value={asStr(p.label)}
            onChange={(e) => updateSingleProp("label", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Modo de Entrada"
              value={asStr(p.mode, "inline-add")}
              options={[
                { value: "inline-add", label: "+ Nova Tag (AntD)" },
                { value: "input", label: "Caixa Contínua" },
              ]}
              onChange={(v) => updateSingleProp("mode", v)}
            />
            <SelectField
              size="sm"
              label="Cor das Tags"
              value={asStr(p.color, "primary")}
              options={[
                { value: "primary", label: "Primary (Indigo)" },
                { value: "success", label: "Success (Verde)" },
                { value: "warning", label: "Warning (Âmbar)" },
                { value: "info", label: "Info (Azul)" },
                { value: "teal", label: "Teal" },
                { value: "default", label: "Neutro" },
              ]}
              onChange={(v) => updateSingleProp("color", v)}
            />
          </div>
          <TextField
            size="sm"
            label="Texto do Botão (+)"
            value={asStr(p.addButtonLabel, "Nova Tag")}
            onChange={(e) => updateSingleProp("addButtonLabel", e.target.value)}
          />
        </div>
      )}

      {el.type === "signature_pad" && (
        <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <TextField
            size="sm"
            label="Identificação do Signatário"
            value={asStr(p.signerName)}
            onChange={(e) => updateSingleProp("signerName", e.target.value)}
          />
          <TextField
            size="sm"
            label="Documento / Termo"
            value={asStr(p.signerDocument)}
            onChange={(e) => updateSingleProp("signerDocument", e.target.value)}
          />
          <Switch
            size="sm"
            label="Exibir Barra de Canetas / Desfazer"
            checked={asBool(p.showToolbar, true)}
            onChange={(v) => updateSingleProp("showToolbar", v)}
          />
          <Switch
            size="sm"
            label="Exibir Linha-Guia de Assinatura"
            checked={asBool(p.showBaseline, true)}
            onChange={(v) => updateSingleProp("showBaseline", v)}
          />
        </div>
      )}

      {el.type === "code_editor" && (
        <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <TextField
            size="sm"
            label="Título / Nome do Arquivo"
            value={asStr(p.title)}
            onChange={(e) => updateSingleProp("title", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Linguagem"
              value={asStr(p.language, "json")}
              options={[
                { value: "json", label: "JSON" },
                { value: "sql", label: "SQL" },
                { value: "typescript", label: "TypeScript" },
                { value: "javascript", label: "JavaScript" },
                { value: "yaml", label: "YAML" },
                { value: "html", label: "HTML" },
              ]}
              onChange={(v) => updateSingleProp("language", v)}
            />
            <SelectField
              size="sm"
              label="Tema Visual"
              value={asStr(p.variant, "dark")}
              options={[
                { value: "dark", label: "IDE Dark" },
                { value: "default", label: "Adaptativo" },
                { value: "minimal", label: "Minimal" },
              ]}
              onChange={(v) => updateSingleProp("variant", v)}
            />
          </div>
          <TextareaField
            size="sm"
            label="Código Inicial"
            rows={4}
            value={asStr(p.defaultValue)}
            onChange={(e) => updateSingleProp("defaultValue", e.target.value)}
          />
        </div>
      )}

      {el.type === "qrcode" && (
        <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <TextField
            size="sm"
            label="Payload / URL / PIX Copia-e-Cola"
            value={asStr(p.value)}
            onChange={(e) => updateSingleProp("value", e.target.value)}
          />
          <TextField
            size="sm"
            label="Título Superior"
            value={asStr(p.title)}
            onChange={(e) => updateSingleProp("title", e.target.value)}
          />
          <TextField
            size="sm"
            label="Legenda Inferior"
            value={asStr(p.caption)}
            onChange={(e) => updateSingleProp("caption", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Estilo dos Módulos"
              value={asStr(p.moduleStyle, "rounded")}
              options={[
                { value: "squares", label: "Quadrados" },
                { value: "rounded", label: "Arredondados" },
                { value: "dots", label: "Pontos (Dots)" },
              ]}
              onChange={(v) => updateSingleProp("moduleStyle", v)}
            />
            <SelectField
              size="sm"
              label="Status Ciclo de Vida"
              value={asStr(p.status, "active")}
              options={[
                { value: "active", label: "Ativo" },
                { value: "expired", label: "Expirado" },
                { value: "loading", label: "Gerando..." },
                { value: "scanned", label: "Escaneado" },
              ]}
              onChange={(v) => updateSingleProp("status", v)}
            />
          </div>
          <NumberField
            size="sm"
            label="Tamanho da Matriz"
            suffix="px"
            min={104}
            max={260}
            value={asNum(p.size, 152)}
            onValueChange={(v) => updateSingleProp("size", v ?? 152)}
          />
        </div>
      )}

      {el.type === "result" && (
        <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <SelectField
            size="sm"
            label="Status do Fluxo (AntD Result)"
            value={asStr(p.status, "success")}
            options={[
              { value: "success", label: "Sucesso (Verde)" },
              { value: "info", label: "Informação (Azul)" },
              { value: "warning", label: "Atenção (Âmbar)" },
              { value: "error", label: "Erro Operacional" },
              { value: "403", label: "403 — Acesso Negado" },
              { value: "404", label: "404 — Não Encontrado" },
              { value: "500", label: "500 — Falha Interna" },
            ]}
            onChange={(v) => updateSingleProp("status", v)}
          />
          <TextField
            size="sm"
            label="Título Principal"
            value={asStr(p.title)}
            onChange={(e) => updateSingleProp("title", e.target.value)}
          />
          <TextareaField
            size="sm"
            label="Subtítulo Explicativo"
            rows={2}
            value={asStr(p.subTitle)}
            onChange={(e) => updateSingleProp("subTitle", e.target.value)}
          />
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

      {el.type === "skeleton" && (
        <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-3">
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Formato Wireframe"
              value={asStr(p.preset, "card")}
              options={[
                { value: "card", label: "Card" },
                { value: "table", label: "Tabela" },
                { value: "paragraph", label: "Parágrafo" },
              ]}
              onChange={(v) => updateSingleProp("preset", v)}
            />
            <SelectField
              size="sm"
              label="Animação"
              value={asStr(p.animation, "wave")}
              options={[
                { value: "wave", label: "Wave (Shimmer)" },
                { value: "pulse", label: "Pulse" },
                { value: "none", label: "Estático" },
              ]}
              onChange={(v) => updateSingleProp("animation", v)}
            />
          </div>
          <NumberField
            size="sm"
            label="Quantidade de Linhas"
            min={1}
            max={8}
            value={asNum(p.rows, 3)}
            onValueChange={(v) => updateSingleProp("rows", v ?? 3)}
          />
          {asStr(p.preset, "card") !== "table" && (
            <Switch
              size="sm"
              label="Incluir Avatar Circular"
              checked={asBool(p.hasAvatar, true)}
              onChange={(v) => updateSingleProp("hasAvatar", v)}
            />
          )}
        </div>
      )}
    </>
  );
}
