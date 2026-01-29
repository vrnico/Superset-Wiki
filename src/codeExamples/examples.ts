export interface CodeExample {
  title: string;
  code: string;
}

export const codeExamples = {
  home: {
    title: 'Listing All Supersets',
    code: `// Rendering all supersets using for...of
const supersets = storageService.getAllSupersets();

for (const superset of supersets) {
  this.renderSupersetCard(superset);
}

// Alternative: Using forEach
supersets.forEach((superset) => {
  this.renderSupersetCard(superset);
});

// Alternative: Traditional for loop
for (let i = 0; i < supersets.length; i++) {
  const superset = supersets[i];
  this.renderSupersetCard(superset);
}`,
  },

  supersetView: {
    title: 'Displaying Superset Items',
    code: `// Conditional rendering based on items
if (superset.items.length === 0) {
  this.showEmptyState();
} else {
  this.renderItems(superset.items);
}

// Rendering items with for loop
for (const item of superset.items) {
  this.renderItemCard(item);
}

// Conditional image display
if (item.imageUrl) {
  img.src = item.imageUrl;
} else {
  img.src = '/placeholder.png';
}`,
  },

  createSuperset: {
    title: 'CREATE Operation',
    code: `// Creating a new superset
function createSuperset(
  name: string,
  description: string
): Superset {
  return {
    id: crypto.randomUUID(),
    name,
    description,
    createdAt: new Date(),
    items: [],
  };
}

// Save to storage
const superset = createSuperset(name, desc);
storageService.saveSuperset(superset);`,
  },

  readSuperset: {
    title: 'READ Operation',
    code: `// Read all supersets
function getAllSupersets(): Superset[] {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    return [];
  }
  return JSON.parse(data);
}

// Find a specific superset by ID
function getSuperset(id: string): Superset | undefined {
  const supersets = this.getAllSupersets();
  return supersets.find(s => s.id === id);
}`,
  },

  updateSuperset: {
    title: 'UPDATE Operation',
    code: `// Updating a superset
function updateSuperset(
  id: string,
  updates: Partial<Superset>
): Superset | undefined {
  const superset = storageService.getSuperset(id);

  if (!superset) {
    return undefined;
  }

  // Apply updates using Object.assign
  Object.assign(superset, updates);

  storageService.saveSuperset(superset);
  return superset;
}`,
  },

  deleteSuperset: {
    title: 'DELETE Operation',
    code: `// Deleting a superset
function deleteSuperset(id: string): void {
  const supersets = this.getAllSupersets();

  // Filter out the superset to delete
  const filtered = supersets.filter(s => s.id !== id);

  // Save the filtered array
  this.saveAll(filtered);
}

// Deleting an item from a superset
function deleteItem(superset: Superset, itemId: string): void {
  superset.items = superset.items.filter(
    item => item.id !== itemId
  );
  storageService.saveSuperset(superset);
}`,
  },

  batchAdd: {
    title: 'Batch Add with For Loop',
    code: `// Parsing batch input (CSV format)
// name,imageUrl,description
const lines = input.trim().split('\\n');
const items: SupersetItem[] = [];

for (const line of lines) {
  const [name, imageUrl, description] = line.split(',');

  if (name && name.trim()) {
    items.push({
      id: crypto.randomUUID(),
      name: name.trim(),
      imageUrl: imageUrl?.trim() || '',
      description: description?.trim() || '',
    });
  }
}

// Add all items to superset
for (const item of items) {
  superset.items.push(item);
}

storageService.saveSuperset(superset);`,
  },

  itemCrud: {
    title: 'Item CRUD Operations',
    code: `// CREATE - Add item to superset
function addItem(
  superset: Superset,
  item: SupersetItem
): void {
  superset.items.push(item);
  storage.save(superset);
}

// READ - Find item by ID
function findItem(
  superset: Superset,
  id: string
): SupersetItem | undefined {
  return superset.items.find(item => item.id === id);
}

// UPDATE - Modify item properties
function updateItem(
  superset: Superset,
  id: string,
  updates: Partial<SupersetItem>
): void {
  const item = superset.items.find(i => i.id === id);
  if (item) {
    Object.assign(item, updates);
    storage.save(superset);
  }
}

// DELETE - Remove item from superset
function deleteItem(
  superset: Superset,
  id: string
): void {
  superset.items = superset.items.filter(
    item => item.id !== id
  );
  storage.save(superset);
}`,
  },

  arrayMethods: {
    title: 'Array Methods',
    code: `// find - Get single item by condition
const item = items.find(i => i.id === targetId);

// filter - Get all items matching condition
const filtered = items.filter(i => i.name.includes(query));

// map - Transform array elements
const names = items.map(item => item.name);

// some - Check if any item matches
const hasImages = items.some(i => i.imageUrl !== '');

// every - Check if all items match
const allHaveDesc = items.every(i => i.description !== '');

// reduce - Aggregate values
const totalLength = items.reduce(
  (sum, item) => sum + item.name.length,
  0
);`,
  },
};

export type CodeExampleKey = keyof typeof codeExamples;
