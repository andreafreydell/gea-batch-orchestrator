import { ExecutionResult, BatchJob } from "../types";

export interface ExecutionAdapter {
  name: string;
  execute(job: BatchJob): Promise<ExecutionResult>;
}
