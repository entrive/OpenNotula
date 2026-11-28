# Graph Report - app-react  (2026-11-28)

## Corpus Check
- 24 files · ~12,166 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: .lock 1, .css 1)

## Summary
- 294 nodes · 383 edges · 19 communities (16 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 7 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0045a57e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- dependencies
- package.json
- index.tsx
- Mobile Design Specification
- biome.json
- _layout.tsx
- notes.tsx
- expo
- Meeting Agent Web
- attachments.tsx
- meeting-link.ts
- scripts
- Changelog
- tsconfig.json
- devDependencies
- Meeting Agent playground
- uniwind-types.d.ts
- AgentArt
- styles.d.ts

## God Nodes (most connected - your core abstractions)
1. `Mobile Design Specification` - 20 edges
2. `AgentArt()` - 13 edges
3. `AppText()` - 13 edges
4. `expo` - 9 edges
5. `react` - 8 edges
6. `Welcome()` - 8 edges
7. `Screen()` - 8 edges
8. `scripts` - 7 edges
9. `expo-router` - 7 edges
10. `Invite()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `2.3 Component responsibility matrix` --references--> `AppText()`  [INFERRED]
  app-react/DESIGN.md → app-react/src/components/product.tsx
- `5. Shared product components` --references--> `AppText()`  [INFERRED]
  app-react/DESIGN.md → app-react/src/components/product.tsx
- `AttachmentsScreen()` --calls--> `AppText()`  [EXTRACTED]
  app-react/src/app/attachments.tsx → app-react/src/components/product.tsx
- `AttachmentsScreen()` --calls--> `Screen()`  [EXTRACTED]
  app-react/src/app/attachments.tsx → app-react/src/components/product.tsx
- `Welcome()` --calls--> `AgentArt()`  [EXTRACTED]
  app-react/src/app/index.tsx → app-react/src/components/agent-art.tsx

## Import Cycles
- None detected.

## Communities (19 total, 3 thin omitted)

### Community 0 - "dependencies"
Cohesion: 0.04
Nodes (52): dependencies, expo, expo-asset, expo-blur, expo-constants, @expo/dom-webview, expo-font, expo-glass-effect (+44 more)

### Community 1 - "package.json"
Cohesion: 0.04
Nodes (47): engines, node, expo, install, exclude, main, name, packageManager (+39 more)

### Community 2 - "index.tsx"
Cohesion: 0.17
Nodes (19): expo-router, lucide-react-native, react, react-native, accountActions, GoogleMark(), Welcome(), Invite() (+11 more)

### Community 3 - "Mobile Design Specification"
Cohesion: 0.06
Nodes (34): 0. Authority and scope, 10. Future screens: extend the language, not the mockup, 11. Responsive and accessible behavior, 12.1 Expo Web welcome, 12.2 Expo Web playground, 12. Web adaptation, 13. Anti-slop rules (mandatory), 14. AI agent workflow (+26 more)

### Community 4 - "biome.json"
Cohesion: 0.10
Nodes (20): source, assist, actions, enabled, noReactNativeRawText, css, parser, files (+12 more)

### Community 5 - "_layout.tsx"
Cohesion: 0.13
Nodes (11): { getDefaultConfig }, { withUniwindConfig }, expo, expo-font, @expo-google-fonts/inter, heroui-native, react-native-gesture-handler, uniwind (+3 more)

### Community 6 - "notes.tsx"
Cohesion: 0.20
Nodes (11): katex, marked, marked-cjk-friendly, @speed-highlight/core, @tanstack/react-query, documentBody, escapeHtml(), formula (+3 more)

### Community 7 - "expo"
Cohesion: 0.14
Nodes (13): mode, chunking, expo, experiments, name, platforms, plugins, slug (+5 more)

### Community 8 - "Meeting Agent Web"
Cohesion: 0.20
Nodes (7): Checks, Meeting Agent Web, Project layout, Run locally, Intentional deviations, OpenBot parity, Shared engineering patterns

### Community 9 - "attachments.tsx"
Cohesion: 0.33
Nodes (5): mermaid, pdfjs-dist, AttachmentsScreen(), Attachments(), samplePdf()

### Community 11 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, lint, preview, start, test, typecheck

### Community 12 - "Changelog"
Cohesion: 0.25
Nodes (7): [1.0.0] - 2026-11-27, [1.1.0] - 2026-11-28, [1.2.0] - 2026-11-28, Added, Added, Changed, Changelog

### Community 13 - "tsconfig.json"
Cohesion: 0.33
Nodes (5): expo/tsconfig.base, compilerOptions, strict, extends, include

### Community 14 - "devDependencies"
Cohesion: 0.40
Nodes (5): devDependencies, @biomejs/biome, @types/katex, @types/react, typescript

### Community 15 - "Meeting Agent playground"
Cohesion: 0.50
Nodes (3): Meeting Agent playground, Reuse, Route source

### Community 17 - "AgentArt"
Cohesion: 0.39
Nodes (9): AgentArt(), followPointer(), leaveDocument(), releasePointer(), resetGaze(), scheduleBlink(), stopMotion(), syncMotion() (+1 more)

## Knowledge Gaps
- **34 isolated node(s):** `@expo/dom-webview`, `@expo/metro-runtime`, `@legendapp/list`, `@react-native-masked-view/masked-view`, `@shopify/react-native-skia` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 186 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `package.json`?**
  _High betweenness centrality (0.248) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `AgentArt()` (e.g. with `followPointer()` and `leaveDocument()`) actually correct?**
  _`AgentArt()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `@expo/dom-webview`, `@expo/metro-runtime`, `@legendapp/list` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.038461538461538464 - nodes in this community are weakly interconnected._
- **Why does `AppText()` connect `index.tsx` to `attachments.tsx`, `Mobile Design Specification`?**
  _High betweenness centrality (0.201) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `AppText()` (e.g. with `2.3 Component responsibility matrix` and `5. Shared product components`) actually correct?**
  _`AppText()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._