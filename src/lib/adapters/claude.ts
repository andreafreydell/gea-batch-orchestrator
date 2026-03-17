import { ExecutionAdapter } from "./types";
import { ExecutionResult, BatchJob } from "../types";

export class ClaudeAdapter implements ExecutionAdapter {
  name = "claude";
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async execute(job: BatchJob): Promise<ExecutionResult> {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        messages: [
          {
            role: "user",
            content: job.inputSpec,
          },
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Claude API error ${response.status}: ${err}`);
    }

    const data = await response.json();
    const text =
      data.content
        ?.filter((b: any) => b.type === "text")
        .map((b: any) => b.text)
        .join("\n") || "";

    const inputTokens = data.usage?.input_tokens || 0;
    const outputTokens = data.usage?.output_tokens || 0;

    return {
      outputText: text,
      outputArtifacts: [],
      tokenEstimate: inputTokens + outputTokens,
    };
  }
}
