# Tracing setup

## Surface and entry points

The first screen a project without traces sees on Traces, Observations and Events. Each page keeps its own `traces.hasTracingConfigured` check and, while it says no, renders `components/onboarding/TracesOnboarding`, which mounts `ConnectedTracingSetup` with the page's name. Once the check says yes, the page renders its table, and `hooks/useFirstTraceReceived` decides whether the header shows `components/FirstTraceHeader`: "First trace received" and one next step, "Connect a model to run your first eval", which opens the app's model connection dialog. The next step shows only for people who can add a model connection (`llmApiKeys:create`), where evaluation isn't hidden from the navigation, on screens wider than a phone's (`hooks/useIsNextStepAllowed`); a click on it or its close hides it for the rest of the visit.

## Structure

- `TracingSetup.tsx`: the pure view. It takes the setup state, the keys state and one callback per action; it never
  fetches, stores or tracks, so every state is a story.
- `ConnectedTracingSetup.tsx`: the setup's only impure part. Keys, visit memory, the remembered Open in tool, the clipboard, links and events.
- `components/FirstTraceHeader`: the table side's impure part. Visit memory, the next step's events, and the trigger for the model connection dialog; `FirstTraceNextStep` is its pure button.
- `components/`: one component per folder, each with its story when it has states of its own.
- `fns/`: pure functions with their tests: the reducer, the key snippets per coding agent, the heading, the keys
  step's description.
- `constants/`: the coding agents (install steps and where each plugin reads its keys), guide links, logos.
- `hooks/`: `useSetupKeys` (read the key list once, create on a pick), `useFirstTraceReceived`, `useIsNextStepAllowed`.
- `store/setupVisitStore.ts`: visit memory.

## External consumers

- `features/open-in-agent/`: the prompt, the Open in button and its hook. This feature only consumes it.
- The three pages import `ConnectedTracingSetup` (through `TracesOnboarding`), `useFirstTraceReceived` and `components/FirstTraceHeader`.
- `features/public-api`'s `CreateLLMApiKeyDialogController`: the next step opens the app's model connection dialog through it, as it is.

## State ownership

- Server data stays in tRPC: the key list (`projectApiKeys.byProjectId`, read once, only when the user may create
  keys) and key creation (`projectApiKeys.create`). A failed read is its own state, never "no keys".
- `store/setupVisitStore.ts` owns, per project and until a reload: the setup's progress (path, agent, ticks, how the prompt left), the keys made in this visit with their secret, whether the setup was shown, whether "first trace seen" went out, and whether the next step was dismissed. Progress changes go through its `dispatch`, which runs `fns/tracingSetupReducer`; leaving the page and coming back shows the setup where it was.
- The remembered Open in tool lives in local storage (`useOpenInAgent`).
- Show secret is view state in the step components.

## Performance and stability

The page's 10-second check is the only polling, and it stays in the page. The setup subscribes to its own project's
visit only, so a check answer re-renders the page, not the steps, unless the answer changed.

## Development context

`.agents/skills/frontend-large-feature-architecture`, `.agents/skills/posthog-instrumentation` (the events are typed
in `tracingSetupAnalytics.ts`), and `.agents/skills/storybook` for the stories. The custom buttons (`ArrowButton`,
`ActionPill`) are kept local on purpose until a design-system variant is agreed.
