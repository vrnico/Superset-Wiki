import { Superset } from '../models/Superset';
import { supersetController } from '../controllers/SupersetController';
import { router } from '../utils/Router';
import { codePanelView } from './CodePanelView';

export class HomeView {
  private container: HTMLElement;

  constructor() {
    this.container = document.getElementById('content')!;
  }

  render(): void {
    const supersets = supersetController.getAllSupersets();
    codePanelView.showMultipleExamples(['home', 'readSuperset']);

    if (supersets.length === 0) {
      this.renderEmptyState();
      return;
    }

    // Sort supersets by number of items (descending)
    const sortedSupersets = [...supersets].sort((a, b) => b.items.length - a.items.length);

    let html = `
      <div class="page-header">
        <h2 class="page-title">Your Supersets</h2>
      </div>
      <div class="superset-grid">
    `;

    for (const superset of sortedSupersets) {
      html += this.renderSupersetCard(superset);
    }

    html += '</div>';
    this.container.innerHTML = html;

    this.attachEventListeners();
  }

  private renderSupersetCard(superset: Superset): string {
    const itemCount = superset.items.length;
    const itemText = itemCount === 1 ? '1 item' : `${itemCount} items`;
    const dateStr = superset.createdAt.toLocaleDateString();

    const imageHtml = superset.imageUrl
      ? `<img src="${this.escapeHtml(superset.imageUrl)}" alt="${this.escapeHtml(superset.name)}" class="superset-image" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
         <div class="superset-placeholder" style="display: none;">📚</div>`
      : '<div class="superset-placeholder">📚</div>';

    return `
      <div class="card card-clickable card-with-image" data-superset-id="${superset.id}">
        <div class="card-image-container">
          ${imageHtml}
        </div>
        <div class="card-body">
          <h3 class="card-title">${this.escapeHtml(superset.name)}</h3>
          <p class="card-description">${this.escapeHtml(superset.description) || 'No description'}</p>
          <div class="card-meta">
            <span>${itemText}</span> &middot; <span>Created ${dateStr}</span>
          </div>
          <div class="card-actions">
            <button class="btn btn-sm btn-secondary edit-btn" data-id="${superset.id}">Edit</button>
            <button class="btn btn-sm btn-danger delete-btn" data-id="${superset.id}">Delete</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderEmptyState(): void {
    this.container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📚</div>
        <p class="empty-state-text">No supersets yet. Create your first one!</p>
        <button class="btn btn-primary" id="create-first-btn">+ Create Superset</button>
      </div>
    `;

    document.getElementById('create-first-btn')?.addEventListener('click', () => {
      this.showCreateModal();
    });
  }

  private attachEventListeners(): void {
    // Card click to view superset
    this.container.querySelectorAll('.card-clickable').forEach(card => {
      card.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        if (target.classList.contains('btn')) return;

        const id = card.getAttribute('data-superset-id');
        if (id) {
          router.navigate(`/superset/${id}`);
        }
      });
    });

    // Edit buttons
    this.container.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = (btn as HTMLElement).getAttribute('data-id');
        if (id) {
          this.showEditModal(id);
        }
      });
    });

    // Delete buttons
    this.container.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = (btn as HTMLElement).getAttribute('data-id');
        if (id) {
          this.confirmDelete(id);
        }
      });
    });
  }

  showCreateModal(): void {
    codePanelView.showExample('createSuperset');

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <h3 class="modal-title">Create New Superset</h3>
        <form id="create-superset-form">
          <div class="form-group">
            <label class="form-label" for="superset-name">Name</label>
            <input type="text" class="form-input" id="superset-name" required placeholder="e.g., Ninja Turtles">
          </div>
          <div class="form-group">
            <label class="form-label" for="superset-image">Image URL</label>
            <input type="url" class="form-input" id="superset-image" placeholder="https://example.com/image.png">
          </div>
          <div class="form-group">
            <label class="form-label" for="superset-description">Description</label>
            <textarea class="form-input" id="superset-description" rows="3" placeholder="What is this superset about?"></textarea>
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" id="cancel-create">Cancel</button>
            <button type="submit" class="btn btn-success">Create</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(overlay);

    const form = document.getElementById('create-superset-form')!;
    const cancelBtn = document.getElementById('cancel-create')!;

    cancelBtn.addEventListener('click', () => {
      overlay.remove();
      codePanelView.showMultipleExamples(['home', 'readSuperset']);
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.remove();
        codePanelView.showMultipleExamples(['home', 'readSuperset']);
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('superset-name') as HTMLInputElement).value;
      const imageUrl = (document.getElementById('superset-image') as HTMLInputElement).value;
      const description = (document.getElementById('superset-description') as HTMLTextAreaElement).value;

      supersetController.createSuperset(name, description, imageUrl);
      overlay.remove();
      this.render();
    });

    (document.getElementById('superset-name') as HTMLInputElement).focus();
  }

  private showEditModal(id: string): void {
    const superset = supersetController.getSuperset(id);
    if (!superset) return;

    codePanelView.showExample('updateSuperset');

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <h3 class="modal-title">Edit Superset</h3>
        <form id="edit-superset-form">
          <div class="form-group">
            <label class="form-label" for="edit-name">Name</label>
            <input type="text" class="form-input" id="edit-name" required value="${this.escapeHtml(superset.name)}">
          </div>
          <div class="form-group">
            <label class="form-label" for="edit-image">Image URL</label>
            <input type="url" class="form-input" id="edit-image" value="${this.escapeHtml(superset.imageUrl || '')}">
          </div>
          <div class="form-group">
            <label class="form-label" for="edit-description">Description</label>
            <textarea class="form-input" id="edit-description" rows="3">${this.escapeHtml(superset.description)}</textarea>
          </div>
          <div class="form-actions">
            <button type="button" class="btn btn-secondary" id="cancel-edit">Cancel</button>
            <button type="submit" class="btn btn-success">Save</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(overlay);

    const form = document.getElementById('edit-superset-form')!;
    const cancelBtn = document.getElementById('cancel-edit')!;

    cancelBtn.addEventListener('click', () => {
      overlay.remove();
      codePanelView.showMultipleExamples(['home', 'readSuperset']);
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.remove();
        codePanelView.showMultipleExamples(['home', 'readSuperset']);
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('edit-name') as HTMLInputElement).value;
      const imageUrl = (document.getElementById('edit-image') as HTMLInputElement).value;
      const description = (document.getElementById('edit-description') as HTMLTextAreaElement).value;

      supersetController.updateSuperset(id, { name, imageUrl, description });
      overlay.remove();
      this.render();
    });
  }

  private confirmDelete(id: string): void {
    const superset = supersetController.getSuperset(id);
    if (!superset) return;

    codePanelView.showExample('deleteSuperset');

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <h3 class="modal-title">Delete Superset</h3>
        <p>Are you sure you want to delete "${this.escapeHtml(superset.name)}"?</p>
        <p style="color: var(--danger-color); margin-top: 0.5rem;">This will also delete all ${superset.items.length} items.</p>
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" id="cancel-delete">Cancel</button>
          <button type="button" class="btn btn-danger" id="confirm-delete">Delete</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    document.getElementById('cancel-delete')!.addEventListener('click', () => {
      overlay.remove();
      codePanelView.showMultipleExamples(['home', 'readSuperset']);
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.remove();
        codePanelView.showMultipleExamples(['home', 'readSuperset']);
      }
    });

    document.getElementById('confirm-delete')!.addEventListener('click', () => {
      supersetController.deleteSuperset(id);
      overlay.remove();
      this.render();
    });
  }

  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

export const homeView = new HomeView();
