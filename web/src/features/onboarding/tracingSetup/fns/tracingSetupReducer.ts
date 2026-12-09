import { CODING_AGENTS } from "../constants/codingAgents";
import type {
  SetupProgress,
  TracingSetupAction,
  TracingSetupState,
} from "../types";

const NOTHING_DONE: Pick<SetupProgress, "done" | "via"> = {
  done: { prompt: false, install: false, env: false },
  via: { copied: false, openedInTool: false },
};

/** tracingSetupReducer moves the setup between its steps; side effects (keys, events, clipboard) belong to the caller. */
export function tracingSetupReducer(
  state: TracingSetupState,
  action: TracingSetupAction,
): TracingSetupState {
  if (state.step === "choice") {
    if (action.type !== "pickPath") return state;
    return {
      step: "setup",
      path: action.path,
      agent: "claudeCode",
      ...NOTHING_DONE,
    };
  }
  switch (action.type) {
    case "pickPath":
      return state;
    case "switchPath":
      if (action.path === state.path) return state;
      return {
        ...state,
        path: action.path,
        done: { ...state.done, prompt: false, install: false },
      };
    case "pickAgent":
      if (state.path !== "codingAgent" || action.agent === state.agent)
        return state;
      return {
        ...state,
        agent: action.agent,
        done: { ...state.done, install: false },
      };
    case "copyPrompt":
      return {
        ...state,
        done: { ...state.done, prompt: true },
        via: { ...state.via, copied: true },
      };
    case "openInTool":
      return {
        ...state,
        done: { ...state.done, prompt: true },
        via: { ...state.via, openedInTool: true },
      };
    case "copyInstall":
      if (state.path !== "codingAgent") return state;
      return { ...state, done: { ...state.done, install: true } };
    case "copyEnv": {
      // Claude Code and Cursor take the keys in their install command, so one copy does both steps.
      const isWithInstall =
        state.path === "codingAgent" &&
        CODING_AGENTS[state.agent].keysTarget.kind === "command";
      return {
        ...state,
        done: {
          ...state.done,
          env: true,
          install: state.done.install || isWithInstall,
        },
      };
    }
  }
}
