# Graph Report - app-react  (2026-12-03)

## Corpus Check
- 51 files · ~39,029 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: .lock 1, .css 1)

## Summary
- 512 nodes · 866 edges · 24 communities (21 shown, 3 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5e49d8f8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- dependencies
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
- chat-model-select.tsx
- chat-adapter.ts
- scripts
- tsconfig.json
- AgentArt
- devDependencies
- Meeting Agent playground
- uniwind-types.d.ts
- expo
- engines
- styles.d.ts
- styles.d.ts

## God Nodes (most connected - your core abstractions)
1. `AppShell()` - 53 edges
2. `AppText()` - 25 edges
3. `react` - 20 edges
4. `SignUp()` - 20 edges
5. `Mobile Design Specification` - 20 edges
6. `AgentArt()` - 19 edges
7. `AppButton()` - 17 edges
8. `Sheet()` - 17 edges
9. `ChatModelSelect()` - 14 edges
10. `WhereAgentsWorkStep()` - 11 edges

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

## Communities (24 total, 3 thin omitted)

### Community 0 - "dependencies"
Cohesion: 0.10
Nodes (27): expo-router, @expo/ui, lucide-react-native, react-native, react-native-reanimated, tailwind-variants, @tanstack/react-query, zustand (+19 more)

### Community 1 - "AppText"
Cohesion: 0.04
Nodes (52): dependencies, expo, expo-asset, expo-blur, expo-constants, @expo/dom-webview, expo-font, expo-glass-effect (+44 more)

### Community 2 - "app-shell.tsx"
Cohesion: 0.05
Nodes (51): AppShell(), beginRename(), cancelLongPress(), changeVersion(), copyText(), deleteConversation(), openConversation(), paste() (+43 more)

### Community 3 - "Mobile Design Specification"
Cohesion: 0.04
Nodes (42): 0. Authority and scope, 10. Future screens: extend the language, not the mockup, 11. Responsive and accessible behavior, 12.1 Expo Web welcome, 12.2 Expo Web playground, 12.3 Expo Web onboarding, 12.4 Expo Web chat, 12. Web adaptation (+34 more)

### Community 4 - "product.tsx"
Cohesion: 0.05
Nodes (37): main, name, packageManager, private, version, @biomejs/biome, expo-asset, expo-blur (+29 more)

### Community 5 - "where-agents-work-step.tsx"
Cohesion: 0.10
Nodes (20): 5. Shared product components, AppHome(), onboardingSteps, AgentAvatar(), appMarks, FloatingApps(), MeetMark(), TeamsMark() (+12 more)

### Community 6 - "signup.tsx"
Cohesion: 0.09
Nodes (29): katex, marked, marked-cjk-friendly, mermaid, pdfjs-dist, @speed-highlight/core, documentBody, escapeHtml() (+21 more)

### Community 7 - "biome.json"
Cohesion: 0.10
Nodes (20): source, assist, actions, enabled, noReactNativeRawText, css, parser, files (+12 more)

### Community 8 - "expo"
Cohesion: 0.14
Nodes (13): mode, chunking, expo, experiments, name, platforms, plugins, slug (+5 more)

### Community 9 - "signup.tsx"
Cohesion: 0.10
Nodes (28): react, emailAddress, legalNotices, SignUp(), dismiss(), endDrag(), handleResend(), handleSendCode() (+20 more)

### Community 10 - "_layout.tsx"
Cohesion: 0.20
Nodes (7): expo-font, @expo-google-fonts/inter, heroui-native, react-native-gesture-handler, fonts, queryClient, unstable_settings

### Community 11 - "Changelog"
Cohesion: 0.17
Nodes (11): [1.0.0] - 2026-11-27, [1.1.0] - 2026-11-28, [1.2.0] - 2026-11-28, [1.3.0] - 2026-11-29, Added, Added, Added, Added (+3 more)

### Community 12 - "chat-model-select.tsx"
Cohesion: 0.12
Nodes (18): react-dom, chatCopy, builtInModels, ChatModelSelect(), EffortOptions(), efforts, Flyout, getEffortLabel() (+10 more)

### Community 13 - "chat-adapter.ts"
Cohesion: 0.12
Nodes (12): Chat parity ledger, Source review map, Upstream capability and flag audit, zod, ChatEvent, ChatPort, ChatRequest, delay() (+4 more)

### Community 14 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, lint, preview, start, test, typecheck

### Community 15 - "tsconfig.json"
Cohesion: 0.33
Nodes (5): expo/tsconfig.base, compilerOptions, strict, extends, include

### Community 16 - "AgentArt"
Cohesion: 0.39
Nodes (9): AgentArt(), followPointer(), leaveDocument(), releasePointer(), resetGaze(), scheduleBlink(), stopMotion(), syncMotion() (+1 more)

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

## Knowledge Gaps
- **32 isolated node(s):** `@expo/dom-webview`, `@expo/metro-runtime`, `@react-native-masked-view/masked-view`, `@shopify/react-native-skia`, `expo-asset` (+27 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 255 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `AppText` to `product.tsx`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `AppShell()` (e.g. with `containFocus()` and `dismissActions()`) actually correct?**
  _`AppShell()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `@expo/dom-webview`, `@expo/metro-runtime`, `@react-native-masked-view/masked-view` to the rest of the system?**
  _32 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.09856035437430787 - nodes in this community are weakly interconnected._
- **Why does `AppText()` connect `dependencies` to `signup.tsx`, `app-shell.tsx`, `Mobile Design Specification`, `where-agents-work-step.tsx`?**
  _High betweenness centrality (0.157) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `AppText()` (e.g. with `2.3 Component responsibility matrix` and `5. Shared product components`) actually correct?**
  _`AppText()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `AppText` be split into smaller, more focused modules?**
  _Cohesion score 0.038461538461538464 - nodes in this community are weakly interconnected._