# Graph Report - app-react  (2026-12-06)

## Corpus Check
- 65 files · ~44,360 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: .lock 1, .css 1)

## Summary
- 595 nodes · 1063 edges · 32 communities (28 shown, 4 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 33 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `41dde5df`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- signup.tsx
- AppText
- AppShell
- Mobile Design Specification
- product.tsx
- where-agents-work-step.tsx
- signup.tsx
- biome.json
- expo
- OtpInput
- _layout.tsx
- Changelog
- meetings-page.tsx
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
- app-shell.tsx
- Sheet
- getConversationTitle
- chat-tree.test.js
- ref_bun_test
- Chat parity ledger
- workspace-state.tsx

## God Nodes (most connected - your core abstractions)
1. `AppShell()` - 65 edges
2. `react` - 27 edges
3. `AppText()` - 23 edges
4. `Sheet()` - 22 edges
5. `AgentArt()` - 21 edges
6. `AppButton()` - 21 edges
7. `SignUp()` - 20 edges
8. `Mobile Design Specification` - 20 edges
9. `ChatModelSelect()` - 16 edges
10. `expo-router` - 13 edges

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

## Communities (32 total, 4 thin omitted)

### Community 0 - "signup.tsx"
Cohesion: 0.07
Nodes (43): expo-router, heroui-native, lucide-react-native, react, react-native, uniwind, zod, AttachmentsScreen() (+35 more)

### Community 1 - "AppText"
Cohesion: 0.04
Nodes (52): dependencies, expo, expo-asset, expo-blur, expo-constants, @expo/dom-webview, expo-font, expo-glass-effect (+44 more)

### Community 2 - "AppShell"
Cohesion: 0.11
Nodes (18): AppShell(), cancelMorph(), copyText(), createChat(), openConversation(), paste(), rememberComposerHeight(), retryMessage() (+10 more)

### Community 3 - "Mobile Design Specification"
Cohesion: 0.04
Nodes (42): 0. Authority and scope, 10. Future screens: extend the language, not the mockup, 11. Responsive and accessible behavior, 12.1 Expo Web welcome, 12.2 Expo Web playground, 12.3 Expo Web onboarding, 12.4 Expo Web chat, 12. Web adaptation (+34 more)

### Community 4 - "product.tsx"
Cohesion: 0.05
Nodes (40): main, name, packageManager, private, version, @biomejs/biome, expo-asset, expo-blur (+32 more)

### Community 5 - "where-agents-work-step.tsx"
Cohesion: 0.06
Nodes (34): 5. Shared product components, Chat Meet Badge (`chat-meet-badge`), CSS (`global.css`), Data & JSX (`src/features/chat/chat-meet-stage.tsx`), Reuse, onboardingSteps, WorkspaceContent(), WorkspaceLayout() (+26 more)

### Community 6 - "signup.tsx"
Cohesion: 0.09
Nodes (29): katex, marked, marked-cjk-friendly, mermaid, pdfjs-dist, @speed-highlight/core, documentBody, escapeHtml() (+21 more)

### Community 7 - "biome.json"
Cohesion: 0.10
Nodes (20): source, assist, actions, enabled, noReactNativeRawText, css, parser, files (+12 more)

### Community 8 - "expo"
Cohesion: 0.14
Nodes (13): mode, chunking, expo, experiments, name, platforms, plugins, slug (+5 more)

### Community 9 - "OtpInput"
Cohesion: 0.61
Nodes (8): OtpInput(), emit(), focusIndex(), handleKeyDown(), handlePaste(), renderCell(), setSlot(), toDigits()

### Community 10 - "_layout.tsx"
Cohesion: 0.20
Nodes (7): expo-font, @expo-google-fonts/inter, react-native-gesture-handler, @tanstack/react-query, fonts, queryClient, unstable_settings

### Community 11 - "Changelog"
Cohesion: 0.13
Nodes (14): [1.0.0] - 2026-11-27, [1.1.0] - 2026-11-28, [1.2.0] - 2026-11-28, [1.3.0] - 2026-11-29, Added, Added, Added, Added (+6 more)

### Community 12 - "meetings-page.tsx"
Cohesion: 0.13
Nodes (13): react-dom, WorkspaceMenu(), ChatSearch(), dayAndMonth, formatDuration(), formatMeetingDate(), Meeting, MOCK_MEETINGS (+5 more)

### Community 13 - "chat-adapter.ts"
Cohesion: 0.22
Nodes (7): ChatEvent, ChatRequest, delay(), done(), stop(), localPreviewChat, ChatAttachment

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

### Community 24 - "app-shell.tsx"
Cohesion: 0.11
Nodes (13): @legendapp/list, MeetingInvitePlatform, ChatMessageActions(), formatTime(), MessageEditor(), navigation, suggestions, useAccountName() (+5 more)

### Community 25 - "Sheet"
Cohesion: 0.10
Nodes (29): DismissSheet, Sheet(), backdropOpacity(), dismiss(), endDrag(), finishDrag(), moveDrag(), showDrag() (+21 more)

### Community 26 - "getConversationTitle"
Cohesion: 0.39
Nodes (8): beginRename(), cancelLongPress(), renderConversationItem(), startLongPress(), toggleStar(), ConversationMenu(), ConversationTitle(), getConversationTitle()

### Community 27 - "chat-tree.test.js"
Cohesion: 0.19
Nodes (14): changeVersion(), deleteConversation(), saveEditedMessage(), loadSaved(), appendMessage(), editMessage(), getActiveThread(), getMessageVersion() (+6 more)

### Community 28 - "ref_bun_test"
Cohesion: 0.40
Nodes (3): formatSize(), StagedAttachments(), formatAttachmentName()

### Community 29 - "Chat parity ledger"
Cohesion: 0.33
Nodes (4): Chat parity ledger, Source review map, Upstream capability and flag audit, ChatPort

### Community 30 - "workspace-state.tsx"
Cohesion: 0.12
Nodes (14): useWorkspace(), WorkspaceContext, Props, StageSnapshot, WorkspaceTransition, activeSidebarItem(), AppMode, getTransition() (+6 more)

## Knowledge Gaps
- **32 isolated node(s):** `@expo/dom-webview`, `@expo/metro-runtime`, `@react-native-masked-view/masked-view`, `@shopify/react-native-skia`, `expo-asset` (+27 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 281 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `AppText` to `product.tsx`?**
  _High betweenness centrality (0.145) - this node is a cross-community bridge._
- **Are the 5 inferred relationships involving `AppShell()` (e.g. with `containFocus()` and `dismissActions()`) actually correct?**
  _`AppShell()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `@expo/dom-webview`, `@expo/metro-runtime`, `@react-native-masked-view/masked-view` to the rest of the system?**
  _32 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `signup.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.06558558558558558 - nodes in this community are weakly interconnected._
- **Why does `react` connect `signup.tsx` to `product.tsx`, `where-agents-work-step.tsx`, `signup.tsx`, `meetings-page.tsx`, `app-shell.tsx`, `Sheet`, `workspace-state.tsx`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `AppText()` (e.g. with `2.3 Component responsibility matrix` and `5. Shared product components`) actually correct?**
  _`AppText()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Should `AppText` be split into smaller, more focused modules?**
  _Cohesion score 0.038461538461538464 - nodes in this community are weakly interconnected._