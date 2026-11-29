# Graph Report - app-react  (2026-11-29)

## Corpus Check
- 37 files · ~15,715 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: .lock 1, .css 1)

## Summary
- 362 nodes · 555 edges · 24 communities (20 shown, 4 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3c52d2cc`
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
- app.tsx
- signup.tsx
- scripts
- Changelog
- tsconfig.json
- devDependencies
- Meeting Agent playground
- uniwind-types.d.ts
- AgentArt
- styles.d.ts
- uniwind
- expo
- engines
- meeting-link.ts
- attachment-previews.tsx

## God Nodes (most connected - your core abstractions)
1. `AppText()` - 23 edges
2. `SignUp()` - 20 edges
3. `Mobile Design Specification` - 20 edges
4. `AgentArt()` - 17 edges
5. `react` - 16 edges
6. `AppButton()` - 15 edges
7. `Sheet()` - 12 edges
8. `expo-router` - 10 edges
9. `expo` - 9 edges
10. `Welcome()` - 9 edges

## Surprising Connections (you probably didn't know these)
- `2.3 Component responsibility matrix` --references--> `AppText()`  [INFERRED]
  DESIGN.md → src/components/product.tsx
- `5. Shared product components` --references--> `AppText()`  [INFERRED]
  DESIGN.md → src/components/product.tsx
- `5. Shared product components` --references--> `OnboardingLayout()`  [INFERRED]
  DESIGN.md → src/components/onboarding/onboarding-layout.tsx
- `AppHome()` --calls--> `AppText()`  [EXTRACTED]
  src/app/app.tsx → src/components/product.tsx
- `AttachmentsScreen()` --calls--> `Attachments()`  [EXTRACTED]
  src/app/attachments.tsx → src/components/attachment-previews.tsx

## Import Cycles
- None detected.

## Communities (24 total, 4 thin omitted)

### Community 0 - "dependencies"
Cohesion: 0.04
Nodes (52): dependencies, expo, expo-asset, expo-blur, expo-constants, @expo/dom-webview, expo-font, expo-glass-effect (+44 more)

### Community 1 - "package.json"
Cohesion: 0.05
Nodes (42): main, name, packageManager, private, version, @biomejs/biome, expo-asset, expo-blur (+34 more)

### Community 2 - "index.tsx"
Cohesion: 0.12
Nodes (23): expo-router, lucide-react-native, react, react-native, uniwind, AttachmentsScreen(), accountActions, GoogleMark() (+15 more)

### Community 3 - "Mobile Design Specification"
Cohesion: 0.06
Nodes (34): 0. Authority and scope, 10. Future screens: extend the language, not the mockup, 11. Responsive and accessible behavior, 12.1 Expo Web welcome, 12.2 Expo Web playground, 12.3 Expo Web onboarding, 12. Web adaptation, 13. Anti-slop rules (mandatory) (+26 more)

### Community 4 - "biome.json"
Cohesion: 0.10
Nodes (20): source, assist, actions, enabled, noReactNativeRawText, css, parser, files (+12 more)

### Community 5 - "_layout.tsx"
Cohesion: 0.20
Nodes (7): expo-font, @expo-google-fonts/inter, react-native-gesture-handler, @tanstack/react-query, fonts, queryClient, unstable_settings

### Community 6 - "notes.tsx"
Cohesion: 0.22
Nodes (10): katex, marked, marked-cjk-friendly, @speed-highlight/core, documentBody, escapeHtml(), formula, markdown (+2 more)

### Community 7 - "expo"
Cohesion: 0.14
Nodes (13): mode, chunking, expo, experiments, name, platforms, plugins, slug (+5 more)

### Community 8 - "Meeting Agent Web"
Cohesion: 0.20
Nodes (7): Checks, Meeting Agent Web, Project layout, Run locally, Intentional deviations, OpenBot parity, Shared engineering patterns

### Community 9 - "app.tsx"
Cohesion: 0.15
Nodes (11): 5. Shared product components, AppHome(), AgentAvatar(), appMarks, FloatingApps(), MeetAgentsStep(), onboardingSteps, OnboardingLayout() (+3 more)

### Community 10 - "signup.tsx"
Cohesion: 0.10
Nodes (27): heroui-native, emailAddress, legalNotices, SignUp(), dismiss(), endDrag(), handleResend(), handleSendCode() (+19 more)

### Community 11 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, lint, preview, start, test, typecheck

### Community 12 - "Changelog"
Cohesion: 0.22
Nodes (8): [1.0.0] - 2026-11-27, [1.1.0] - 2026-11-28, [1.2.0] - 2026-11-28, Added, Added, Added, Changed, Changelog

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

### Community 19 - "uniwind"
Cohesion: 0.50
Nodes (3): { getDefaultConfig }, { withUniwindConfig }, expo

### Community 20 - "expo"
Cohesion: 0.67
Nodes (3): expo, install, exclude

### Community 23 - "attachment-previews.tsx"
Cohesion: 0.38
Nodes (4): mermaid, pdfjs-dist, Attachments(), samplePdf()

## Knowledge Gaps
- **34 isolated node(s):** `@expo/dom-webview`, `@expo/metro-runtime`, `@legendapp/list`, `@react-native-masked-view/masked-view`, `@shopify/react-native-skia` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 207 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `package.json`?**
  _High betweenness centrality (0.216) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `AppText()` (e.g. with `2.3 Component responsibility matrix` and `5. Shared product components`) actually correct?**
  _`AppText()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `@expo/dom-webview`, `@expo/metro-runtime`, `@legendapp/list` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.038461538461538464 - nodes in this community are weakly interconnected._
- **Why does `AppText()` connect `index.tsx` to `app.tsx`, `signup.tsx`, `Mobile Design Specification`?**
  _High betweenness centrality (0.179) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `AgentArt()` (e.g. with `followPointer()` and `leaveDocument()`) actually correct?**
  _`AgentArt()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.046511627906976744 - nodes in this community are weakly interconnected._