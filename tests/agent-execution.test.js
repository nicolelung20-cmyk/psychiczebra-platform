import test from "node:test";
import assert from "node:assert/strict";
import { createExecutionQueue, executeIndependent } from "../src/agent-execution.js";

test("runs independent tasks concurrently and returns results in input order", async () => {
  let started = 0;
  let release;
  let timeout;
  const gate = new Promise((resolve, reject) => {
    release = resolve;
    timeout = setTimeout(() => reject(new Error("tasks did not overlap")), 500);
  });
  const work = async (value, delay = 0) => {
    started += 1;
    if (started === 2) {
      clearTimeout(timeout);
      release();
    }
    await gate;
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    return value;
  };

  const results = await executeIndependent([
    { taskId: "first", run: () => work("one", 10) },
    { taskId: "second", run: () => work("two") },
  ], { maxWorkers: 2 });

  assert.deepEqual(results.map((result) => result.taskId), ["first", "second"]);
  assert.deepEqual(results.map((result) => result.value), ["one", "two"]);
  assert.ok(results.every((result) => result.status === "succeeded"));
});

test("isolates task failures and does not expose exception messages", async () => {
  const results = await executeIndependent([
    { taskId: "bad", run: async () => { throw new Error("private-token"); } },
    { taskId: "good", run: async () => "ok" },
  ], { maxWorkers: 2 });

  assert.equal(results[0].status, "failed");
  assert.equal(results[0].errorCode, "Error");
  assert.equal(JSON.stringify(results[0]).includes("private-token"), false);
  assert.equal(results[1].status, "succeeded");
  assert.equal(results[1].value, "ok");
});

test("retries only explicitly retry-safe transient failures with capped backoff", async () => {
  let calls = 0;
  const delays = [];
  const results = await executeIndependent([{
    taskId: "safe",
    retrySafe: true,
    maxAttempts: 3,
    run: async () => {
      calls += 1;
      if (calls === 1) throw Object.assign(new Error("temporary"), { code: "ETIMEDOUT" });
      return "done";
    },
  }], { sleepFn: async (ms) => delays.push(ms), baseDelayMs: 25 });

  assert.equal(results[0].status, "succeeded");
  assert.equal(results[0].attempts, 2);
  assert.equal(results[0].value, "done");
  assert.deepEqual(delays, [25]);
});

test("never retries an operation unless retry safety is explicit", async () => {
  let calls = 0;
  const results = await executeIndependent([{
    taskId: "write",
    run: async () => {
      calls += 1;
      throw Object.assign(new Error("unknown outcome"), { code: "ECONNRESET" });
    },
  }]);

  assert.equal(results[0].status, "failed");
  assert.equal(results[0].attempts, 1);
  assert.equal(calls, 1);
});

test("rejects duplicate IDs and unsafe retry configuration before invoking work", async () => {
  let called = false;
  await assert.rejects(
    executeIndependent([
      { taskId: "same", run: async () => { called = true; } },
      { taskId: "same", run: async () => { called = true; } },
    ]),
    /unique/,
  );
  await assert.rejects(
    executeIndependent([{ taskId: "unsafe", run: async () => {}, maxAttempts: 2 }]),
    /retrySafe/,
  );
  assert.equal(called, false);
});


test("persistent queue caps concurrent work and drains queued tasks", async () => {
  const queue = createExecutionQueue({ maxWorkers: 2 });
  let active = 0;
  let peak = 0;
  const work = (taskId) => queue.enqueue({
    taskId,
    run: async () => {
      active += 1;
      peak = Math.max(peak, active);
      await new Promise((resolve) => setTimeout(resolve, 15));
      active -= 1;
      return taskId;
    },
  });

  const results = await Promise.all([work("a"), work("b"), work("c")]);
  assert.deepEqual(results.map((result) => result.status), ["succeeded", "succeeded", "succeeded"]);
  assert.equal(peak, 2);
  assert.deepEqual(queue.snapshot(), { active: 0, pending: 0, maxWorkers: 2 });
});

test("queue continues after a failed task and reports sanitized status", async () => {
  const queue = createExecutionQueue({ maxWorkers: 1 });
  const results = await Promise.all([
    queue.enqueue({ taskId: "bad", run: async () => { throw new Error("secret-value"); } }),
    queue.enqueue({ taskId: "good", run: async () => "ok" }),
  ]);

  assert.equal(results[0].status, "failed");
  assert.equal(results[0].errorCode, "Error");
  assert.equal(JSON.stringify(results[0]).includes("secret-value"), false);
  assert.equal(results[1].status, "succeeded");
});
