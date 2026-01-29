# Superset Wiki

A client-side educational wiki application for teaching TypeScript fundamentals through interactive "supersets" - collections of themed items with relationships.

Built for [The Multiverse School](https://themultiverse.school/).

## What is this?

Superset Wiki lets you create collections (supersets) of related items and define relationships between them. Think: a wiki of Ninja Turtles where Leonardo is "sibling of" Raphael, or a collection of local mutual aid organizations where one group is "partnered with" another.

It's designed to teach:
- **CRUD operations** - Create, Read, Update, Delete
- **Loops** - Iterating through collections
- **Conditionals** - Making decisions in code
- **TypeScript basics** - Static typing, interfaces, type safety
- **MVC architecture** - Models, Views, Controllers
- **Client-side routing** - Hash-based SPA navigation
- **localStorage** - Browser-based data persistence

## Features

- Create and manage supersets with images
- Add items individually or via batch import (CSV/JSON)
- Define relationships between items (e.g., "mentor to", "member of", "enemy of")
- Code panel shows relevant TypeScript as you navigate
- Data persists in localStorage (no server required)
- Supersets sorted by item count on homepage

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

Open http://localhost:5173 in your browser.

## Project Structure

```
src/
├── index.ts                    # App entry point
├── models/
│   ├── Superset.ts             # Superset interface
│   └── SupersetItem.ts         # Item + relationships interface
├── views/
│   ├── HomeView.ts             # Superset list
│   ├── SupersetView.ts         # Item grid + relationships
│   ├── BatchAddView.ts         # Bulk import
│   └── CodePanelView.ts        # Code display
├── controllers/
│   ├── SupersetController.ts   # Superset CRUD
│   └── ItemController.ts       # Item + relationship CRUD
├── services/
│   └── StorageService.ts       # localStorage wrapper
├── utils/
│   └── Router.ts               # Hash-based routing
└── codeExamples/
    └── examples.ts             # Educational code snippets
```

## Why localStorage?

This wiki stores everything in your browser's localStorage. That means:

**Good for:**
- Learning and prototyping
- Personal knowledge management
- No server setup required
- Your data stays on your machine

**Not great for:**
- Multi-user collaboration
- Syncing across devices
- Large datasets (5-10MB limit)

For a production wiki with multiple contributors, you'd swap localStorage for a proper database.

## License

Do whatever you want with it.
