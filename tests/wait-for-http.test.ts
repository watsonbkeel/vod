import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { describe, it } from "node:test";
import path from "node:path";

const root = path.resolve(__dirname, "..");
const script = path.join(root, "scripts", "wait-for-http.cjs");

function runWaitForHttp(args: string[]) {
  return new Promise<{ code: number | null; output: string }>((resolve) => {
    const child = spawn(process.execPath, [script, ...args], { cwd: root });
    let output = "";
    child.stdout.on("data", (chunk) => {
      output += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      output += chunk.toString();
    });
    child.on("close", (code) => resolve({ code, output }));
  });
}

function startWaitForHttp(args: string[]) {
  let output = "";
  const child = spawn(process.execPath, [script, ...args], { cwd: root });
  child.stdout.on("data", (chunk) => {
    output += chunk.toString();
  });
  child.stderr.on("data", (chunk) => {
    output += chunk.toString();
  });
  const result = new Promise<{ code: number | null; output: string }>((resolve) => {
    child.on("close", (code) => resolve({ code, output }));
  });
  return { child, result };
}

async function startServer(handler: (request: import("node:http").IncomingMessage, response: import("node:http").ServerResponse) => void) {
  const server = createServer(handler);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  return { server, url: `http://127.0.0.1:${address.port}/` };
}

async function closeServer(server: Server) {
  server.close();
  await once(server, "close");
}

describe("wait-for-http readiness probe", () => {
  it("does not succeed on 503 and succeeds after the server is explicitly opened", async () => {
    let ready = false;
    let requestCount = 0;
    let resolveSecondRequest: (() => void) | undefined;
    let resolveThirdRequest: (() => void) | undefined;
    const secondRequest = new Promise<void>((resolve) => {
      resolveSecondRequest = resolve;
    });
    const thirdRequest = new Promise<void>((resolve) => {
      resolveThirdRequest = resolve;
    });
    const server = createServer((_request, response) => {
      requestCount += 1;
      const status = ready ? 200 : 503;
      response.writeHead(status).end(status === 200 ? "ready" : "not ready");
      if (requestCount === 2) {
        resolveSecondRequest?.();
      }
      if (requestCount === 3) {
        resolveThirdRequest?.();
      }
    });
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    const { child, result: resultPromise } = startWaitForHttp([
      "--url",
      `http://127.0.0.1:${address.port}/`,
      "--timeout-ms",
      "5000",
      "--interval-ms",
      "100",
    ]);

    await secondRequest;
    assert.equal(child.exitCode, null, "probe must still be running after receiving only 503 responses");
    assert.equal(ready, false);
    ready = true;
    await thirdRequest;
    const result = await resultPromise;
    await closeServer(server).catch(() => undefined);

    assert.equal(result.code, 0, result.output);
    assert.ok(requestCount >= 3, `expected at least 3 probe requests, received ${requestCount}`);
    assert.match(result.output, /READY_AFTER_MS=\d+/);
    const elapsedMs = Number(result.output.match(/READY_AFTER_MS=(\d+)/)?.[1]);
    assert.ok(Number.isInteger(elapsedMs) && elapsedMs >= 0 && elapsedMs < 5000, result.output);
  });

  it("fails within the timeout when the address never accepts connections", async () => {
    const startedAt = Date.now();
    const result = await runWaitForHttp(["--url", "http://127.0.0.1:59999/", "--timeout-ms", "350", "--interval-ms", "100"]);

    assert.notEqual(result.code, 0);
    assert.ok(Date.now() - startedAt < 2000);
    assert.match(result.output, /TIMEOUT|CONNECTION|fetch failed/i);
  });

  it("treats HTTP 500 as not ready", async () => {
    const { server, url } = await startServer((_request, response) => {
      response.writeHead(500).end("not ready");
    });
    const result = await runWaitForHttp(["--url", url, "--timeout-ms", "350", "--interval-ms", "100"]);
    await closeServer(server);

    assert.notEqual(result.code, 0);
    assert.match(result.output, /status=500|TIMEOUT/i);
  });

  it("rejects a missing URL with an explicit usage error", async () => {
    const result = await runWaitForHttp(["--timeout-ms", "100"]);

    assert.equal(result.code, 2);
    assert.match(result.output, /--url/i);
  });
});
