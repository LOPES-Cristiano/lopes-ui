import {
  AlertTriangle,
  Braces,
  CheckCircle2,
  FileCode2,
  Heading1,
  Heading2,
  Heading3,
  Info,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  ScissorsLineDashed,
  Sparkles,
  SquareCheck,
  Table as TableIcon,
} from "lucide-react";
import type { RichTextSnippet, RichTextVariable, SlashItem } from "./types";

export function buildSlashItems(
  hasPageBreak: boolean,
  variables?: RichTextVariable[],
  snippets?: RichTextSnippet[]
): SlashItem[] {
  const base: SlashItem[] = [
    {
      id: "p",
      title: "Texto / Parágrafo",
      description: "Bloco de texto padrão",
      category: "Básico",
      keywords: ["texto", "paragrafo", "p"],
      icon: Pilcrow,
      action: (ed) => ed.chain().focus().setParagraph().run(),
    },
    {
      id: "h1",
      title: "Título 1",
      description: "Cabeçalho principal de seção",
      category: "Básico",
      keywords: ["h1", "titulo", "heading", "cabecalho"],
      icon: Heading1,
      action: (ed) => ed.chain().focus().toggleHeading({ level: 1 }).run(),
    },
    {
      id: "h2",
      title: "Título 2",
      description: "Subtítulo intermediário",
      category: "Básico",
      keywords: ["h2", "subtitulo", "heading"],
      icon: Heading2,
      action: (ed) => ed.chain().focus().toggleHeading({ level: 2 }).run(),
    },
    {
      id: "h3",
      title: "Título 3",
      description: "Subseção compacta",
      category: "Básico",
      keywords: ["h3", "subsecao", "heading"],
      icon: Heading3,
      action: (ed) => ed.chain().focus().toggleHeading({ level: 3 }).run(),
    },
    {
      id: "bullet",
      title: "Lista com Marcadores",
      description: "Itens simples não ordenados",
      category: "Listas",
      keywords: ["lista", "marcadores", "ul", "bullet"],
      icon: List,
      action: (ed) => ed.chain().focus().toggleBulletList().run(),
    },
    {
      id: "ordered",
      title: "Lista Numerada",
      description: "Sequência ordenada 1, 2, 3...",
      category: "Listas",
      keywords: ["numerada", "ordenada", "ol", "passos"],
      icon: ListOrdered,
      action: (ed) => ed.chain().focus().toggleOrderedList().run(),
    },
    {
      id: "task",
      title: "Lista de Tarefas (Checklist)",
      description: "Itens marcáveis com caixa de seleção",
      category: "Listas",
      keywords: ["checklist", "tarefa", "todo", "check"],
      icon: SquareCheck,
      action: (ed) => ed.chain().focus().toggleTaskList().run(),
    },
    {
      id: "callout-info",
      title: "Destaque Informativo",
      description: "Caixa de observação azul no documento",
      category: "Blocos Ricos",
      keywords: ["callout", "info", "nota", "destaque", "alerta"],
      icon: Info,
      action: (ed) =>
        ed
          .chain()
          .focus()
          .insertContent({
            type: "callout",
            attrs: { type: "info" },
            content: [{ type: "paragraph" }],
          })
          .run(),
    },
    {
      id: "callout-warning",
      title: "Destaque de Atenção",
      description: "Aviso importante em âmbar",
      category: "Blocos Ricos",
      keywords: ["aviso", "atencao", "warning", "cuidado"],
      icon: AlertTriangle,
      action: (ed) =>
        ed
          .chain()
          .focus()
          .insertContent({
            type: "callout",
            attrs: { type: "warning" },
            content: [{ type: "paragraph" }],
          })
          .run(),
    },
    {
      id: "callout-success",
      title: "Destaque de Confirmação",
      description: "Bloco positivo / aprovado em verde",
      category: "Blocos Ricos",
      keywords: ["sucesso", "aprovado", "ok", "confirmacao"],
      icon: CheckCircle2,
      action: (ed) =>
        ed
          .chain()
          .focus()
          .insertContent({
            type: "callout",
            attrs: { type: "success" },
            content: [{ type: "paragraph" }],
          })
          .run(),
    },
    {
      id: "quote",
      title: "Citação",
      description: "Bloco de citação com barra lateral",
      category: "Blocos Ricos",
      keywords: ["citacao", "quote", "blockquote"],
      icon: Quote,
      action: (ed) => ed.chain().focus().toggleBlockquote().run(),
    },
    {
      id: "codeblock",
      title: "Bloco de Código",
      description: "Trecho monoespaçado formatado",
      category: "Blocos Ricos",
      keywords: ["codigo", "code", "pre", "json", "sql"],
      icon: FileCode2,
      action: (ed) => ed.chain().focus().toggleCodeBlock().run(),
    },
    {
      id: "table",
      title: "Tabela 3×3",
      description: "Grade estruturada com cabeçalho",
      category: "Blocos Ricos",
      keywords: ["tabela", "table", "grade", "planilha"],
      icon: TableIcon,
      action: (ed) =>
        ed.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
    },
    {
      id: "divider",
      title: "Linha Divisória",
      description: "Separador horizontal de seção",
      category: "Blocos Ricos",
      keywords: ["divisor", "linha", "hr", "separador"],
      icon: Minus,
      action: (ed) => ed.chain().focus().setHorizontalRule().run(),
    },
  ];

  if (hasPageBreak) {
    base.push({
      id: "pagebreak",
      title: "Quebra de Página",
      description: "Inicia nova folha na impressão / PDF",
      category: "Documento",
      keywords: ["quebra", "pagina", "impressao", "a4", "pagebreak"],
      icon: ScissorsLineDashed,
      action: (ed) =>
        ed
          .chain()
          .focus()
          .insertContent([{ type: "pageBreak" }, { type: "paragraph" }])
          .run(),
    });
  }

  if (snippets && snippets.length > 0) {
    for (const snip of snippets.slice(0, 8)) {
      base.push({
        id: `snip-${snip.id}`,
        title: snip.title,
        description: snip.description ?? "Inserir modelo/cláusula",
        category: snip.category ?? "Modelos",
        keywords: ["modelo", "clausula", "template", snip.title.toLowerCase()],
        icon: Sparkles,
        action: (ed) => ed.chain().focus().insertContent(snip.html).run(),
      });
    }
  }

  if (variables && variables.length > 0) {
    for (const v of variables.slice(0, 8)) {
      base.push({
        id: `var-${v.key}`,
        title: `{{${v.key}}}`,
        description: v.label,
        category: "Variáveis",
        keywords: ["variavel", "campo", v.key.toLowerCase(), v.label.toLowerCase()],
        icon: Braces,
        action: (ed) =>
          ed
            .chain()
            .focus()
            .insertContent([
              { type: "mergeTag", attrs: { key: v.key, label: v.label } },
              { type: "text", text: " " },
            ])
            .run(),
      });
    }
  }

  return base;
}
