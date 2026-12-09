import { INITIAL_TRACING_SETUP } from "../constants/initialTracingSetup";
import { tracingSetupReducer } from "./tracingSetupReducer";
import type { TracingSetupAction, TracingSetupState } from "../types";

const run = (...actions: TracingSetupAction[]) =>
  actions.reduce<TracingSetupState>(tracingSetupReducer, INITIAL_TRACING_SETUP);

describe("tracingSetupReducer", () => {
  it("leaves the choice only by picking a path, starting with a coding agent and nothing done", () => {
    expect(run({ type: "copyPrompt" })).toEqual({ step: "choice" });
    expect(run({ type: "pickPath", path: "app" })).toMatchObject({
      step: "setup",
      path: "app",
      done: { prompt: false, install: false, env: false },
    });
  });

  it("records how the prompt left: copied, opened in a tool, or both", () => {
    const state = run(
      { type: "pickPath", path: "app" },
      { type: "openInTool" },
      { type: "copyPrompt" },
    );
    expect(state).toMatchObject({
      done: { prompt: true },
      via: { copied: true, openedInTool: true },
    });
  });

  it("switching path clears the prompt and install ticks but keeps the keys tick", () => {
    const state = run(
      { type: "pickPath", path: "app" },
      { type: "copyPrompt" },
      { type: "copyEnv" },
      { type: "switchPath", path: "codingAgent" },
    );
    expect(state).toMatchObject({
      path: "codingAgent",
      done: { prompt: false, install: false, env: true },
    });
  });

  it("picking another coding agent clears its install tick", () => {
    const state = run(
      { type: "pickPath", path: "codingAgent" },
      { type: "copyInstall" },
      { type: "pickAgent", agent: "cursor" },
    );
    expect(state).toMatchObject({ agent: "cursor", done: { install: false } });
  });

  it("ignores actions that belong to the other path", () => {
    const onApp = run({ type: "pickPath", path: "app" });
    expect(tracingSetupReducer(onApp, { type: "copyInstall" })).toBe(onApp);
    expect(
      tracingSetupReducer(onApp, { type: "pickAgent", agent: "codex" }),
    ).toBe(onApp);
  });

  it("one copy of a plugin's install-and-keys block ticks both steps", () => {
    const pick = { type: "pickPath", path: "codingAgent" } as const;
    expect(run(pick, { type: "copyEnv" })).toMatchObject({
      agent: "claudeCode",
      done: { install: true, env: true },
    });
    expect(
      run(pick, { type: "pickAgent", agent: "codex" }, { type: "copyEnv" }),
    ).toMatchObject({ done: { install: false, env: true } });
  });
});
