import type { UIArtboardPresetId, UIComponentType } from "./types";

export interface EasyBlockItem {
  type: UIComponentType;
  friendlyName: string;
  shortHint: string;
  iconName: string;
  accent: "indigo" | "emerald" | "amber" | "sky" | "violet" | "rose" | "teal";
  group: "basico" | "formulario" | "dados" | "menus";
}

export interface EasyBlockGroup {
  id: EasyBlockItem["group"];
  title: string;
  subtitle: string;
}

export const EASY_BLOCK_GROUPS: EasyBlockGroup[] = [
  { id: "basico", title: "Básico", subtitle: "Caixas, textos e botões" },
  { id: "formulario", title: "Campos", subtitle: "Para o usuário preencher" },
  { id: "dados", title: "Números & Listas", subtitle: "Tabelas, gráficos e indicadores" },
  { id: "menus", title: "Menus & Avisos", subtitle: "Cabeçalhos, abas e alertas" },
];

export const EASY_BLOCKS: EasyBlockItem[] = [
  // Básico
  {
    type: "container_panel",
    friendlyName: "Caixa / Fundo",
    shortHint: "Agrupe outros blocos dentro",
    iconName: "Square",
    accent: "indigo",
    group: "basico",
  },
  {
    type: "card",
    friendlyName: "Cartão",
    shortHint: "Bloco com título e conteúdo",
    iconName: "LayoutTemplate",
    accent: "indigo",
    group: "basico",
  },
  {
    type: "typography",
    friendlyName: "Título / Texto",
    shortHint: "Escreva títulos ou parágrafos",
    iconName: "Heading",
    accent: "violet",
    group: "basico",
  },
  {
    type: "button",
    friendlyName: "Botão",
    shortHint: "Ação clicável (Salvar, Enviar)",
    iconName: "MousePointerClick",
    accent: "indigo",
    group: "basico",
  },
  {
    type: "badge",
    friendlyName: "Etiqueta",
    shortHint: "Selo de status ou categoria",
    iconName: "Tag",
    accent: "emerald",
    group: "basico",
  },
  {
    type: "separator",
    friendlyName: "Linha Divisória",
    shortHint: "Separa áreas da tela",
    iconName: "Minus",
    accent: "sky",
    group: "basico",
  },

  // Formulário / Campos
  {
    type: "text_field",
    friendlyName: "Campo de Texto",
    shortHint: "Nome, e-mail, endereço...",
    iconName: "Type",
    accent: "sky",
    group: "formulario",
  },
  {
    type: "select_field",
    friendlyName: "Lista de Opções",
    shortHint: "Menu para escolher uma opção",
    iconName: "ListChecks",
    accent: "sky",
    group: "formulario",
  },
  {
    type: "textarea_field",
    friendlyName: "Texto Longo",
    shortHint: "Observações ou comentários",
    iconName: "FileText",
    accent: "sky",
    group: "formulario",
  },
  {
    type: "date_picker_field",
    friendlyName: "Data",
    shortHint: "Calendário para escolher dia",
    iconName: "Calendar",
    accent: "teal",
    group: "formulario",
  },
  {
    type: "checkbox_field",
    friendlyName: "Caixa de Marcar",
    shortHint: "Opção de sim ou não",
    iconName: "CheckSquare",
    accent: "emerald",
    group: "formulario",
  },
  {
    type: "switch_field",
    friendlyName: "Interruptor",
    shortHint: "Ligar ou desligar algo",
    iconName: "ToggleLeft",
    accent: "emerald",
    group: "formulario",
  },

  // Dados & Números
  {
    type: "stat_card",
    friendlyName: "Número / KPI",
    shortHint: "Mostre um valor em destaque",
    iconName: "TrendingUp",
    accent: "emerald",
    group: "dados",
  },
  {
    type: "chart",
    friendlyName: "Gráfico",
    shortHint: "Barras, linhas ou pizza",
    iconName: "BarChart3",
    accent: "violet",
    group: "dados",
  },
  {
    type: "table",
    friendlyName: "Tabela",
    shortHint: "Lista organizada em colunas",
    iconName: "Table2",
    accent: "sky",
    group: "dados",
  },
  {
    type: "progress",
    friendlyName: "Barra de Progresso",
    shortHint: "Mostre porcentagem ou meta",
    iconName: "Gauge",
    accent: "amber",
    group: "dados",
  },

  // Menus & Avisos
  {
    type: "page_header",
    friendlyName: "Cabeçalho",
    shortHint: "Título principal da página",
    iconName: "LayoutDashboard",
    accent: "indigo",
    group: "menus",
  },
  {
    type: "tabs",
    friendlyName: "Abas",
    shortHint: "Divida a tela em seções",
    iconName: "Layers",
    accent: "violet",
    group: "menus",
  },
  {
    type: "alert",
    friendlyName: "Aviso / Alerta",
    shortHint: "Mensagem importante na tela",
    iconName: "AlertTriangle",
    accent: "amber",
    group: "menus",
  },
  {
    type: "avatar",
    friendlyName: "Foto / Perfil",
    shortHint: "Ícone ou foto de pessoa",
    iconName: "User",
    accent: "rose",
    group: "menus",
  },
];

export interface PaintDrawTool {
  type: UIComponentType;
  label: string;
  hint: string;
  iconName: string;
}

/**
 * Ferramentas rápidas estilo Paint: clique na ferramenta e desenhe o retângulo
 * diretamente na tela (ou dê um clique rápido para colocar no tamanho padrão).
 */
export const PAINT_DRAW_TOOLS: PaintDrawTool[] = [
  {
    type: "container_panel",
    label: "Caixa",
    hint: "Desenhar uma caixa ou área de fundo",
    iconName: "Square",
  },
  {
    type: "card",
    label: "Cartão",
    hint: "Desenhar um cartão com título",
    iconName: "LayoutTemplate",
  },
  {
    type: "typography",
    label: "Texto",
    hint: "Desenhar um título ou texto",
    iconName: "Heading",
  },
  {
    type: "button",
    label: "Botão",
    hint: "Desenhar um botão clicável",
    iconName: "MousePointerClick",
  },
  {
    type: "text_field",
    label: "Campo",
    hint: "Desenhar um campo para digitar",
    iconName: "Type",
  },
  {
    type: "stat_card",
    label: "Número",
    hint: "Desenhar um cartão de número/KPI",
    iconName: "TrendingUp",
  },
  {
    type: "table",
    label: "Tabela",
    hint: "Desenhar uma tabela de dados",
    iconName: "Table2",
  },
  {
    type: "chart",
    label: "Gráfico",
    hint: "Desenhar um gráfico visual",
    iconName: "BarChart3",
  },
  {
    type: "alert",
    label: "Aviso",
    hint: "Desenhar uma caixa de aviso",
    iconName: "AlertTriangle",
  },
];

export interface PaintColorSwatch {
  label: string;
  value: string;
  previewCls: string;
}

export const PAINT_BG_SWATCHES: PaintColorSwatch[] = [
  { label: "Sem fundo", value: "", previewCls: "bg-white dark:bg-zinc-900 border-dashed" },
  { label: "Branco", value: "#ffffff", previewCls: "bg-white" },
  { label: "Cinza suave", value: "#f4f4f5", previewCls: "bg-zinc-100" },
  { label: "Azul claro", value: "#eef2ff", previewCls: "bg-indigo-50" },
  { label: "Verde claro", value: "#ecfdf5", previewCls: "bg-emerald-50" },
  { label: "Amarelo claro", value: "#fffbeb", previewCls: "bg-amber-50" },
  { label: "Rosa claro", value: "#fff1f2", previewCls: "bg-rose-50" },
  { label: "Escuro", value: "#18181b", previewCls: "bg-zinc-900" },
];

export const PAINT_BORDER_SWATCHES: PaintColorSwatch[] = [
  { label: "Padrão", value: "", previewCls: "bg-zinc-200 dark:bg-zinc-700" },
  { label: "Cinza", value: "#d4d4d8", previewCls: "bg-zinc-300" },
  { label: "Azul", value: "#6366f1", previewCls: "bg-indigo-500" },
  { label: "Verde", value: "#10b981", previewCls: "bg-emerald-500" },
  { label: "Amarelo", value: "#f59e0b", previewCls: "bg-amber-500" },
  { label: "Vermelho", value: "#f43f5e", previewCls: "bg-rose-500" },
  { label: "Escuro", value: "#27272a", previewCls: "bg-zinc-800" },
];

export const EASY_DEVICE_PRESETS: {
  id: UIArtboardPresetId;
  label: string;
  shortDesc: string;
  width: number;
  height: number;
}[] = [
  { id: "desktop_erp", label: "Computador", shortDesc: "Tela larga", width: 1280, height: 820 },
  { id: "laptop", label: "Notebook", shortDesc: "Tela média", width: 1024, height: 740 },
  { id: "tablet", label: "Tablet", shortDesc: "iPad / Tablet", width: 768, height: 1024 },
  { id: "mobile", label: "Celular", shortDesc: "Smartphone", width: 390, height: 844 },
];
