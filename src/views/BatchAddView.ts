import { itemController } from '../controllers/ItemController';
import { codePanelView } from './CodePanelView';

interface ParsedItem {
  name: string;
  imageUrl: string;
  description: string;
}

export class BatchAddView {
  private overlay: HTMLElement | null = null;
  private onComplete: (() => void) | null = null;
  private supersetId: string = '';

  show(supersetId: string, onComplete: () => void): void {
    this.supersetId = supersetId;
    this.onComplete = onComplete;

    codePanelView.showExample('batchAdd');

    this.overlay = document.createElement('div');
    this.overlay.className = 'modal-overlay';
    this.overlay.innerHTML = `
      <div class="modal" style="max-width: 600px;">
        <h3 class="modal-title">Batch Add Items</h3>

        <div class="tabs">
          <div class="tab active" data-format="csv">CSV Format</div>
          <div class="tab" data-format="json">JSON Format</div>
        </div>

        <div id="format-help" class="format-help" style="margin-bottom: 1rem; font-size: 0.85rem; color: var(--text-muted);">
          Enter one item per line: <code>name,imageUrl,description</code>
        </div>

        <div class="form-group">
          <label class="form-label" for="batch-input">Items</label>
          <textarea class="form-textarea" id="batch-input" rows="8" placeholder="Leonardo,https://example.com/leo.png,The leader
Michelangelo,https://example.com/mikey.png,The party dude
Donatello,https://example.com/donnie.png,The tech expert
Raphael,https://example.com/raph.png,The tough one"></textarea>
        </div>

        <div id="preview-section" class="preview-section" style="display: none;">
          <div class="preview-title">Preview (<span id="preview-count">0</span> items)</div>
          <ul class="preview-list" id="preview-list"></ul>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-secondary" id="cancel-batch">Cancel</button>
          <button type="button" class="btn btn-secondary" id="preview-batch">Preview</button>
          <button type="button" class="btn btn-success" id="save-batch" disabled>Add Items</button>
        </div>
      </div>
    `;

    document.body.appendChild(this.overlay);
    this.attachEventListeners();

    (document.getElementById('batch-input') as HTMLTextAreaElement).focus();
  }

  private attachEventListeners(): void {
    if (!this.overlay) return;

    // Tab switching
    this.overlay.querySelectorAll('.tab').forEach(tab => {
      tab.addEventListener('click', () => {
        this.overlay!.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.updateFormatHelp((tab as HTMLElement).getAttribute('data-format')!);
      });
    });

    // Cancel button
    document.getElementById('cancel-batch')?.addEventListener('click', () => this.close());

    // Click outside to close
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });

    // Preview button
    document.getElementById('preview-batch')?.addEventListener('click', () => this.showPreview());

    // Save button
    document.getElementById('save-batch')?.addEventListener('click', () => this.saveItems());

    // Auto-preview on input change
    document.getElementById('batch-input')?.addEventListener('input', () => {
      document.getElementById('preview-section')!.style.display = 'none';
      (document.getElementById('save-batch') as HTMLButtonElement).disabled = true;
    });
  }

  private updateFormatHelp(format: string): void {
    const helpElement = document.getElementById('format-help')!;
    const inputElement = document.getElementById('batch-input') as HTMLTextAreaElement;

    if (format === 'csv') {
      helpElement.innerHTML = 'Enter one item per line: <code>name,imageUrl,description</code>';
      inputElement.placeholder = `Leonardo,https://example.com/leo.png,The leader
Michelangelo,https://example.com/mikey.png,The party dude
Donatello,https://example.com/donnie.png,The tech expert
Raphael,https://example.com/raph.png,The tough one`;
    } else {
      helpElement.innerHTML = 'Enter a JSON array of items with <code>name</code>, <code>imageUrl</code>, and <code>description</code>';
      inputElement.placeholder = `[
  {"name": "Leonardo", "imageUrl": "https://example.com/leo.png", "description": "The leader"},
  {"name": "Michelangelo", "imageUrl": "https://example.com/mikey.png", "description": "The party dude"}
]`;
    }
  }

  private showPreview(): void {
    const input = (document.getElementById('batch-input') as HTMLTextAreaElement).value;
    const activeTab = this.overlay!.querySelector('.tab.active') as HTMLElement;
    const format = activeTab.getAttribute('data-format')!;

    const items = this.parseInput(input, format);

    const previewSection = document.getElementById('preview-section')!;
    const previewList = document.getElementById('preview-list')!;
    const previewCount = document.getElementById('preview-count')!;
    const saveBtn = document.getElementById('save-batch') as HTMLButtonElement;

    if (items.length === 0) {
      previewSection.style.display = 'block';
      previewCount.textContent = '0';
      previewList.innerHTML = '<li class="preview-item" style="color: var(--danger-color);">No valid items found. Check your format.</li>';
      saveBtn.disabled = true;
      return;
    }

    previewCount.textContent = items.length.toString();

    let listHtml = '';
    for (const item of items) {
      listHtml += `
        <li class="preview-item">
          <div class="preview-item-name">${this.escapeHtml(item.name)}</div>
          ${item.imageUrl ? `<div class="preview-item-url">${this.escapeHtml(item.imageUrl)}</div>` : ''}
          ${item.description ? `<div style="font-size: 0.85rem; color: var(--text-muted);">${this.escapeHtml(item.description)}</div>` : ''}
        </li>
      `;
    }

    previewList.innerHTML = listHtml;
    previewSection.style.display = 'block';
    saveBtn.disabled = false;
  }

  private parseInput(input: string, format: string): ParsedItem[] {
    if (format === 'json') {
      return this.parseJson(input);
    } else {
      return this.parseCsv(input);
    }
  }

  private parseCsv(input: string): ParsedItem[] {
    const lines = input.trim().split('\n');
    const items: ParsedItem[] = [];

    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine) continue;

      // Split by comma, but handle potential commas in description
      const parts = trimmedLine.split(',');
      const name = parts[0]?.trim();

      if (name) {
        items.push({
          name,
          imageUrl: parts[1]?.trim() || '',
          description: parts.slice(2).join(',').trim() || '',
        });
      }
    }

    return items;
  }

  private parseJson(input: string): ParsedItem[] {
    try {
      const parsed = JSON.parse(input);

      if (!Array.isArray(parsed)) {
        return [];
      }

      const items: ParsedItem[] = [];

      for (const item of parsed) {
        if (item && typeof item === 'object' && item.name) {
          items.push({
            name: String(item.name).trim(),
            imageUrl: item.imageUrl ? String(item.imageUrl).trim() : '',
            description: item.description ? String(item.description).trim() : '',
          });
        }
      }

      return items;
    } catch {
      return [];
    }
  }

  private saveItems(): void {
    const input = (document.getElementById('batch-input') as HTMLTextAreaElement).value;
    const activeTab = this.overlay!.querySelector('.tab.active') as HTMLElement;
    const format = activeTab.getAttribute('data-format')!;

    const items = this.parseInput(input, format);

    if (items.length > 0) {
      itemController.addItems(this.supersetId, items);
    }

    this.close();
    if (this.onComplete) {
      this.onComplete();
    }
  }

  private close(): void {
    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
    codePanelView.showMultipleExamples(['supersetView', 'itemCrud']);
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

export const batchAddView = new BatchAddView();
