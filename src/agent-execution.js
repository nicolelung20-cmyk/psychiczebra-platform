const MAX_WORKERS = 8;
const MAX_ATTEMPTS = 3;
const MAX_BACKOFF_MS = 2_000;
const TRANSIENT_CODES = new Set([
  "ETIMEDOUT",
  "ECONNRESET",
  "ECONNREFUSED",
  "EAI_AGAIN",
  "UND_ERR_CONNECT_TIMEOUT",
]);

function errorCode(error) {
  return typeof error?.name === "string" && error.name.trim()
    ? error.name
    : "Error";
}

function isTransient(error) {
  return errorCode(error) === "TimeoutError"
    || errorCode(error) === "ConnectionError"
    || TRANSIENT_CODES.has(error?.code);
}

async function runOne(task, sleepFn, baseDelayMs) {
  const maxAttempts = task.maxAttempts ?? 1;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const value = await task.run();
      return { taskId: task.taskId, status: "succeeded", attempts: attempt, value };
    } catch (error) {
      if (task.retrySafe && attempt < maxAttempts && isTransient(error)) {
        const delay = Math.min(baseDelayMs * (2 ** (attempt - 1)), MAX_BACKOFF_MS);
        try {
          await sleepFn(delay);
        } catch (sleepError) {
          return {
            taskId: task.taskId,
            status: "failed",
            attempts: attempt,
            errorCode: errorCode(sleepError),
          };
        }
        continue;
      }
      // Never return exception messages; they may contain secrets or customer data.
      return {
        taskId: task.taskId,
        status: "failed",
        attempts: attempt,
        errorCode: errorCode(error),
      };
    }
  }

  return {
    taskId: task.taskId,
    status: "failed",
    attempts: maxAttempts,
    errorCode: "RetryLimitReached",
  };
}

/**
 * Execute independent work units with bounded concurrency and stable result order.
 *
 * Callers must only submit tasks that do not depend on sibling mutable state.
 * Retries are disabled by default and require an explicit idempotency-safe
 * declaration from the caller.
 */
export async function executeIndependent(
  tasks,
  {
    maxWorkers = 4,
    sleepFn = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    baseDelayMs = 100,
  } = {},
) {
  if (!Array.isArray(tasks)) throw new TypeError("tasks must be an array");
  if (!Number.isInteger(maxWorkers) || maxWorkers < 1 || maxWorkers > MAX_WORKERS) {
    throw new RangeError("maxWorkers must be an integer from 1 to 8");
  }
  if (typeof sleepFn !== "function") throw new TypeError("sleepFn must be a function");
  if (typeof baseDelayMs !== "number" || !Number.isFinite(baseDelayMs) || baseDelayMs < 0) {
    throw new RangeError("baseDelayMs must be a finite non-negative number");
  }

  const ids = new Set();
  for (const task of tasks) {
    if (!task || typeof task.taskId !== "string" || !task.taskId.trim()) {
      throw new TypeError("each task requires a non-empty taskId");
    }
    if (ids.has(task.taskId)) throw new TypeError("taskId values must be unique");
    ids.add(task.taskId);
    if (typeof task.run !== "function") throw new TypeError("each task requires a run function");
    const retrySafe = task.retrySafe ?? false;
    const maxAttempts = task.maxAttempts ?? 1;
    if (typeof retrySafe !== "boolean") throw new TypeError("retrySafe must be a boolean");
    if (!Number.isInteger(maxAttempts) || maxAttempts < 1 || maxAttempts > MAX_ATTEMPTS) {
      throw new RangeError("maxAttempts must be an integer from 1 to 3");
    }
    if (!retrySafe && maxAttempts !== 1) {
      throw new TypeError("maxAttempts greater than 1 requires retrySafe=true");
    }
  }

  if (tasks.length === 0) return [];

  const results = new Array(tasks.length);
  let nextIndex = 0;
  const worker = async () => {
    while (nextIndex < tasks.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await runOne(tasks[index], sleepFn, baseDelayMs);
    }
  };

  const workerCount = Math.min(maxWorkers, tasks.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}
