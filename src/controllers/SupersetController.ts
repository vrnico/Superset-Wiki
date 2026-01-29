import { Superset, createSuperset } from '../models/Superset';
import { storageService } from '../services/StorageService';

export class SupersetController {
  getAllSupersets(): Superset[] {
    return storageService.getAllSupersets();
  }

  getSuperset(id: string): Superset | undefined {
    return storageService.getSuperset(id);
  }

  createSuperset(name: string, description: string, imageUrl: string = ''): Superset {
    const superset = createSuperset(name, description, imageUrl);
    storageService.saveSuperset(superset);
    return superset;
  }

  updateSuperset(id: string, updates: Partial<Pick<Superset, 'name' | 'description' | 'imageUrl'>>): Superset | undefined {
    const superset = storageService.getSuperset(id);
    if (!superset) {
      return undefined;
    }

    if (updates.name !== undefined) {
      superset.name = updates.name;
    }
    if (updates.description !== undefined) {
      superset.description = updates.description;
    }
    if (updates.imageUrl !== undefined) {
      superset.imageUrl = updates.imageUrl;
    }

    storageService.saveSuperset(superset);
    return superset;
  }

  deleteSuperset(id: string): void {
    storageService.deleteSuperset(id);
  }
}

export const supersetController = new SupersetController();
