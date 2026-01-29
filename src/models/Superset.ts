import { SupersetItem } from './SupersetItem';

export interface Superset {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  createdAt: Date;
  items: SupersetItem[];
}

export function createSuperset(name: string, description: string = '', imageUrl: string = ''): Superset {
  return {
    id: crypto.randomUUID(),
    name,
    description,
    imageUrl,
    createdAt: new Date(),
    items: [],
  };
}
