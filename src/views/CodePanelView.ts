import { codeExamples, CodeExampleKey } from '../codeExamples/examples';

export class CodePanelView {
  private container: HTMLElement;

  constructor() {
    this.container = document.getElementById('code-content')!;
  }

  showExample(key: CodeExampleKey): void {
    const example = codeExamples[key];
    this.render(example.title, example.code);
  }

  showMultipleExamples(keys: CodeExampleKey[]): void {
    let html = '';
    for (const key of keys) {
      const example = codeExamples[key];
      html += `
        <div class="code-section">
          <div class="code-section-title">${this.escapeHtml(example.title)}</div>
          <pre>${this.highlightSyntax(example.code)}</pre>
        </div>
      `;
    }
    this.container.innerHTML = html;
  }

  private render(title: string, code: string): void {
    this.container.innerHTML = `
      <div class="code-section">
        <div class="code-section-title">${this.escapeHtml(title)}</div>
        <pre>${this.highlightSyntax(code)}</pre>
      </div>
    `;
  }

  private highlightSyntax(code: string): string {
    let highlighted = this.escapeHtml(code);

    // Highlight comments
    highlighted = highlighted.replace(
      /(\/\/.*$)/gm,
      '<span class="comment">$1</span>'
    );

    // Highlight strings
    highlighted = highlighted.replace(
      /('([^'\\]|\\.)*'|"([^"\\]|\\.)*"|`([^`\\]|\\.)*`)/g,
      '<span class="string">$1</span>'
    );

    // Highlight keywords
    const keywords = [
      'const', 'let', 'var', 'function', 'return', 'if', 'else',
      'for', 'while', 'of', 'in', 'new', 'this', 'class', 'interface',
      'type', 'export', 'import', 'from', 'extends', 'implements',
      'public', 'private', 'protected', 'static', 'async', 'await',
      'try', 'catch', 'throw', 'void', 'null', 'undefined', 'true', 'false'
    ];
    const keywordRegex = new RegExp(`\\b(${keywords.join('|')})\\b`, 'g');
    highlighted = highlighted.replace(
      keywordRegex,
      '<span class="keyword">$1</span>'
    );

    // Highlight function names (word followed by parenthesis)
    highlighted = highlighted.replace(
      /\b([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/g,
      '<span class="function">$1</span>('
    );

    // Highlight types (PascalCase words)
    highlighted = highlighted.replace(
      /:\s*([A-Z][a-zA-Z0-9_]*)/g,
      ': <span class="keyword">$1</span>'
    );

    return highlighted;
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

export const codePanelView = new CodePanelView();
