import { Superset } from '../models/Superset';

const STORAGE_KEY = 'superset-wiki-data';

export class StorageService {
  private static instance: StorageService;

  private constructor() {}

  static getInstance(): StorageService {
    if (!StorageService.instance) {
      StorageService.instance = new StorageService();
    }
    return StorageService.instance;
  }

  getAllSupersets(): Superset[] {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      return [];
    }

    const supersets: Superset[] = JSON.parse(data);
    // Convert date strings back to Date objects
    for (const superset of supersets) {
      superset.createdAt = new Date(superset.createdAt);
    }
    return supersets;
  }

  getSuperset(id: string): Superset | undefined {
    const supersets = this.getAllSupersets();
    return supersets.find(s => s.id === id);
  }

  saveSuperset(superset: Superset): void {
    const supersets = this.getAllSupersets();
    const index = supersets.findIndex(s => s.id === superset.id);

    if (index >= 0) {
      supersets[index] = superset;
    } else {
      supersets.push(superset);
    }

    this.saveAll(supersets);
  }

  deleteSuperset(id: string): void {
    const supersets = this.getAllSupersets();
    const filtered = supersets.filter(s => s.id !== id);
    this.saveAll(filtered);
  }

  private saveAll(supersets: Superset[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(supersets));
  }
}

export const storageService = StorageService.getInstance();
