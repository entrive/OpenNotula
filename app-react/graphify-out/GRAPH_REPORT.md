# Graph Report - app-react  (2026-11-29)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 430 nodes · 694 edges · 24 communities (21 shown, 3 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 20 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `3ab6b0c8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- dependencies
- AppText
- package.json
- Mobile Design Specification
- product.tsx
- react
- signup.tsx
- biome.json
- expo
- SignUp
- _layout.tsx
- Changelog
- AgentArt
- OtpInput
- scripts
- tsconfig.json
- uniwind
- devDependencies
- Meeting Agent playground
- uniwind-types.d.ts
- expo
- engines
- styles.d.ts
- styles.d.ts

## God Nodes (most connected - your core abstractions)
1. `AppText()` - 25 edges
2. `AppShell()` - 24 edges
3. `SignUp()` - 20 edges
4. `Mobile Design Specification` - 20 edges
5. `AgentArt()` - 19 edges
6. `react` - 18 edges
7. `AppButton()` - 17 edges
8. `Sheet()` - 14 edges
9. `WhereAgentsWorkStep()` - 11 edges
10. `expo-router` - 10 edges

## Surprising Connections (you probably didn't know these)
- `2.3 Component responsibility matrix` --references--> `AppText()`  [INFERRED]
  DESIGN.md → src/components/product.tsx
- `5. Shared product components` --references--> `AppText()`  [INFERRED]
  DESIGN.md → src/components/product.tsx
- `5. Shared product components` --references--> `OnboardingLayout()`  [INFERRED]
  DESIGN.md → src/components/onboarding/onboarding-layout.tsx
- `Welcome()` --calls--> `AgentArt()`  [EXTRACTED]
  src/app/index.tsx → src/components/agent-art.tsx
- `Playground()` --calls--> `AgentArt()`  [EXTRACTED]
  src/app/playground.tsx → src/components/agent-art.tsx

## Import Cycles
- None detected.

## Communities (24 total, 3 thin omitted)

### Community 0 - "dependencies"
Cohesion: 0.10
Nodes (32): expo-router, heroui-native, lucide-react-native, react, react-native, accountActions, GoogleMark(), Welcome() (+24 more)

### Community 1 - "AppText"
Cohesion: 0.04
Nodes (52): dependencies, expo, expo-asset, expo-blur, expo-constants, @expo/dom-webview, expo-font, expo-glass-effect (+44 more)

### Community 2 - "package.json"
Cohesion: 0.06
Nodes (30): @legendapp/list, zod, AppShell(), createChat(), deleteConversation(), paste(), retryMessage(), sendMessage() (+22 more)

### Community 3 - "Mobile Design Specification"
Cohesion: 0.05
Nodes (41): 0. Authority and scope, 10. Future screens: extend the language, not the mockup, 11. Responsive and accessible behavior, 12.1 Expo Web welcome, 12.2 Expo Web playground, 12.3 Expo Web onboarding, 12. Web adaptation, 13. Anti-slop rules (mandatory) (+33 more)

### Community 4 - "product.tsx"
Cohesion: 0.05
Nodes (41): main, name, packageManager, private, version, @biomejs/biome, expo-asset, expo-blur (+33 more)

### Community 5 - "react"
Cohesion: 0.11
Nodes (20): 5. Shared product components, AppHome(), onboardingSteps, AgentAvatar(), appMarks, FloatingApps(), MeetMark(), TeamsMark() (+12 more)

### Community 6 - "signup.tsx"
Cohesion: 0.10
Nodes (26): katex, marked, marked-cjk-friendly, mermaid, @speed-highlight/core, documentBody, escapeHtml(), formula (+18 more)

### Community 7 - "biome.json"
Cohesion: 0.10
Nodes (20): source, assist, actions, enabled, noReactNativeRawText, css, parser, files (+12 more)

### Community 8 - "expo"
Cohesion: 0.14
Nodes (13): mode, chunking, expo, experiments, name, platforms, plugins, slug (+5 more)

### Community 9 - "SignUp"
Cohesion: 0.20
Nodes (9): SignUp(), dismiss(), endDrag(), handleResend(), handleSendCode(), handleVerifyCode(), delay(), sendCode() (+1 more)

### Community 10 - "_layout.tsx"
Cohesion: 0.20
Nodes (7): expo-font, @expo-google-fonts/inter, react-native-gesture-handler, @tanstack/react-query, fonts, queryClient, unstable_settings

### Community 11 - "Changelog"
Cohesion: 0.22
Nodes (8): [1.0.0] - 2026-11-27, [1.1.0] - 2026-11-28, [1.2.0] - 2026-11-28, Added, Added, Added, Changed, Changelog

### Community 12 - "AgentArt"
Cohesion: 0.39
Nodes (9): AgentArt(), followPointer(), leaveDocument(), releasePointer(), resetGaze(), scheduleBlink(), stopMotion(), syncMotion() (+1 more)

### Community 13 - "OtpInput"
Cohesion: 0.61
Nodes (8): OtpInput(), emit(), focusIndex(), handleKeyDown(), handlePaste(), renderCell(), setSlot(), toDigits()

### Community 14 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, lint, preview, start, test, typecheck

### Community 15 - "tsconfig.json"
Cohesion: 0.33
Nodes (5): expo/tsconfig.base, compilerOptions, strict, extends, include

### Community 16 - "uniwind"
Cohesion: 0.60
Nodes (4): pdfjs-dist, AttachmentsScreen(), Attachments(), samplePdf()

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
- **33 isolated node(s):** `expo/tsconfig.base`, `@biomejs/biome`, `expo-asset`, `expo-blur`, `expo-constants` (+28 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 225 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `AppText` to `product.tsx`?**
  _High betweenness centrality (0.191) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `AppText()` (e.g. with `2.3 Component responsibility matrix` and `5. Shared product components`) actually correct?**
  _`AppText()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `expo/tsconfig.base`, `@biomejs/biome`, `expo-asset` to the rest of the system?**
  _33 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.09783368273934312 - nodes in this community are weakly interconnected._
- **Why does `AppText()` connect `dependencies` to `package.json`, `Mobile Design Specification`, `react`, `SignUp`, `uniwind`?**
  _High betweenness centrality (0.185) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `AppShell()` (e.g. with `containFocus()` and `handleKeys()`) actually correct?**
  _`AppShell()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Should `AppText` be split into smaller, more focused modules?**
  _Cohesion score 0.038461538461538464 - nodes in this community are weakly interconnected._