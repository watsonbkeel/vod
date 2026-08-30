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
  it("waits for a server that becomes ready after two seconds", async () => {
    const server = createServer((_request, response) => {
      response.writeHead(200).end("ok");
    });
    const port = 39991;
    const url = `http://127.0.0.1:${port}/`;
    const listenTimer = setTimeout(() => server.listen(port, "127.0.0.1"), 2000);
    const resultPromise = runWaitForHttp(["--url", url, "--timeout-ms", "5000", "--interval-ms", "100"]);
    const result = await resultPromise;
    clearTimeout(listenTimer);
    await closeServer(server).catch(() => undefined);

    assert.equal(result.code, 0, result.output);
    assert.match(result.output, /READY_AFTER_MS=\d+/);
    assert.ok(Number(result.output.match(/READY_AFTER_MS=(\d+)/)?.[1]) >= 1900, result.output);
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
