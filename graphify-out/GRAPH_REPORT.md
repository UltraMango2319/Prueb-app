# Graph Report - Prueb-app  (2026-11-28)

## Corpus Check
- Corpus is ~11,162 words - fits in a single context window. You may not need a graph.

## Summary
- 178 nodes · 297 edges · 20 communities (8 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c79afdbf`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- package.json
- types.ts
- ClothingType
- App.tsx
- compilerOptions
- ExampleInstrumentedTest.java
- index.tsx
- manifest.json
- geminiService.ts
- MainActivity.java
- extractDominantColor
- sw.js
- Inter font

## God Nodes (most connected - your core abstractions)
1. `ClothingType` - 17 edges
2. `compilerOptions` - 16 edges
3. `App()` - 14 edges
4. `Button()` - 11 edges
5. `react` - 11 edges
6. `ClothingItem` - 10 edges
7. `BaseModel` - 10 edges
8. `lucide-react` - 9 edges
9. `generateOutfit()` - 8 edges
10. `Outfit` - 7 edges

## Surprising Connections (you probably didn't know these)
- `App()` --calls--> `UserGuide()`  [EXTRACTED]
  App.tsx → components/UserGuide.tsx
- `App()` --calls--> `Wardrobe()`  [EXTRACTED]
  App.tsx → components/Wardrobe.tsx
- `ProfileProps` --references--> `UserProfile`  [EXTRACTED]
  components/Profile.tsx → types.ts
- `TryOnStudio()` --calls--> `generateOutfit()`  [EXTRACTED]
  components/TryOnStudio.tsx → services/geminiService.ts
- `ViewOutfitModalProps` --references--> `Outfit`  [EXTRACTED]
  components/ViewOutfitModal.tsx → types.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Pruebatelo app technology stack** — index_pruebatelo_virtual_try_on, index_react, index_tailwind_css, index_google_genai, index_lucide_react [EXTRACTED 1.00]

## Communities (20 total, 12 thin omitted)

### Community 0 - "package.json"
Cohesion: 0.07
Nodes (34): config, dependencies, @capacitor/android@^8.2.0, @capacitor/core@^8.2.0, @codetrix-studio/capacitor-google-auth@^3.4.0-rc.4, @google/genai@^1.31.0, lucide-react@^0.555.0, react@^19.2.1 (+26 more)

### Community 1 - "types.ts"
Cohesion: 0.19
Nodes (17): EditItemModalProps, ProfileProps, TryOnStudioProps, ButtonProps, UserGuide(), UserGuideProps, ViewOutfitModalProps, EmptyState() (+9 more)

### Community 2 - "ClothingType"
Cohesion: 0.12
Nodes (19): ClothingType, ACCESSORY, COSTUME, DRESS, FOOTWEAR, FULL_BODY, JACKET, OTHER (+11 more)

### Community 3 - "App.tsx"
Cohesion: 0.26
Nodes (13): App(), Screen, EditItemModal(), Profile(), TryOnStudio(), Button(), ViewOutfitModal(), downloadDataFromDrive() (+5 more)

### Community 4 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, allowJs, experimentalDecorators, isolatedModules, jsx, lib, module (+8 more)

### Community 6 - "index.tsx"
Cohesion: 0.21
Nodes (11): Google GenAI SDK, Lucide React, Pruebatelo | Virtual Try-On, React, root, rootElement, Tailwind CSS, AI Studio (+3 more)

### Community 7 - "manifest.json"
Cohesion: 0.22
Nodes (8): background_color, display, icons, name, orientation, short_name, start_url, theme_color

### Community 8 - "geminiService.ts"
Cohesion: 0.36
Nodes (8): ai, generateOutfit(), GenerateOutfitResult, getClosestAspectRatio(), getImageDimensions(), getMimeType(), getTypeSpecificInstructions(), stripBase64Header()

## Knowledge Gaps
- **17 isolated node(s):** `ACCESSORY`, `COSTUME`, `DRESS`, `FOOTWEAR`, `FULL_BODY` (+12 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 72 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ClothingType` connect `ClothingType` to `geminiService.ts`, `types.ts`, `App.tsx`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **What connects `ACCESSORY`, `COSTUME`, `DRESS` to the rest of the system?**
  _17 weakly-connected nodes found - possible missing edges._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06827880512091039 - nodes in this community are weakly interconnected._
- **Why does `react` connect `types.ts` to `package.json`, `App.tsx`, `index.tsx`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `ClothingType` be split into smaller, more focused modules?**
  _Cohesion score 0.11578947368421053 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `types.ts` to `package.json`, `App.tsx`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._