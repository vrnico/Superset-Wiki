import { SupersetItem, createSupersetItem } from '../models/SupersetItem';
import { storageService } from '../services/StorageService';

export class ItemController {
  addItem(supersetId: string, name: string, imageUrl: string, description: string): SupersetItem | undefined {
    const superset = storageService.getSuperset(supersetId);
    if (!superset) {
      return undefined;
    }

    const item = createSupersetItem(name, imageUrl, description);
    superset.items.push(item);
    storageService.saveSuperset(superset);
    return item;
  }

  addItems(supersetId: string, items: Array<{ name: string; imageUrl: string; description: string }>): SupersetItem[] {
    const superset = storageService.getSuperset(supersetId);
    if (!superset) {
      return [];
    }

    const newItems: SupersetItem[] = [];
    for (const itemData of items) {
      const item = createSupersetItem(itemData.name, itemData.imageUrl, itemData.description);
      newItems.push(item);
      superset.items.push(item);
    }

    storageService.saveSuperset(superset);
    return newItems;
  }

  getItem(supersetId: string, itemId: string): SupersetItem | undefined {
    const superset = storageService.getSuperset(supersetId);
    if (!superset) {
      return undefined;
    }
    return superset.items.find(item => item.id === itemId);
  }

  updateItem(supersetId: string, itemId: string, updates: Partial<Omit<SupersetItem, 'id'>>): SupersetItem | undefined {
    const superset = storageService.getSuperset(supersetId);
    if (!superset) {
      return undefined;
    }

    const item = superset.items.find(i => i.id === itemId);
    if (!item) {
      return undefined;
    }

    if (updates.name !== undefined) {
      item.name = updates.name;
    }
    if (updates.imageUrl !== undefined) {
      item.imageUrl = updates.imageUrl;
    }
    if (updates.description !== undefined) {
      item.description = updates.description;
    }
    if (updates.relationships !== undefined) {
      item.relationships = updates.relationships;
    }

    storageService.saveSuperset(superset);
    return item;
  }

  addRelationship(supersetId: string, itemId: string, targetItemId: string, type: string): boolean {
    const superset = storageService.getSuperset(supersetId);
    if (!superset) return false;

    const item = superset.items.find(i => i.id === itemId);
    if (!item) return false;

    // Initialize relationships array if it doesn't exist (for legacy data)
    if (!item.relationships) {
      item.relationships = [];
    }

    // Check if relationship already exists
    const exists = item.relationships.some(
      r => r.targetItemId === targetItemId && r.type === type
    );
    if (exists) return false;

    item.relationships.push({ targetItemId, type });
    storageService.saveSuperset(superset);
    return true;
  }

  removeRelationship(supersetId: string, itemId: string, targetItemId: string, type: string): boolean {
    const superset = storageService.getSuperset(supersetId);
    if (!superset) return false;

    const item = superset.items.find(i => i.id === itemId);
    if (!item || !item.relationships) return false;

    const initialLength = item.relationships.length;
    item.relationships = item.relationships.filter(
      r => !(r.targetItemId === targetItemId && r.type === type)
    );

    if (item.relationships.length < initialLength) {
      storageService.saveSuperset(superset);
      return true;
    }
    return false;
  }

  getRelatedItems(supersetId: string, itemId: string): Array<{ item: SupersetItem; type: string }> {
    const superset = storageService.getSuperset(supersetId);
    if (!superset) return [];

    const item = superset.items.find(i => i.id === itemId);
    if (!item || !item.relationships) return [];

    const relatedItems: Array<{ item: SupersetItem; type: string }> = [];
    for (const rel of item.relationships) {
      const targetItem = superset.items.find(i => i.id === rel.targetItemId);
      if (targetItem) {
        relatedItems.push({ item: targetItem, type: rel.type });
      }
    }
    return relatedItems;
  }

  deleteItem(supersetId: string, itemId: string): boolean {
    const superset = storageService.getSuperset(supersetId);
    if (!superset) {
      return false;
    }

    const initialLength = superset.items.length;
    superset.items = superset.items.filter(item => item.id !== itemId);

    if (superset.items.length < initialLength) {
      storageService.saveSuperset(superset);
      return true;
    }

    return false;
  }
}

export const itemController = new ItemController();
