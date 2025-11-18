# AGENTS

Guidance to help Codex-style agents extend this repository confidently.

## Mission and Layout
- Build OpenAI Apps widgets with React 19/Vite in `web/` and expose tools/widgets to ChatGPT through the `skybridge` MCP server in `server/`.
- The monorepo uses `pnpm` workspaces (`package.json` in the root coordinates scripts that target `@apps-sdk-template/web` and `@apps-sdk-template/server`). Always use `pnpm` commands; lockfiles live in each package.

## General Development Rules
- **TypeScript-first**: Every module is TypeScript ESM. Define `type`/`interface` contracts for tool payloads (see `web/src/widgets/types.ts`) and re-use those types across components and server responses.
- **Functional, hooks-based React**: Only use function components with hooks (`useEffect`, `useMemo`, `useCallback`) and derived state. Mirror `web/src/widgets/pokemon.tsx`, which memoizes derived values and wraps event handlers in `useCallback` to maintain referential stability.
- **Tailwind styling with utilities**: All styling is tailwind utility classes combined with helpers like `cn` (`web/src/utils.ts`). Prefer composition over new CSS files. Follow the existing “atoms / molecules / widget” folder layering when building UI.
- **Small, pure components**: Split UI into atoms/molecules (`web/src/widgets/components/...`) to keep JSX concise. New UI should follow the same decomposition and prop typing pattern.
- **Async safety**: Handle async flows with `try/catch`, guard clauses, and explicit `void` when intentionally ignoring promises (see the `handleNavigate` usage in `pokemon.tsx`). Always provide user feedback (`Spinner`, disabled buttons) when `useCallTool` reports `isPending`.
- **No global side effects**: Keep global interactions encapsulated. Use helpers such as `useWidgetState` (which syncs with `window.openai.widgetState`) for cross-render persistence instead of custom global refs.

## Web Widget Practices
- **Mounting and data flow**: Hydrate widgets via `useToolOutput()` and `mountWidget(<Component />)` from `skybridge/web`. Do not fetch upstream APIs directly inside widgets unless absolutely necessary; prefer calling MCP tools via `useCallTool`.
- **Display mode integration**: Respect ChatGPT display controls (`useOpenAiGlobal("displayMode")`) and use `window.openai.requestDisplayMode` to toggle inline/fullscreen. Any new widget should expose the same affordance.
- **State management**: Use `useWidgetState` for any state that must persist across rerenders or ChatGPT interactions. It reads/writes to `window.openai.setWidgetState`, so avoid bespoke persistence.
- **Tool usage pattern**: Configure `useCallTool` with typed inputs/outputs, expose both synchronous (`callTool`) and async (`callToolAsync`) flows, and surface loading state for UI gating.
- **Accessibility and polish**: Buttons use shadcn primitives (`@/components/ui/button`) with ARIA attributes, tooltips rely on Radix wrappers, and icons come from `lucide-react`. Match those conventions (aria labels, keyboard focus styles, consistent icon sizes).
- **Visual theming**: Theme data objects (`pokemonTheme.ts`) encapsulate gradient/palette tokens that components compose. When adding new themes, extend the `TypeTheme` map, never scatter raw colors in JSX.

## Server / MCP Practices
- **Single MCP surface**: `server/src/server.ts` instantiates one `McpServer` that defines widgets and tools. New capabilities should be defined via `server.widget(...)` or `server.tool(...)` in that module to centralize registration.
- **Schema validation**: Describe tool inputs with `zod` schemas (`z.string().describe(...)`) and always return a `CallToolResult` object containing `_meta`, `structuredContent`, and `content` pieces when applicable.
- **Data shaping helpers**: Keep external API calls in dedicated files (e.g., `server/src/pokedex.ts`). Normalize/clean remote data there (lowercase names, replace newlines, clamp stats) before handing it to widgets.
- **Express integration**: The Express server in `server/src/index.ts` wires the MCP middleware and Vite widgets dev server. Preserve this layering—middleware for `/mcp`, JSON body parsing first, dev tooling gated by `env.NODE_ENV`.
- **Environment management**: Use `@t3-oss/env-core` (`env.ts`) for configuration. Declare new env vars there and reference them through the typed `env`.
- **Error handling**: Catch and log errors in MCP handlers (`server.widget(..., async () => { try { ... } catch { ... } })`) and respond with `isError: true` plus a descriptive message so clients can render fallback UI.

## Tooling and Workflow
- **Scripts**: `pnpm dev` runs the MCP server with widgets dev server attached. `pnpm build` bundles both packages and copies web assets into `server/dist`. Use the scoped scripts (`pnpm --filter @apps-sdk-template/web build`, etc.) when working inside a package.
- **Linting/formatting**: ESLint + Prettier are configured for both packages; run `pnpm --filter @apps-sdk-template/web lint` or equivalent before shipping. Stick to the existing formatting—imports grouped, semicolons enforced by TypeScript compiler.
- **Testing manually**: There are no automated tests yet; validate widgets via ChatGPT preview (use `pnpm server:build` + `pnpm server:start` with `ngrok` as described in `server/src/index.ts`). Document manual verification steps in PRs/messages until automated tests exist.

## Definition of Done
- Features respect all rules above, export typed data to the client, handle errors, and include loading/empty states.
- UI additions live under the widget folder structure, use tailwind utilities, and keep accessibility attributes intact.
- Server updates include schema validation, telemetry logs where failures may happen, and do not leak secrets in responses.
- Update this file whenever overarching practices change so future agents share the same playbook.
