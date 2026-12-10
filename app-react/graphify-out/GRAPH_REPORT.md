# Graph Report - app-react  (2026-12-10)

## Corpus Check
- 80 files · ~49,146 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: .lock 1, .css 1)

## Summary
- 674 nodes · 1233 edges · 34 communities (28 shown, 6 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 40 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b0439fb3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- app-shell.tsx
- AppText
- AppShell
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
- chat-tree.ts
- Sheet
- getConversationTitle
- OtpInput
- workspace-view.ts
- sendMessage
- StagedAttachments

## God Nodes (most connected - your core abstractions)
1. `AppShell()` - 71 edges
2. `react` - 32 edges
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

## Communities (34 total, 6 thin omitted)

### Community 0 - "app-shell.tsx"
Cohesion: 0.10
Nodes (13): react-dom, MeetingInvitePlatform, ChatMessageActions(), formatTime(), navigation, readSidebarPreference(), suggestions, useAccountName() (+5 more)

### Community 1 - "AppText"
Cohesion: 0.04
Nodes (52): dependencies, expo, expo-asset, expo-blur, expo-constants, @expo/dom-webview, expo-font, expo-glass-effect (+44 more)

### Community 2 - "AppShell"
Cohesion: 0.12
Nodes (12): AppShell(), cancelMorph(), copyText(), createChat(), paste(), rememberComposerHeight(), selectWorkspaceMode(), shareConversation() (+4 more)

### Community 3 - "Mobile Design Specification"
Cohesion: 0.04
Nodes (42): 0. Authority and scope, 10. Future screens: extend the language, not the mockup, 11. Responsive and accessible behavior, 12.1 Expo Web welcome, 12.2 Expo Web playground, 12.3 Expo Web onboarding, 12.4 Expo Web chat, 12. Web adaptation (+34 more)

### Community 4 - "product.tsx"
Cohesion: 0.05
Nodes (41): main, name, packageManager, private, version, @biomejs/biome, expo-asset, expo-blur (+33 more)

### Community 5 - "where-agents-work-step.tsx"
Cohesion: 0.05
Nodes (44): 5. Shared product components, Chat Meet Badge (`chat-meet-badge`), CSS (`global.css`), Data & JSX (`src/features/chat/chat-meet-stage.tsx`), Reuse, onboardingSteps, WorkspaceContent(), WorkspaceLayout() (+36 more)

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
Cohesion: 0.06
Nodes (43): expo-router, heroui-native, react, react-native, uniwind, zod, AttachmentsScreen(), accountActions (+35 more)

### Community 10 - "_layout.tsx"
Cohesion: 0.20
Nodes (7): expo-font, @expo-google-fonts/inter, react-native-gesture-handler, @tanstack/react-query, fonts, queryClient, unstable_settings

### Community 11 - "Changelog"
Cohesion: 0.13
Nodes (14): [1.0.0] - 2026-11-27, [1.1.0] - 2026-11-28, [1.2.0] - 2026-11-28, [1.3.0] - 2026-11-29, Added, Added, Added, Added (+6 more)

### Community 12 - "meetings-page.tsx"
Cohesion: 0.08
Nodes (25): lucide-react-native, WorkspaceListPage(), WorkspaceListPageProps, WorkspaceMenu(), ChatSearch(), dayAndMonth, formatDuration(), formatMeetingDate() (+17 more)

### Community 13 - "chat-adapter.ts"
Cohesion: 0.13
Nodes (11): Chat parity ledger, Source review map, Upstream capability and flag audit, ChatEvent, ChatPort, ChatRequest, delay(), done() (+3 more)

### Community 14 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, lint, preview, start, test, typecheck

### Community 15 - "tsconfig.json"
Cohesion: 0.33
Nodes (5): expo/tsconfig.base, compilerOptions, strict, extends, include

### Community 16 - "integrations-page.tsx"
Cohesion: 0.08
Nodes (26): WorkspaceListCard(), IntegrationConnector, NotAvailableInPreviewError, previewIntegrationConnector, en, IntegrationsCatalog, integrationsCopy, sharedTabs (+18 more)

### Community 17 - "devDependencies"
Cohesion: 0.50
Nodes (3): { getDefaultConfig }, { withUniwindConfig }, expo

### Community 18 - "Meeting Agent playground"
Cohesion: 0.40
Nodes (5): devDependencies, @biomejs/biome, @types/katex, @types/react, typescript

### Community 19 - "uniwind-types.d.ts"
Cohesion: 0.50
Nodes (3): Meeting Agent playground, Reuse, Route source

### Community 21 - "engines"
Cohesion: 0.67
Nodes (3): expo, install, exclude

### Community 24 - "chat-tree.ts"
Cohesion: 0.15
Nodes (17): changeVersion(), deleteConversation(), saveEditedMessage(), loadSaved(), appendMessage(), editMessage(), getActiveThread(), getMessageVersion() (+9 more)

### Community 25 - "Sheet"
Cohesion: 0.10
Nodes (29): DismissSheet, Sheet(), backdropOpacity(), dismiss(), endDrag(), finishDrag(), moveDrag(), showDrag() (+21 more)

### Community 28 - "getConversationTitle"
Cohesion: 0.33
Nodes (9): beginRename(), cancelLongPress(), openConversation(), renderConversationItem(), startLongPress(), toggleStar(), ConversationMenu(), ConversationTitle() (+1 more)

### Community 29 - "OtpInput"
Cohesion: 0.61
Nodes (8): OtpInput(), emit(), focusIndex(), handleKeyDown(), handlePaste(), renderCell(), setSlot(), toDigits()

### Community 30 - "workspace-view.ts"
Cohesion: 0.12
Nodes (14): Props, StageSnapshot, WorkspaceTransition, activeSidebarItem(), AppMode, getTransition(), empty, integrations (+6 more)

### Community 32 - "sendMessage"
Cohesion: 0.40
Nodes (5): retryMessage(), sendMessage(), streamPreviewResponse(), updateMessage(), makeConversation()

### Community 35 - "StagedAttachments"
Cohesion: 0.40
Nodes (3): formatSize(), StagedAttachments(), formatAttachmentName()

## Knowledge Gaps
- **32 isolated node(s):** `@expo/dom-webview`, `@expo/metro-runtime`, `@react-native-masked-view/masked-view`, `@shopify/react-native-skia`, `expo-asset` (+27 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 317 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `signup.tsx` to `app-shell.tsx`, `product.tsx`, `where-agents-work-step.tsx`, `signup.tsx`, `meetings-page.tsx`, `integrations-page.tsx`, `Sheet`, `workspace-view.ts`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **Are the 6 inferred relationships involving `AppShell()` (e.g. with `containFocus()` and `dismissActions()`) actually correct?**
  _`AppShell()` has 6 INFERRED edges - model-reasoned connections that need verification._
- **What connects `@expo/dom-webview`, `@expo/metro-runtime`, `@react-native-masked-view/masked-view` to the rest of the system?**
  _32 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `app-shell.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09666666666666666 - nodes in this community are weakly interconnected._
- **Why does `dependencies` connect `AppText` to `product.tsx`?**
  _High betweenness centrality (0.130) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `AppText()` (e.g. with `2.3 Component responsibility matrix` and `5. Shared product components`) actually correct?**
  _`AppText()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `AppText` be split into smaller, more focused modules?**
  _Cohesion score 0.038461538461538464 - nodes in this community are weakly interconnected._