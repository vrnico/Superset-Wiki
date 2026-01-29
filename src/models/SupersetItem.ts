export interface ItemRelationship {
  targetItemId: string;
  type: string; // e.g., "sibling of", "mentor to", "enemy of", "member of"
}

export interface SupersetItem {
  id: string;
  name: string;
  imageUrl: string;
  description: string;
  relationships: ItemRelationship[];
}

export function createSupersetItem(
  name: string,
  imageUrl: string = '',
  description: string = ''
): SupersetItem {
  return {
    id: crypto.randomUUID(),
    name,
    imageUrl,
    description,
    relationships: [],
  };
}
