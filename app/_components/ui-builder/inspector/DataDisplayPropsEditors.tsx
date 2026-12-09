"use client";

import React from "react";
import { Plus } from "lucide-react";
import Button from "@/components/Button";
import NumberField from "@/components/form/NumberField";
import SelectField from "@/components/form/SelectField";
import Switch from "@/components/form/Switch";
import TextField from "@/components/form/TextField";
import { ICON_SELECT_OPTIONS } from "../catalog-and-defaults";
import { asBool, asNum, asStr, type ElementPropsEditorProps } from "./helpers";

export default function DataDisplayPropsEditors({
  el,
  p,
  updateSingleProp,
  renderArrayRowControls,
}: ElementPropsEditorProps) {
  return (
    <>
      {el.type === "stat_card" && (
        <div className="space-y-3 border-t border-border pt-3">
          <TextField
            size="sm"
            label="Título do KPI"
            value={asStr(p.title)}
            onChange={(e) => updateSingleProp("title", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <TextField
              size="sm"
              label="Valor Principal"
              value={asStr(p.value)}
              onChange={(e) => updateSingleProp("value", e.target.value)}
            />
            <TextField
              size="sm"
              label="Unidade / Contexto"
              value={asStr(p.unit)}
              onChange={(e) => updateSingleProp("unit", e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Cor"
              value={asStr(p.color, "indigo")}
              options={[
                { value: "indigo", label: "Indigo" },
                { value: "emerald", label: "Emerald" },
                { value: "amber", label: "Amber" },
                { value: "blue", label: "Blue" },
                { value: "teal", label: "Teal" },
                { value: "violet", label: "Violet" },
                { value: "red", label: "Red" },
              ]}
              onChange={(v) => updateSingleProp("color", v)}
            />
            <SelectField
              size="sm"
              label="Ícone"
              searchable
              value={asStr(p.iconName, "ShoppingBag")}
              options={ICON_SELECT_OPTIONS}
              onChange={(v) => updateSingleProp("iconName", v)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              size="sm"
              label="Tendência (%)"
              suffix="%"
              value={asNum(p.trendValue, 0)}
              onValueChange={(v) => updateSingleProp("trendValue", v ?? 0)}
            />
            <NumberField
              size="sm"
              label="Meta (0–100%)"
              suffix="%"
              min={0}
              max={100}
              value={asNum(p.progress, 80)}
              onValueChange={(v) => updateSingleProp("progress", v)}
            />
          </div>
          <TextField
            size="sm"
            label="Rótulo da Meta"
            value={asStr(p.progressLabel)}
            onChange={(e) => updateSingleProp("progressLabel", e.target.value)}
          />
          <Switch
            size="sm"
            label="Exibir Mini-Gráfico (Sparkline)"
            checked={asBool(p.showSparkline, true)}
            onChange={(v) => updateSingleProp("showSparkline", v)}
          />
        </div>
      )}

      {el.type === "chart" && (
        <div className="space-y-3 border-t border-border pt-3">
          <SelectField
            size="sm"
            label="Tipo de Gráfico"
            value={asStr(p.type, "bar")}
            options={[
              { value: "bar", label: "Barras (Bar)" },
              { value: "horizontal-bar", label: "Barras Horizontais" },
              { value: "area", label: "Área Suave (Area)" },
              { value: "line", label: "Linhas (Line)" },
              { value: "composed", label: "Composto (Barra + Linha)" },
              { value: "donut", label: "Rosca (Donut)" },
              { value: "pie", label: "Pizza (Pie)" },
              { value: "radial", label: "Radial / Gauge" },
              { value: "radar", label: "Radar (Aranha)" },
              { value: "funnel", label: "Funil (Funnel)" },
            ]}
            onChange={(v) => updateSingleProp("type", v)}
          />
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Dimensão"
              value={asStr(p.variant, "2d")}
              options={[
                { value: "2d", label: "2D Vetorial" },
                { value: "3d", label: "3D Isométrico" },
              ]}
              onChange={(v) => updateSingleProp("variant", v)}
            />
            {asStr(p.variant, "2d") === "3d" && (
              <SelectField
                size="sm"
                label="Formato 3D"
                value={asStr(p.barShape, "prism")}
                options={[
                  { value: "prism", label: "Prisma" },
                  { value: "cylinder", label: "Cilindro" },
                ]}
                onChange={(v) => updateSingleProp("barShape", v)}
              />
            )}
          </div>
          <TextField
            size="sm"
            label="Título do Gráfico"
            value={asStr(p.title)}
            onChange={(e) => updateSingleProp("title", e.target.value)}
          />
          <TextField
            size="sm"
            label="Subtítulo"
            value={asStr(p.subtitle)}
            onChange={(e) => updateSingleProp("subtitle", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <Switch
              size="sm"
              label="Legenda"
              checked={asBool(p.showLegend, true)}
              onChange={(v) => updateSingleProp("showLegend", v)}
            />
            <Switch
              size="sm"
              label="Empilhado"
              checked={asBool(p.stacked, false)}
              onChange={(v) => updateSingleProp("stacked", v)}
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Séries</span>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Plus size={12} />}
                onClick={() => {
                  const cur = Array.isArray(p.series) ? [...p.series] : [];
                  cur.push({ key: `serie_${cur.length + 1}`, label: "Nova Série", color: "sky" });
                  updateSingleProp("series", cur);
                }}
              >
                Série
              </Button>
            </div>
            {(Array.isArray(p.series) ? p.series : []).map((s, idx, arr) => {
              const obj = (s && typeof s === "object" ? s : {}) as Record<string, unknown>;
              return (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={asStr(obj.label)}
                    onChange={(e) => {
                      const next = [...arr];
                      next[idx] = { ...obj, label: e.target.value };
                      updateSingleProp("series", next);
                    }}
                    className="flex-1 min-w-0 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-2 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                  <select
                    value={asStr(obj.color, "indigo")}
                    onChange={(e) => {
                      const next = [...arr];
                      next[idx] = { ...obj, color: e.target.value };
                      updateSingleProp("series", next);
                    }}
                    className="w-20 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-1 py-1 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  >
                    <option value="indigo">Indigo</option>
                    <option value="emerald">Emerald</option>
                    <option value="sky">Sky</option>
                    <option value="amber">Amber</option>
                    <option value="rose">Rose</option>
                    <option value="violet">Violet</option>
                  </select>
                  {renderArrayRowControls(arr, idx, "series")}
                </div>
              );
            })}
          </div>
          <div className="space-y-1.5 pt-1 border-t border-border">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Pontos de Dados</span>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Plus size={12} />}
                onClick={() => {
                  const curData = Array.isArray(p.data) ? [...p.data] : [];
                  const curSeries = Array.isArray(p.series) ? p.series : [];
                  const newPoint: Record<string, unknown> = {
                    label: `Período ${curData.length + 1}`,
                  };
                  curSeries.forEach((s, sIdx) => {
                    const sObj = (s && typeof s === "object" ? s : {}) as Record<string, unknown>;
                    const sKey = asStr(sObj.key, `s${sIdx + 1}`);
                    newPoint[sKey] = 100;
                  });
                  curData.push(newPoint);
                  updateSingleProp("data", curData);
                }}
              >
                Ponto
              </Button>
            </div>
            {(Array.isArray(p.data) ? p.data : []).map((d, idx, arr) => {
              const obj = (d && typeof d === "object" ? d : {}) as Record<string, unknown>;
              const seriesList = Array.isArray(p.series) ? p.series : [];
              return (
                <div
                  key={idx}
                  className="rounded-[var(--radius-control)] border border-border bg-surface p-1.5 space-y-1"
                >
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={asStr(obj.label)}
                      placeholder="Eixo X"
                      onChange={(e) => {
                        const next = [...arr];
                        next[idx] = { ...obj, label: e.target.value };
                        updateSingleProp("data", next);
                      }}
                      className="flex-1 min-w-0 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-1.5 py-0.5 text-[11px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    />
                    {renderArrayRowControls(arr, idx, "data")}
                  </div>
                  {seriesList.length > 0 && (
                    <div className="grid grid-cols-2 gap-1">
                      {seriesList.map((s, sIdx) => {
                        const sObj = (s && typeof s === "object" ? s : {}) as Record<string, unknown>;
                        const sKey = asStr(sObj.key, `s${sIdx + 1}`);
                        const sLabel = asStr(sObj.label, sKey);
                        return (
                          <label key={sKey} className="flex items-center gap-1 text-[10px] text-muted-foreground">
                            <span className="truncate max-w-[54px]" title={sLabel}>
                              {sLabel}:
                            </span>
                            <input
                              type="number"
                              value={asNum(obj[sKey], 0)}
                              onChange={(e) => {
                                const next = [...arr];
                                next[idx] = { ...obj, [sKey]: Number(e.target.value) || 0 };
                                updateSingleProp("data", next);
                              }}
                              className="w-full min-w-0 rounded-[var(--radius-control)] border border-input-border bg-surface-muted px-1 py-0.5 text-[11px] font-mono text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                            />
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {el.type === "progress" && (
        <div className="space-y-3 border-t border-border pt-3">
          <TextField
            size="sm"
            label="Rótulo"
            value={asStr(p.label)}
            onChange={(e) => updateSingleProp("label", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              size="sm"
              label="Valor Atual"
              min={0}
              max={asNum(p.max, 100)}
              value={asNum(p.value, 75)}
              onValueChange={(v) => updateSingleProp("value", v ?? 0)}
            />
            <SelectField
              size="sm"
              label="Tom"
              value={asStr(p.tone, "primary")}
              options={[
                { value: "primary", label: "Indigo" },
                { value: "success", label: "Success" },
                { value: "warning", label: "Warning" },
                { value: "danger", label: "Danger" },
                { value: "info", label: "Info" },
              ]}
              onChange={(v) => updateSingleProp("tone", v)}
            />
          </div>
          <SelectField
            size="sm"
            label="Formato"
            value={asStr(p.variant, "linear")}
            options={[
              { value: "linear", label: "Barra Linear" },
              { value: "circular", label: "Medidor Circular" },
            ]}
            onChange={(v) => updateSingleProp("variant", v)}
          />
        </div>
      )}

      {el.type === "service_status_card" && (
        <div className="space-y-3 border-t border-border pt-3">
          <TextField
            size="sm"
            label="Nome do Serviço"
            value={asStr(p.name)}
            onChange={(e) => updateSingleProp("name", e.target.value)}
          />
          <TextField
            size="sm"
            label="Descrição"
            value={asStr(p.description)}
            onChange={(e) => updateSingleProp("description", e.target.value)}
          />
          <SelectField
            size="sm"
            label="Estado Operacional"
            value={asStr(p.status, "operational")}
            options={[
              { value: "operational", label: "Operacional (Verde)" },
              { value: "degraded", label: "Degradado (Âmbar)" },
              { value: "maintenance", label: "Em Manutenção (Azul)" },
              { value: "outage", label: "Indisponível (Vermelho)" },
            ]}
            onChange={(v) => updateSingleProp("status", v)}
          />
          <div className="grid grid-cols-2 gap-2">
            <NumberField
              size="sm"
              label="Latência"
              suffix="ms"
              value={asNum(p.latencyMs, 64)}
              onValueChange={(v) => updateSingleProp("latencyMs", v ?? 0)}
            />
            <NumberField
              size="sm"
              label="Uptime"
              suffix="%"
              value={asNum(p.uptimePct, 99.96)}
              onValueChange={(v) => updateSingleProp("uptimePct", v ?? 99.9)}
            />
          </div>
        </div>
      )}

      {el.type === "table" && (
        <div className="space-y-3 border-t border-border pt-3">
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Variante"
              value={asStr(p.variant, "default")}
              options={[
                { value: "default", label: "Default" },
                { value: "striped", label: "Striped" },
                { value: "bordered", label: "Bordered" },
                { value: "minimal", label: "Minimal" },
              ]}
              onChange={(v) => updateSingleProp("variant", v)}
            />
            <SelectField
              size="sm"
              label="Densidade"
              value={asStr(p.size, "sm")}
              options={[
                { value: "xs", label: "Compacta (XS)" },
                { value: "sm", label: "Padrão ERP (SM)" },
                { value: "md", label: "Confortável (MD)" },
              ]}
              onChange={(v) => updateSingleProp("size", v)}
            />
          </div>
          <Switch
            size="sm"
            label="Linhas Zebradas"
            checked={asBool(p.zebra, true)}
            onChange={(v) => updateSingleProp("zebra", v)}
          />
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Colunas da Grade</span>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Plus size={12} />}
                onClick={() => {
                  const cols = Array.isArray(p.columns) ? [...p.columns] : [];
                  cols.push({
                    key: `col_${cols.length + 1}`,
                    label: "Nova Coluna",
                    align: "left",
                    sortable: true,
                  });
                  updateSingleProp("columns", cols);
                }}
              >
                Coluna
              </Button>
            </div>
            {(Array.isArray(p.columns) ? p.columns : []).map((col, idx, arr) => {
              const obj = (col && typeof col === "object" ? col : {}) as Record<string, unknown>;
              return (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={asStr(obj.label)}
                    onChange={(e) => {
                      const next = [...arr];
                      next[idx] = { ...obj, label: e.target.value };
                      updateSingleProp("columns", next);
                    }}
                    className="flex-1 min-w-0 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-2 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                  <select
                    value={asStr(obj.align, "left")}
                    onChange={(e) => {
                      const next = [...arr];
                      next[idx] = { ...obj, align: e.target.value };
                      updateSingleProp("columns", next);
                    }}
                    className="w-16 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-1 py-1 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  >
                    <option value="left">Esq.</option>
                    <option value="center">Centro</option>
                    <option value="right">Dir.</option>
                  </select>
                  {renderArrayRowControls(arr, idx, "columns")}
                </div>
              );
            })}
          </div>
          <div className="space-y-1.5 pt-1 border-t border-border">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Linhas da Grade</span>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Plus size={12} />}
                onClick={() => {
                  const curRows = Array.isArray(p.rows) ? [...p.rows] : [];
                  const cols = Array.isArray(p.columns) ? p.columns : [];
                  const newRow: Record<string, unknown> = {};
                  cols.forEach((c, cIdx) => {
                    const cObj = (c && typeof c === "object" ? c : {}) as Record<string, unknown>;
                    const cKey = asStr(cObj.key, `col_${cIdx + 1}`);
                    newRow[cKey] = cKey.toLowerCase().includes("status") ? "Ativo" : "-";
                  });
                  curRows.push(newRow);
                  updateSingleProp("rows", curRows);
                }}
              >
                Linha
              </Button>
            </div>
            {(Array.isArray(p.rows) ? p.rows : []).map((r, rIdx, arr) => {
              const rowObj = (r && typeof r === "object" ? r : {}) as Record<string, unknown>;
              const cols = Array.isArray(p.columns) ? p.columns : [];
              return (
                <div
                  key={rIdx}
                  className="rounded-[var(--radius-control)] border border-border bg-surface p-1.5 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Linha #{rIdx + 1}
                    </span>
                    {renderArrayRowControls(arr, rIdx, "rows")}
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {cols.map((c, cIdx) => {
                      const cObj = (c && typeof c === "object" ? c : {}) as Record<string, unknown>;
                      const cKey = asStr(cObj.key, `col_${cIdx + 1}`);
                      const cLabel = asStr(cObj.label, cKey);
                      return (
                        <input
                          key={cKey}
                          type="text"
                          title={cLabel}
                          placeholder={cLabel}
                          value={asStr(rowObj[cKey])}
                          onChange={(e) => {
                            const next = [...arr];
                            next[rIdx] = { ...rowObj, [cKey]: e.target.value };
                            updateSingleProp("rows", next);
                          }}
                          className="min-w-0 rounded-[var(--radius-control)] border border-input-border bg-surface-muted text-foreground px-1.5 py-0.5 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {el.type === "filter_bar" && (
        <div className="space-y-3 border-t border-border pt-3">
          <TextField
            size="sm"
            label="Texto Botão Limpar"
            value={asStr(p.clearAllLabel, "Limpar filtros")}
            onChange={(e) => updateSingleProp("clearAllLabel", e.target.value)}
          />
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Chips de Filtro</span>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Plus size={12} />}
                onClick={() => {
                  const cur = Array.isArray(p.filters) ? [...p.filters] : [];
                  cur.push({ id: `f_${cur.length + 1}`, label: "Filial", value: "São Paulo (SP)" });
                  updateSingleProp("filters", cur);
                }}
              >
                Chip
              </Button>
            </div>
            {(Array.isArray(p.filters) ? p.filters : []).map((flt, idx, arr) => {
              const obj = (flt && typeof flt === "object" ? flt : {}) as Record<string, unknown>;
              return (
                <div key={idx} className="flex items-center gap-1">
                  <input
                    type="text"
                    value={asStr(obj.label)}
                    placeholder="Campo"
                    onChange={(e) => {
                      const next = [...arr];
                      next[idx] = { ...obj, label: e.target.value };
                      updateSingleProp("filters", next);
                    }}
                    className="w-20 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-1.5 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                  <input
                    type="text"
                    value={asStr(obj.value)}
                    placeholder="Valor"
                    onChange={(e) => {
                      const next = [...arr];
                      next[idx] = { ...obj, value: e.target.value };
                      updateSingleProp("filters", next);
                    }}
                    className="flex-1 min-w-0 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-1.5 py-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                  {renderArrayRowControls(arr, idx, "filters")}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {el.type === "description_list" && (
        <div className="space-y-3 border-t border-border pt-3">
          <TextField
            size="sm"
            label="Título"
            value={asStr(p.title)}
            onChange={(e) => updateSingleProp("title", e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Layout"
              value={asStr(p.layout, "grid")}
              options={[
                { value: "grid", label: "Grade (Grid)" },
                { value: "horizontal", label: "Horizontal" },
                { value: "stacked", label: "Empilhado" },
              ]}
              onChange={(v) => updateSingleProp("layout", v)}
            />
            <SelectField
              size="sm"
              label="Colunas"
              value={String(asNum(p.columns, 2))}
              options={[
                { value: "2", label: "2 Colunas" },
                { value: "3", label: "3 Colunas" },
                { value: "4", label: "4 Colunas" },
              ]}
              onChange={(v) => updateSingleProp("columns", Number(v))}
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Atributos</span>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Plus size={12} />}
                onClick={() => {
                  const cur = Array.isArray(p.items) ? [...p.items] : [];
                  cur.push({ label: "Atributo", value: "Valor" });
                  updateSingleProp("items", cur);
                }}
              >
                Item
              </Button>
            </div>
            {(Array.isArray(p.items) ? p.items : []).map((it, idx, arr) => {
              const obj = (it && typeof it === "object" ? it : {}) as Record<string, unknown>;
              return (
                <div key={idx} className="space-y-1 rounded-[var(--radius-control)] border border-border bg-surface p-1.5">
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={asStr(obj.label)}
                      onChange={(e) => {
                        const next = [...arr];
                        next[idx] = { ...obj, label: e.target.value };
                        updateSingleProp("items", next);
                      }}
                      className="flex-1 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-1.5 py-0.5 text-[11px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    />
                    {renderArrayRowControls(arr, idx, "items")}
                  </div>
                  <input
                    type="text"
                    value={asStr(obj.value)}
                    onChange={(e) => {
                      const next = [...arr];
                      next[idx] = { ...obj, value: e.target.value };
                      updateSingleProp("items", next);
                    }}
                    className="w-full rounded-[var(--radius-control)] border border-input-border bg-surface-muted text-foreground px-1.5 py-0.5 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {el.type === "timeline" && (
        <div className="space-y-3 border-t border-border pt-3">
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Tamanho"
              value={asStr(p.size, "sm")}
              options={[
                { value: "sm", label: "Compacto (SM)" },
                { value: "md", label: "Médio (MD)" },
                { value: "lg", label: "Amplo (LG)" },
              ]}
              onChange={(v) => updateSingleProp("size", v)}
            />
            <SelectField
              size="sm"
              label="Conector"
              value={asStr(p.connectorStyle, "solid")}
              options={[
                { value: "solid", label: "Sólido" },
                { value: "dashed", label: "Tracejado" },
                { value: "dotted", label: "Pontilhado" },
              ]}
              onChange={(v) => updateSingleProp("connectorStyle", v)}
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Eventos da Linha do Tempo</span>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Plus size={12} />}
                onClick={() => {
                  const cur = Array.isArray(p.items) ? [...p.items] : [];
                  cur.push({
                    title: "Entrega Agendada — Filial RO",
                    date: "Hoje, 16:00",
                    badge: "Logística",
                    color: "primary",
                    description: "Equipe de montagem confirmada.",
                  });
                  updateSingleProp("items", cur);
                }}
              >
                Evento
              </Button>
            </div>
            {(Array.isArray(p.items) ? p.items : []).map((it, idx, arr) => {
              const obj = (it && typeof it === "object" ? it : {}) as Record<string, unknown>;
              return (
                <div
                  key={idx}
                  className="space-y-1 rounded-[var(--radius-control)] border border-border bg-surface p-1.5"
                >
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={asStr(obj.title)}
                      placeholder="Título"
                      onChange={(e) => {
                        const next = [...arr];
                        next[idx] = { ...obj, title: e.target.value };
                        updateSingleProp("items", next);
                      }}
                      className="flex-1 min-w-0 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-1.5 py-0.5 text-[11px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    />
                    {renderArrayRowControls(arr, idx, "items")}
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    <input
                      type="text"
                      value={asStr(obj.date)}
                      placeholder="Data / Hora"
                      onChange={(e) => {
                        const next = [...arr];
                        next[idx] = { ...obj, date: e.target.value };
                        updateSingleProp("items", next);
                      }}
                      className="rounded-[var(--radius-control)] border border-input-border bg-surface-muted text-foreground px-1.5 py-0.5 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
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
                      className="rounded-[var(--radius-control)] border border-input-border bg-surface-muted text-foreground px-1.5 py-0.5 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    />
                  </div>
                  <input
                    type="text"
                    value={asStr(obj.description)}
                    placeholder="Descrição"
                    onChange={(e) => {
                      const next = [...arr];
                      next[idx] = { ...obj, description: e.target.value };
                      updateSingleProp("items", next);
                    }}
                    className="w-full rounded-[var(--radius-control)] border border-input-border bg-surface-muted text-foreground px-1.5 py-0.5 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {el.type === "activity_feed" && (
        <div className="space-y-3 border-t border-border pt-3">
          <TextField
            size="sm"
            label="Título do Feed"
            value={asStr(p.title)}
            onChange={(e) => updateSingleProp("title", e.target.value)}
          />
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Atividades</span>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Plus size={12} />}
                onClick={() => {
                  const cur = Array.isArray(p.events) ? [...p.events] : [];
                  cur.push({
                    id: `ev_${cur.length + 1}`,
                    title: "Fatura emitida — Filial Curitiba (PR)",
                    description: "Plano Enterprise Cloud + Módulo Analytics BI",
                    actorName: "Camila Souza",
                    timestamp: "Há 5 min",
                    color: "emerald",
                  });
                  updateSingleProp("events", cur);
                }}
              >
                Atividade
              </Button>
            </div>
            {(Array.isArray(p.events) ? p.events : []).map((ev, idx, arr) => {
              const obj = (ev && typeof ev === "object" ? ev : {}) as Record<string, unknown>;
              return (
                <div
                  key={idx}
                  className="space-y-1 rounded-[var(--radius-control)] border border-border bg-surface p-1.5"
                >
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={asStr(obj.title)}
                      placeholder="Título da atividade"
                      onChange={(e) => {
                        const next = [...arr];
                        next[idx] = { ...obj, title: e.target.value };
                        updateSingleProp("events", next);
                      }}
                      className="flex-1 min-w-0 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-1.5 py-0.5 text-[11px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    />
                    {renderArrayRowControls(arr, idx, "events")}
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    <input
                      type="text"
                      value={asStr(obj.actorName)}
                      placeholder="Responsável"
                      onChange={(e) => {
                        const next = [...arr];
                        next[idx] = { ...obj, actorName: e.target.value };
                        updateSingleProp("events", next);
                      }}
                      className="rounded-[var(--radius-control)] border border-input-border bg-surface-muted text-foreground px-1.5 py-0.5 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    />
                    <input
                      type="text"
                      value={asStr(obj.timestamp)}
                      placeholder="Horário"
                      onChange={(e) => {
                        const next = [...arr];
                        next[idx] = { ...obj, timestamp: e.target.value };
                        updateSingleProp("events", next);
                      }}
                      className="rounded-[var(--radius-control)] border border-input-border bg-surface-muted text-foreground px-1.5 py-0.5 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    />
                  </div>
                  <input
                    type="text"
                    value={asStr(obj.description)}
                    placeholder="Detalhe"
                    onChange={(e) => {
                      const next = [...arr];
                      next[idx] = { ...obj, description: e.target.value };
                      updateSingleProp("events", next);
                    }}
                    className="w-full rounded-[var(--radius-control)] border border-input-border bg-surface-muted text-foreground px-1.5 py-0.5 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {el.type === "accordion" && (
        <div className="space-y-3 border-t border-border pt-3">
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Variante"
              value={asStr(p.variant, "bordered")}
              options={[
                { value: "bordered", label: "Bordered" },
                { value: "separated", label: "Separated" },
                { value: "ghost", label: "Ghost" },
              ]}
              onChange={(v) => updateSingleProp("variant", v)}
            />
            <SelectField
              size="sm"
              label="Tamanho"
              value={asStr(p.size, "sm")}
              options={[
                { value: "sm", label: "SM" },
                { value: "md", label: "MD" },
                { value: "lg", label: "LG" },
              ]}
              onChange={(v) => updateSingleProp("size", v)}
            />
          </div>
          <Switch
            size="sm"
            label="Permitir múltiplas seções abertas"
            checked={asBool(p.multiple, false)}
            onChange={(v) => updateSingleProp("multiple", v)}
          />
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold">Seções Sanfona</span>
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Plus size={12} />}
                onClick={() => {
                  const cur = Array.isArray(p.items) ? [...p.items] : [];
                  cur.push({
                    id: `ac_${cur.length + 1}`,
                    title: `Nova Seção ${cur.length + 1}`,
                    badge: "SP/PR",
                    content: "Detalhes de garantia e montagem de Produtos e Serviços.",
                  });
                  updateSingleProp("items", cur);
                }}
              >
                Seção
              </Button>
            </div>
            {(Array.isArray(p.items) ? p.items : []).map((it, idx, arr) => {
              const obj = (it && typeof it === "object" ? it : {}) as Record<string, unknown>;
              return (
                <div
                  key={idx}
                  className="space-y-1 rounded-[var(--radius-control)] border border-border bg-surface p-1.5"
                >
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      value={asStr(obj.title)}
                      placeholder="Título da seção"
                      onChange={(e) => {
                        const next = [...arr];
                        next[idx] = { ...obj, title: e.target.value };
                        updateSingleProp("items", next);
                      }}
                      className="flex-1 min-w-0 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-1.5 py-0.5 text-[11px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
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
                      className="w-16 rounded-[var(--radius-control)] border border-input-border bg-input text-foreground px-1 py-0.5 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    />
                    {renderArrayRowControls(arr, idx, "items")}
                  </div>
                  <textarea
                    rows={2}
                    value={asStr(obj.content)}
                    placeholder="Conteúdo da seção"
                    onChange={(e) => {
                      const next = [...arr];
                      next[idx] = { ...obj, content: e.target.value };
                      updateSingleProp("items", next);
                    }}
                    className="w-full rounded-[var(--radius-control)] border border-input-border bg-surface-muted text-foreground px-1.5 py-1 text-[11px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {el.type === "tree_view" && (
        <div className="space-y-3 border-t border-border pt-3">
          <div className="grid grid-cols-2 gap-2">
            <SelectField
              size="sm"
              label="Tamanho"
              value={asStr(p.size, "sm")}
              options={[
                { value: "sm", label: "Compacto (SM)" },
                { value: "md", label: "Médio (MD)" },
              ]}
              onChange={(v) => updateSingleProp("size", v)}
            />
            <SelectField
              size="sm"
              label="Seleção"
              value={asStr(p.selectionMode, "single")}
              options={[
                { value: "single", label: "Única" },
                { value: "multiple", label: "Múltipla" },
                { value: "none", label: "Somente Leitura" },
              ]}
              onChange={(v) => updateSingleProp("selectionMode", v)}
            />
          </div>
          <Switch
            size="sm"
            label="Exibir linhas guias hierárquicas"
            checked={asBool(p.showLines, true)}
            onChange={(v) => updateSingleProp("showLines", v)}
          />
        </div>
      )}

      {el.type === "transfer_list" && (
        <div className="space-y-3 border-t border-border pt-3">
          <TextField
            size="sm"
            label="Título Lista Origem"
            value={asStr(p.sourceTitle, "Vinculados")}
            onChange={(e) => updateSingleProp("sourceTitle", e.target.value)}
          />
          <TextField
            size="sm"
            label="Título Lista Destino"
            value={asStr(p.targetTitle, "Disponíveis")}
            onChange={(e) => updateSingleProp("targetTitle", e.target.value)}
          />
        </div>
      )}

      {el.type === "calendar" && (
        <div className="space-y-3 border-t border-border pt-3">
          <SelectField
            size="sm"
            label="Densidade"
            value={asStr(p.size, "sm")}
            options={[
              { value: "sm", label: "Compacto (SM)" },
              { value: "md", label: "Padrão (MD)" },
              { value: "lg", label: "Amplo (LG)" },
            ]}
            onChange={(v) => updateSingleProp("size", v)}
          />
          <Switch
            size="sm"
            label="Expandir largura total"
            checked={asBool(p.fillWidth, true)}
            onChange={(v) => updateSingleProp("fillWidth", v)}
          />
          <Switch
            size="sm"
            label="Exibir números das semanas"
            checked={asBool(p.showWeekNumbers, false)}
            onChange={(v) => updateSingleProp("showWeekNumbers", v)}
          />
        </div>
      )}
    </>
  );
}
