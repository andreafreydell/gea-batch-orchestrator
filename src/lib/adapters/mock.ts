import { ExecutionAdapter } from "./types";
import { ExecutionResult, BatchJob } from "../types";

export class MockAdapter implements ExecutionAdapter {
  name = "mock";

  async execute(job: BatchJob): Promise<ExecutionResult> {
    // Simulate processing time (1-3 seconds)
    const delay = 1000 + Math.random() * 2000;
    await new Promise((resolve) => setTimeout(resolve, delay));

    return {
      outputText: `[MOCK] Completed "${job.name}" for ${job.department}.\nInput: ${job.inputSpec.slice(0, 200)}\nProcessed at: ${new Date().toISOString()}`,
      outputArtifacts: [],
      tokenEstimate: Math.floor(Math.random() * 5000) + 500,
    };
  }
}
