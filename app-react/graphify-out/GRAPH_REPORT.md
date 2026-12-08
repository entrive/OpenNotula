# Graph Report - app-react  (2026-12-08)

## Corpus Check
- 78 files · ~48,506 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: .lock 1, .css 1)

## Summary
- 664 nodes · 1208 edges · 30 communities (24 shown, 6 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bc78b6cc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- playground.tsx
- AppText
- app-shell.tsx
- Mobile Design Specification
- product.tsx
- where-agents-work-step.tsx
- signup.tsx
- biome.json
- expo
- signup.tsx
- _layout.tsx
- Changelog
- meetings-page.tsx
- chat-adapter.ts
- scripts
- tsconfig.json
- integrations-page.tsx
- devDependencies
- Meeting Agent playground
- uniwind-types.d.ts
- expo
- engines
- styles.d.ts
- styles.d.ts
- Chat Meet Badge (`chat-meet-badge`)
- Sheet
- workspace-state.tsx

## God Nodes (most connected - your core abstractions)
1. `AppShell()` - 67 edges
2. `react` - 30 edges
3. `AppButton()` - 25 edges
4. `AppText()` - 23 edges
5. `Sheet()` - 22 edges
6. `AgentArt()` - 21 edges
7. `SignUp()` - 20 edges
8. `Mobile Design Specification` - 20 edges
9. `lucide-react-native` - 16 edges
10. `ChatModelSelect()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `2.3 Component responsibility matrix` --references--> `AppText()`  [INFERRED]
  DESIGN.md → src/components/product.tsx
- `12.3 Expo Web onboarding` --references--> `Sheet()`  [INFERRED]
  DESIGN.md → src/components/sheet.tsx
- `5. Shared product components` --references--> `AppText()`  [INFERRED]
  DESIGN.md → src/components/product.tsx
- `5. Shared product components` --references--> `OnboardingLayout()`  [INFERRED]
  DESIGN.md → src/components/onboarding/onboarding-layout.tsx
- `Chat parity ledger` --references--> `ChatPort`  [INFERRED]
  CHAT-PARITY.md → src/features/chat/chat-adapter.ts

## Import Cycles
- None detected.

## Communities (30 total, 6 thin omitted)

### Community 0 - "playground.tsx"
Cohesion: 0.22
Nodes (6): expo-router, @expo/ui, react-native-reanimated, @tanstack/react-query, zustand, sampleMeeting

### Community 1 - "AppText"
Cohesion: 0.04
Nodes (52): dependencies, expo, expo-asset, expo-blur, expo-constants, @expo/dom-webview, expo-font, expo-glass-effect (+44 more)

### Community 2 - "app-shell.tsx"
Cohesion: 0.05
Nodes (55): AppShell(), beginRename(), cancelLongPress(), cancelMorph(), changeVersion(), copyText(), createChat(), deleteConversation() (+47 more)

### Community 3 - "Mobile Design Specification"
Cohesion: 0.04
Nodes (42): 0. Authority and scope, 10. Future screens: extend the language, not the mockup, 11. Responsive and accessible behavior, 12.1 Expo Web welcome, 12.2 Expo Web playground, 12.3 Expo Web onboarding, 12.4 Expo Web chat, 12. Web adaptation (+34 more)

### Community 4 - "product.tsx"
Cohesion: 0.05
Nodes (37): main, name, packageManager, private, version, @biomejs/biome, expo-asset, expo-blur (+29 more)

### Community 5 - "where-agents-work-step.tsx"
Cohesion: 0.06
Nodes (38): 5. Shared product components, onboardingSteps, WorkspaceContent(), WorkspaceLayout(), AgentArt(), followPointer(), leaveDocument(), releasePointer() (+30 more)

### Community 6 - "signup.tsx"
Cohesion: 0.09
Nodes (31): katex, marked, marked-cjk-friendly, mermaid, pdfjs-dist, @speed-highlight/core, AttachmentsScreen(), documentBody (+23 more)

### Community 7 - "biome.json"
Cohesion: 0.10
Nodes (20): source, assist, actions, enabled, noReactNativeRawText, css, parser, files (+12 more)

### Community 8 - "expo"
Cohesion: 0.14
Nodes (13): mode, chunking, expo, experiments, name, platforms, plugins, slug (+5 more)

### Community 9 - "signup.tsx"
Cohesion: 0.06
Nodes (44): react-native, tailwind-variants, zod, accountActions, GoogleMark(), Welcome(), Invite(), Playground() (+36 more)

### Community 10 - "_layout.tsx"
Cohesion: 0.20
Nodes (7): expo-font, @expo-google-fonts/inter, heroui-native, react-native-gesture-handler, fonts, queryClient, unstable_settings

### Community 11 - "Changelog"
Cohesion: 0.13
Nodes (14): [1.0.0] - 2026-11-27, [1.1.0] - 2026-11-28, [1.2.0] - 2026-11-28, [1.3.0] - 2026-11-29, Added, Added, Added, Added (+6 more)

### Community 12 - "meetings-page.tsx"
Cohesion: 0.08
Nodes (27): lucide-react-native, react, WorkspaceListPage(), WorkspaceListPageProps, WorkspaceMenu(), ChatSearch(), dayAndMonth, formatDuration() (+19 more)

### Community 13 - "chat-adapter.ts"
Cohesion: 0.14
Nodes (10): Chat parity ledger, Source review map, Upstream capability and flag audit, ChatEvent, ChatPort, ChatRequest, delay(), done() (+2 more)

### Community 14 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, lint, preview, start, test, typecheck

### Community 15 - "tsconfig.json"
Cohesion: 0.33
Nodes (5): expo/tsconfig.base, compilerOptions, strict, extends, include

### Community 16 - "integrations-page.tsx"
Cohesion: 0.09
Nodes (25): IntegrationConnector, NotAvailableInPreviewError, previewIntegrationConnector, en, IntegrationsCatalog, integrationsCopy, sharedTabs, IntegrationMark() (+17 more)

### Community 17 - "devDependencies"
Cohesion: 0.40
Nodes (4): { getDefaultConfig }, { withUniwindConfig }, expo, uniwind

### Community 18 - "Meeting Agent playground"
Cohesion: 0.40
Nodes (5): devDependencies, @biomejs/biome, @types/katex, @types/react, typescript

### Community 19 - "uniwind-types.d.ts"
Cohesion: 0.50
Nodes (3): Meeting Agent playground, Reuse, Route source

### Community 21 - "engines"
Cohesion: 0.67
Nodes (3): expo, install, exclude

### Community 24 - "Chat Meet Badge (`chat-meet-badge`)"
Cohesion: 0.33
Nodes (5): Chat Meet Badge (`chat-meet-badge`), CSS (`global.css`), Data & JSX (`src/features/chat/chat-meet-stage.tsx`), Reuse, MeetingOption

### Community 25 - "Sheet"
Cohesion: 0.09
Nodes (30): react-dom, DismissSheet, Sheet(), backdropOpacity(), dismiss(), endDrag(), finishDrag(), moveDrag() (+22 more)

### Community 30 - "workspace-state.tsx"
Cohesion: 0.11
Nodes (16): useWorkspace(), WorkspaceContext, Props, StageSnapshot, WorkspaceTransition, activeSidebarItem(), AppMode, getTransition() (+8 more)

## Knowledge Gaps
- **32 isolated node(s):** `@expo/dom-webview`, `@expo/metro-runtime`, `@react-native-masked-view/masked-view`, `@shopify/react-native-skia`, `expo-asset` (+27 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 313 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `meetings-page.tsx` to `playground.tsx`, `app-shell.tsx`, `product.tsx`, `where-agents-work-step.tsx`, `signup.tsx`, `signup.tsx`, `integrations-page.tsx`, `Sheet`, `workspace-state.tsx`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `AppShell()` (e.g. with `containFocus()` and `dismissActions()`) actually correct?**
  _`AppShell()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `@expo/dom-webview`, `@expo/metro-runtime`, `@react-native-masked-view/masked-view` to the rest of the system?**
  _32 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `AppText` be split into smaller, more focused modules?**
  _Cohesion score 0.038461538461538464 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `AppText` to `product.tsx`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `AppText()` (e.g. with `2.3 Component responsibility matrix` and `5. Shared product components`) actually correct?**
  _`AppText()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `app-shell.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05160662122687439 - nodes in this community are weakly interconnected._