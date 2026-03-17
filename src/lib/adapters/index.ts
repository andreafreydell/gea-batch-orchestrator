import { ExecutionAdapter } from "./types";
import { MockAdapter } from "./mock";
import { ClaudeAdapter } from "./claude";
import { getConfig } from "../config";

export function getAdapter(): ExecutionAdapter {
  const config = getConfig();
  if (config.anthropicApiKey) {
    return new ClaudeAdapter(config.anthropicApiKey);
  }
  return new MockAdapter();
}

export { MockAdapter, ClaudeAdapter };
export type { ExecutionAdapter };
