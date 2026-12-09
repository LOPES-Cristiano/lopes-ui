import React from 'react';
import type { CodeEditorLanguage, SyntaxDiagnostic } from './types';

// ── Formatador Inteligente ──────────────────────────────────────────────────
export function formatCode(code: string, language: CodeEditorLanguage = 'json'): string {
  if (!code) return '';

  if (language === 'json') {
    try {
      const parsed = JSON.parse(code);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return code;
    }
  }

  if (language === 'sql') {
    const keywords = [
      'SELECT', 'FROM', 'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'CROSS JOIN',
      'JOIN', 'WHERE', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'OFFSET',
      'UNION ALL', 'UNION', 'WITH', 'SET', 'VALUES', 'INSERT INTO', 'UPDATE', 'DELETE FROM',
    ];
    let formatted = code.trim().replace(/\r\n/g, '\n').replace(/\t/g, '  ');
    keywords.forEach((kw) => {
      const regex = new RegExp(`\\b${kw.replace(' ', '\\s+')}\\b`, 'gi');
      formatted = formatted.replace(regex, kw);
    });
    return formatted;
  }

  return code;
}

// ── Minificador Inteligente ────────────────────────────────────────────────
export function minifyCode(code: string, language: CodeEditorLanguage = 'json'): string {
  if (!code) return '';
  if (language === 'json') {
    try {
      return JSON.stringify(JSON.parse(code));
    } catch {
      return code;
    }
  }
  return code.replace(/\s+/g, ' ').trim();
}

// ── Validador de Sintaxe em Tempo Real ─────────────────────────────────────
export function validateCode(code: string, language: CodeEditorLanguage = 'json'): SyntaxDiagnostic {
  if (!code || !code.trim()) {
    return { isValid: true };
  }

  if (language === 'json') {
    try {
      JSON.parse(code);
      return { isValid: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro de sintaxe JSON';
      let line = 1;
      let column = 1;

      const lineColMatch = msg.match(/line (\d+) column (\d+)/i);
      if (lineColMatch) {
        line = parseInt(lineColMatch[1], 10);
        column = parseInt(lineColMatch[2], 10);
      } else {
        const posMatch = msg.match(/position (\d+)/i);
        if (posMatch) {
          const pos = parseInt(posMatch[1], 10);
          const linesUpToPos = code.substring(0, pos).split('\n');
          line = linesUpToPos.length;
          column = linesUpToPos[linesUpToPos.length - 1].length + 1;
        }
      }

      let friendlyMsg = msg;
      if (msg.includes('Unexpected token')) {
        friendlyMsg = msg.replace('Unexpected token', 'Caractere inesperado');
      } else if (msg.includes('Unexpected end of JSON input')) {
        friendlyMsg = 'Estrutura JSON incompleta (fechamento ausente de chave ou colchete)';
      }

      return {
        isValid: false,
        line,
        column,
        message: friendlyMsg,
      };
    }
  }

  if (language === 'plaintext' || language === 'markdown') {
    return { isValid: true };
  }

  // Validador de pares de delimitadores (ignorando conteúdo dentro de strings básicas)
  const pairs: Record<string, string> = { '(': ')', '{': '}', '[': ']' };
  const closingSet = new Set(Object.values(pairs));
  const stack: { char: string; line: number; col: number }[] = [];
  const lines = code.split('\n');
  let inQuote: string | null = null;

  for (let l = 0; l < lines.length; l++) {
    const curLine = lines[l];
    for (let c = 0; c < curLine.length; c++) {
      const char = curLine[c];
      const prev = c > 0 ? curLine[c - 1] : '';
      if ((char === '"' || char === "'" || char === '`') && prev !== '\\') {
        if (inQuote === char) inQuote = null;
        else if (!inQuote) inQuote = char;
        continue;
      }
      if (inQuote) continue;

      if (pairs[char]) {
        stack.push({ char, line: l + 1, col: c + 1 });
      } else if (closingSet.has(char)) {
        if (stack.length === 0) {
          return {
            isValid: false,
            line: l + 1,
            column: c + 1,
            message: `Caractere de fechamento "${char}" inesperado sem abertura correspondente.`,
          };
        }
        const last = stack.pop()!;
        if (pairs[last.char] !== char) {
          return {
            isValid: false,
            line: l + 1,
            column: c + 1,
            message: `Esperado "${pairs[last.char]}", mas encontrado "${char}".`,
          };
        }
      }
    }
  }

  if (stack.length > 0) {
    const unclosed = stack[stack.length - 1];
    return {
      isValid: false,
      line: unclosed.line,
      column: unclosed.col,
      message: `Delimitador "${unclosed.char}" aberto na linha ${unclosed.line} não foi fechado.`,
    };
  }

  return { isValid: true };
}

// ── Lightweight Zero-Lag Syntax Highlighter ────────────────────────────────

const SQL_KW = new Set([
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'CROSS', 'ON',
  'AS', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL', 'LIKE', 'ILIKE', 'BETWEEN', 'EXISTS',
  'GROUP', 'BY', 'ORDER', 'ASC', 'DESC', 'HAVING', 'LIMIT', 'OFFSET', 'UNION', 'ALL',
  'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'ALTER', 'DROP',
  'TABLE', 'VIEW', 'INDEX', 'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'DISTINCT',
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'COALESCE', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
  'WITH', 'RETURNING', 'TRUE', 'FALSE',
]);

const JS_TS_KW = new Set([
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do',
  'switch', 'case', 'break', 'continue', 'default', 'try', 'catch', 'finally', 'throw',
  'new', 'class', 'extends', 'implements', 'interface', 'type', 'enum', 'import', 'from',
  'export', 'async', 'await', 'typeof', 'instanceof', 'in', 'of', 'void', 'true', 'false',
  'null', 'undefined', 'this', 'super', 'readonly', 'public', 'private', 'protected',
]);

const BASH_KW = new Set([
  'if', 'then', 'else', 'elif', 'fi', 'for', 'in', 'do', 'done', 'case', 'esac',
  'while', 'function', 'export', 'local', 'echo', 'exit', 'return', 'cd', 'npm', 'npx', 'git',
]);

function tokenSpan(key: number, className: string, text: string): React.ReactElement {
  return React.createElement('span', { key, className }, text);
}

export function renderHighlightedCode(
  code: string,
  language: CodeEditorLanguage,
  forceDark: boolean
): React.ReactNode {
  if (!code) return null;
  if (language === 'plaintext') return code;

  const cls = {
    comment: 'text-muted-foreground/75 italic',
    key: forceDark ? 'text-sky-300' : 'text-sky-700 dark:text-sky-300',
    string: forceDark ? 'text-emerald-300' : 'text-emerald-700 dark:text-emerald-300',
    number: forceDark ? 'text-amber-300' : 'text-amber-700 dark:text-amber-300',
    keyword: forceDark
      ? 'text-violet-300 font-semibold'
      : 'text-violet-700 dark:text-violet-300 font-semibold',
    bool: forceDark
      ? 'text-orange-300 font-semibold'
      : 'text-orange-600 dark:text-orange-300 font-semibold',
    tag: forceDark ? 'text-rose-300' : 'text-rose-700 dark:text-rose-300',
    punct: 'text-muted-foreground',
  };

  if (language === 'json') {
    const tokenRe =
      /("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|([{}\[\],:])/g;
    const out: React.ReactNode[] = [];
    let last = 0;
    let m: RegExpExecArray | null;
    let k = 0;
    while ((m = tokenRe.exec(code)) !== null) {
      if (m.index > last) out.push(code.slice(last, m.index));
      if (m[1] !== undefined) {
        if (m[2] !== undefined) {
          out.push(tokenSpan(k++, cls.key, m[1]));
          out.push(tokenSpan(k++, cls.punct, m[2]));
        } else {
          out.push(tokenSpan(k++, cls.string, m[1]));
        }
      } else if (m[3] !== undefined) {
        out.push(tokenSpan(k++, cls.bool, m[3]));
      } else if (m[4] !== undefined) {
        out.push(tokenSpan(k++, cls.number, m[4]));
      } else if (m[5] !== undefined) {
        out.push(tokenSpan(k++, cls.punct, m[5]));
      }
      last = tokenRe.lastIndex;
    }
    if (last < code.length) out.push(code.slice(last));
    return out;
  }

  if (language === 'html' || language === 'xml') {
    const tokenRe = /(<!--[\s\S]*?-->)|(<\/?[a-zA-Z0-9_:-]+|\/>|>)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/g;
    const out: React.ReactNode[] = [];
    let last = 0;
    let m: RegExpExecArray | null;
    let k = 0;
    while ((m = tokenRe.exec(code)) !== null) {
      if (m.index > last) out.push(code.slice(last, m.index));
      if (m[1]) {
        out.push(tokenSpan(k++, cls.comment, m[1]));
      } else if (m[2]) {
        out.push(tokenSpan(k++, cls.tag, m[2]));
      } else if (m[3]) {
        out.push(tokenSpan(k++, cls.string, m[3]));
      }
      last = tokenRe.lastIndex;
    }
    if (last < code.length) out.push(code.slice(last));
    return out;
  }

  // General tokenizer for SQL, JS, TS, CSS, YAML, Bash, Markdown
  const tokenRe =
    /(\/\/[^\n]*|--[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(-?\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;

  while ((m = tokenRe.exec(code)) !== null) {
    if (m.index > last) out.push(code.slice(last, m.index));
    if (m[1] !== undefined) {
      out.push(tokenSpan(k++, cls.comment, m[1]));
    } else if (m[2] !== undefined) {
      out.push(tokenSpan(k++, cls.string, m[2]));
    } else if (m[3] !== undefined) {
      out.push(tokenSpan(k++, cls.number, m[3]));
    } else if (m[4] !== undefined) {
      const word = m[4];
      const isKw =
        language === 'sql'
          ? SQL_KW.has(word.toUpperCase())
          : language === 'bash'
            ? BASH_KW.has(word)
            : JS_TS_KW.has(word);
      if (isKw) {
        out.push(tokenSpan(k++, cls.keyword, word));
      } else {
        out.push(word);
      }
    }
    last = tokenRe.lastIndex;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}
