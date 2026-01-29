import { SupersetItem } from '../models/SupersetItem';
import { supersetController } from '../controllers/SupersetController';
import { itemController } from '../controllers/ItemController';
import { codePanelView } from './CodePanelView';
import { batchAddView } from './BatchAddView';

export class SupersetView {
  private container: HTMLElement;
  private currentItems: SupersetItem[] = [];

  constructor() {
    this.container = document.getElementById('content')!;
  }

  render(supersetId: string): void {
    const superset = supersetController.getSuperset(supersetId);

    if (!superset) {
      this.renderNotFound();
      return;
    }

    this.currentItems = superset.items;
    codePanelView.showMultipleExamples(['supersetView', 'itemCrud']);

    let html = `
      <a href="#/" class="back-link">&larr; Back to Supersets</a>
      <div class="page-header">
        <div>
          <h2 class="page-title">${this.escapeHtml(superset.name)}</h2>
          <p class="card-description">${this.escapeHtml(superset.description) || 'No description'}</p>
        </div>
        <div class="btn-group">
          <button class="btn btn-primary" id="add-item-btn">+ Add Item</button>
          <button class="btn btn-secondary" id="batch-add-btn">Batch Add</button>
        </div>
      </div>
    `;

    if (superset.items.length === 0) {
      html += this.renderEmptyState();
    } else {
      html += this.renderItemGrid(superset.items);
    }

    this.container.innerHTML = html;
    this.attachEventListeners(supersetId);
  }

  private renderItemGrid(items: SupersetItem[]): string {
    let html = '<div class="item-grid">';

    for (const item of items) {
      html += this.renderItemCard(item);
    }

    html += '</div>';
    return html;
  }

  private renderItemCard(item: SupersetItem): string {
    const imageHtml = item.imageUrl
      ? `<img src="${this.escapeHtml(item.imageUrl)}" alt="${this.escapeHtml(item.name)}" class="item-image" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
         <div class="item-placeholder" style="display: none;">?</div>`
      : '<div class="item-placeholder">?</div>';

    // Render relationships if any exist
    const relationships = item.relationships || [];
    let relationshipsHtml = '';
    if (relationships.length > 0) {
      const relLinks = relationships.map(rel => {
        const targetItem = this.currentItems.find(i => i.id === rel.targetItemId);
        if (targetItem) {
          return `<span class="relationship-tag" title="${this.escapeHtml(rel.type)}">${this.escapeHtml(rel.type)}: ${this.escapeHtml(targetItem.name)}</span>`;
        }
        return '';
      }).filter(Boolean).join('');

      if (relLinks) {
        relationshipsHtml = `<div class="item-relationships">${relLinks}</div>`;
      }
    }

    return `
      <div class="item-card" data-item-id="${item.id}">
        ${imageHtml}
        <div class="item-content">
          <div class="item-name">${this.escapeHtml(item.name)}</div>
          <div class="item-description">${this.escapeHtml(item.description) || 'No description'}</div>
          ${relationshipsHtml}
          <div class="item-actions">
            <button class="btn btn-sm btn-secondary edit-item-btn" data-id="${item.id}">Edit</button>
            <button class="btn btn-sm btn-primary relations-btn" data-id="${item.id}">Links</button>
            <button class="btn btn-sm btn-danger delete-item-btn" data-id="${item.id}">Delete</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderEmptyState(): string {
    return `
      <div class="empty-state">
        <div class="empty-state-icon">📦</div>
        <p class="empty-state-text">No items in this superset yet.</p>
        <p>Add items individually or use batch add!</p>
      </div>
    `;
  }

  private renderNotFound(): void {
    this.container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔍</div>
        <p class="empty-state-text">Superset not found</p>
        <a href="#/" class="btn btn-primary">Go Home</a>
      </div>
    `;
  }

  private attachEventListeners(supersetId: string): void {
    // Add item button
    document.getElementById('add-item-btn')?.addEventListener('click', () => {
      this.showAddItemModal(supersetId);
    });

    // Batch add button
    document.getElementById('batch-add-btn')?.addEventListener('click', () => {
      batchAddView.show(supersetId, () => this.render(supersetId));
    });

    // Edit item buttons
    this.container.querySelectorAll('.edit-item-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = (btn as HTMLElement).getAttribute('data-id');
        if (itemId) {
          this.showEditItemModal(supersetId, itemId);
        }
      });
    });

    // Delete item buttons
    this.container.querySelectorAll('.delete-item-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = (btn as HTMLElement).getAttribute('data-id');
        if (itemId) {
          this.confirmDeleteItem(supersetId, itemId);
        }
      });
    });

    // Relationships buttons
    this.container.querySelectorAll('.relations-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const itemId = (btn as HTMLElement).getAttribute('data-id');
        if (itemId) {
          this.showRelationshipsModal(supersetId, itemId);
        }
      });
    });
  }

  private showAddItemModal(supersetId: string): void {
    codePanelView.showExample('itemCrud');

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <h3 class="modal-title">Add New Item</h3>
        <form id="add-item-form">
          <div class="form-group">
            <label class="form-label" for="item-name">Name</label>
            <input type="text" class="form-input" id="item-name" required placeholder="e.g., Leonardo">
          </div>
          <div class="form-group">
            <label class="form-label" for="item-image">Image URL</label>
            <input type="url" class="form-input" id="item-image" placeholder="https://example.com/image.png">
          </div>
          <div class="form-group">
            <label class="form-label" for="item-description">Description</label>
            <textarea class="form-input" id="item-description" rows="3" placeholder="Describe this item..."></textarea>
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" id="cancel-add-item">Cancel</button>
            <button type="submit" class="btn btn-success">Add Item</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(overlay);

    const form = document.getElementById('add-item-form')!;
    const cancelBtn = document.getElementById('cancel-add-item')!;

    const closeModal = () => {
      overlay.remove();
      codePanelView.showMultipleExamples(['supersetView', 'itemCrud']);
    };

    cancelBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('item-name') as HTMLInputElement).value;
      const imageUrl = (document.getElementById('item-image') as HTMLInputElement).value;
      const description = (document.getElementById('item-description') as HTMLTextAreaElement).value;

      itemController.addItem(supersetId, name, imageUrl, description);
      overlay.remove();
      this.render(supersetId);
    });

    (document.getElementById('item-name') as HTMLInputElement).focus();
  }

  private showEditItemModal(supersetId: string, itemId: string): void {
    const item = itemController.getItem(supersetId, itemId);
    if (!item) return;

    codePanelView.showExample('updateSuperset');

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <h3 class="modal-title">Edit Item</h3>
        <form id="edit-item-form">
          <div class="form-group">
            <label class="form-label" for="edit-item-name">Name</label>
            <input type="text" class="form-input" id="edit-item-name" required value="${this.escapeHtml(item.name)}">
          </div>
          <div class="form-group">
            <label class="form-label" for="edit-item-image">Image URL</label>
            <input type="url" class="form-input" id="edit-item-image" value="${this.escapeHtml(item.imageUrl)}">
          </div>
          <div class="form-group">
            <label class="form-label" for="edit-item-description">Description</label>
            <textarea class="form-input" id="edit-item-description" rows="3">${this.escapeHtml(item.description)}</textarea>
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" id="cancel-edit-item">Cancel</button>
            <button type="submit" class="btn btn-success">Save</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(overlay);

    const form = document.getElementById('edit-item-form')!;
    const cancelBtn = document.getElementById('cancel-edit-item')!;

    const closeModal = () => {
      overlay.remove();
      codePanelView.showMultipleExamples(['supersetView', 'itemCrud']);
    };

    cancelBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('edit-item-name') as HTMLInputElement).value;
      const imageUrl = (document.getElementById('edit-item-image') as HTMLInputElement).value;
      const description = (document.getElementById('edit-item-description') as HTMLTextAreaElement).value;

      itemController.updateItem(supersetId, itemId, { name, imageUrl, description });
      overlay.remove();
      this.render(supersetId);
    });
  }

  private confirmDeleteItem(supersetId: string, itemId: string): void {
    const item = itemController.getItem(supersetId, itemId);
    if (!item) return;

    codePanelView.showExample('deleteSuperset');

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <h3 class="modal-title">Delete Item</h3>
        <p>Are you sure you want to delete "${this.escapeHtml(item.name)}"?</p>
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" id="cancel-delete-item">Cancel</button>
          <button type="button" class="btn btn-danger" id="confirm-delete-item">Delete</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const closeModal = () => {
      overlay.remove();
      codePanelView.showMultipleExamples(['supersetView', 'itemCrud']);
    };

    document.getElementById('cancel-delete-item')!.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    document.getElementById('confirm-delete-item')!.addEventListener('click', () => {
      itemController.deleteItem(supersetId, itemId);
      overlay.remove();
      this.render(supersetId);
    });
  }

  private showRelationshipsModal(supersetId: string, itemId: string): void {
    const item = itemController.getItem(supersetId, itemId);
    const superset = supersetController.getSuperset(supersetId);
    if (!item || !superset) return;

    const otherItems = superset.items.filter(i => i.id !== itemId);

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    const renderRelationshipsList = () => {
      const currentRelationships = item.relationships || [];
      if (currentRelationships.length === 0) {
        return '<p class="text-muted">No relationships yet.</p>';
      }

      return currentRelationships.map(rel => {
        const targetItem = superset.items.find(i => i.id === rel.targetItemId);
        if (!targetItem) return '';
        return `
          <div class="relationship-row">
            <span><strong>${this.escapeHtml(rel.type)}</strong>: ${this.escapeHtml(targetItem.name)}</span>
            <button class="btn btn-sm btn-danger remove-rel-btn" data-target="${rel.targetItemId}" data-type="${this.escapeHtml(rel.type)}">Remove</button>
          </div>
        `;
      }).join('');
    };

    const otherItemsOptions = otherItems.map(i =>
      `<option value="${i.id}">${this.escapeHtml(i.name)}</option>`
    ).join('');

    overlay.innerHTML = `
      <div class="modal" style="max-width: 500px;">
        <h3 class="modal-title">Relationships for ${this.escapeHtml(item.name)}</h3>

        <div class="relationships-list" id="relationships-list">
          ${renderRelationshipsList()}
        </div>

        ${otherItems.length > 0 ? `
          <div class="add-relationship-form" style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
            <h4 style="margin-bottom: 0.5rem;">Add Relationship</h4>
            <div class="form-group">
              <label class="form-label" for="rel-type">Relationship Type</label>
              <input type="text" class="form-input" id="rel-type" placeholder="e.g., sibling of, mentor to, member of">
            </div>
            <div class="form-group">
              <label class="form-label" for="rel-target">Related Item</label>
              <select class="form-input" id="rel-target">
                <option value="">Select an item...</option>
                ${otherItemsOptions}
              </select>
            </div>
            <button class="btn btn-success" id="add-rel-btn">Add Relationship</button>
          </div>
        ` : '<p class="text-muted" style="margin-top: 1rem;">Add more items to create relationships.</p>'}

        <div class="form-actions" style="margin-top: 1rem;">
          <button type="button" class="btn btn-secondary" id="close-rel-modal">Close</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const closeModal = () => {
      overlay.remove();
      this.render(supersetId);
    };

    document.getElementById('close-rel-modal')!.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    // Add relationship
    document.getElementById('add-rel-btn')?.addEventListener('click', () => {
      const typeInput = document.getElementById('rel-type') as HTMLInputElement;
      const targetSelect = document.getElementById('rel-target') as HTMLSelectElement;

      const type = typeInput.value.trim();
      const targetId = targetSelect.value;

      if (!type || !targetId) {
        alert('Please enter a relationship type and select an item.');
        return;
      }

      itemController.addRelationship(supersetId, itemId, targetId, type);

      // Refresh the item data and re-render the list
      const updatedItem = itemController.getItem(supersetId, itemId);
      if (updatedItem) {
        item.relationships = updatedItem.relationships;
      }

      const listEl = document.getElementById('relationships-list');
      if (listEl) {
        listEl.innerHTML = renderRelationshipsList();
        attachRemoveListeners();
      }

      typeInput.value = '';
      targetSelect.value = '';
    });

    // Remove relationship handlers
    const attachRemoveListeners = () => {
      overlay.querySelectorAll('.remove-rel-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const targetId = (btn as HTMLElement).getAttribute('data-target')!;
          const type = (btn as HTMLElement).getAttribute('data-type')!;

          itemController.removeRelationship(supersetId, itemId, targetId, type);

          // Refresh the item data and re-render the list
          const updatedItem = itemController.getItem(supersetId, itemId);
          if (updatedItem) {
            item.relationships = updatedItem.relationships;
          }

          const listEl = document.getElementById('relationships-list');
          if (listEl) {
            listEl.innerHTML = renderRelationshipsList();
            attachRemoveListeners();
          }
        });
      });
    };

    attachRemoveListeners();
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

export const supersetView = new SupersetView();
