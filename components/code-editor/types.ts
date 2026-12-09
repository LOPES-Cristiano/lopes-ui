export type CodeEditorLanguage =
  | 'json'
  | 'sql'
  | 'javascript'
  | 'typescript'
  | 'html'
  | 'css'
  | 'yaml'
  | 'markdown'
  | 'xml'
  | 'bash'
  | 'plaintext';

export type CodeEditorVariant = 'default' | 'dark' | 'minimal';

export interface CodeEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  defaultValue?: string;
  language?: CodeEditorLanguage;
  allowLanguageChange?: boolean;
  onLanguageChange?: (language: CodeEditorLanguage) => void;
  variant?: CodeEditorVariant;
  syntaxHighlight?: boolean;
  autoCloseBrackets?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  height?: string | number;
  minHeight?: string | number;
  maxHeight?: string | number;
  className?: string;
  editorClassName?: string;
  title?: string;
  showToolbar?: boolean;
  showStatusBar?: boolean;
  showLineNumbers?: boolean;
  showCopy?: boolean;
  showFormat?: boolean;
  showSearch?: boolean;
  showImportExport?: boolean;
  showFullscreen?: boolean;
  onReset?: () => void;
  onSave?: (code: string) => void;
  onExecute?: (code: string) => void | Promise<void>;
  executeLabel?: string;
  onApply?: () => void;
  applyLabel?: string;
  componentId?: string;
  hideIfDenied?: boolean;
  filename?: string;
}

export interface SyntaxDiagnostic {
  isValid: boolean;
  line?: number;
  column?: number;
  message?: string;
}

export const ALL_LANGUAGES: { value: CodeEditorLanguage; label: string }[] = [
  { value: 'json', label: 'JSON' },
  { value: 'sql', label: 'SQL' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'javascript', label: 'JavaScript' },
  { value: 'html', label: 'HTML' },
  { value: 'xml', label: 'XML' },
  { value: 'css', label: 'CSS' },
  { value: 'yaml', label: 'YAML' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'bash', label: 'Bash' },
  { value: 'plaintext', label: 'Texto' },
];

export const BRACKET_PAIRS: Record<string, string> = {
  '(': ')',
  '[': ']',
  '{': '}',
  '"': '"',
  "'": "'",
  '`': '`',
};

export const LANGUAGE_EXTENSIONS: Record<CodeEditorLanguage, string> = {
  json: 'json',
  sql: 'sql',
  javascript: 'js',
  typescript: 'ts',
  html: 'html',
  xml: 'xml',
  css: 'css',
  yaml: 'yaml',
  markdown: 'md',
  bash: 'sh',
  plaintext: 'txt',
};
