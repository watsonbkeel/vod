#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */

const { request } = require("node:http");
const { request: requestTls } = require("node:https");

function usage(message) {
  if (message) {
    console.error(`ERROR ${message}`);
  }
  console.error(
    "Usage: wait-for-http.cjs --url <url> [--timeout-ms <ms>] [--interval-ms <ms>] [--pid <pid>]",
  );
  process.exit(2);
}

function parseArgs(argv) {
  const values = {};
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (!argument.startsWith("--")) {
      usage(`unexpected argument: ${argument}`);
    }
    const name = argument.slice(2);
    if (name === "help") {
      usage();
    }
    const value = argv[index + 1];
    if (!value || value.startsWith("--")) {
      usage(`missing value for --${name}`);
    }
    values[name] = value;
    index += 1;
  }
  if (!values.url) {
    usage("--url is required");
  }

  const timeoutMs = Number(values["timeout-ms"] || 30000);
  const intervalMs = Number(values["interval-ms"] || 250);
  const pid = values.pid === undefined ? undefined : Number(values.pid);
  if (
    !Number.isInteger(timeoutMs) ||
    timeoutMs <= 0 ||
    !Number.isInteger(intervalMs) ||
    intervalMs <= 0 ||
    (pid !== undefined && (!Number.isInteger(pid) || pid <= 0))
  ) {
    usage("timeout, interval, and pid must be positive integers");
  }

  let url;
  try {
    url = new URL(values.url);
  } catch {
    usage("url must be a valid HTTP or HTTPS URL");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    usage("url must use http or https");
  }

  return { url, timeoutMs, intervalMs, pid };
}

function processIsRunning(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    if (error && error.code === "EPERM") {
      return true;
    }
    return false;
  }
}

function probe(url, timeoutMs) {
  return new Promise((resolve) => {
    const transport = url.protocol === "https:" ? requestTls : request;
    const requestUrl = new URL(url);
    const requestOptions = {
      protocol: requestUrl.protocol,
      hostname: requestUrl.hostname,
      port: requestUrl.port || undefined,
      path: `${requestUrl.pathname}${requestUrl.search}`,
      method: "GET",
      headers: { "User-Agent": "vod-readiness-probe/1.0" },
    };
    const startedAt = Date.now();
    const clientRequest = transport(requestOptions, (response) => {
      response.resume();
      resolve({
        ok: response.statusCode >= 200 && response.statusCode < 400,
        detail: `status=${response.statusCode}`,
      });
    });
    clientRequest.setTimeout(timeoutMs, () => {
      clientRequest.destroy(new Error("request timeout"));
    });
    clientRequest.on("error", (error) => {
      resolve({
        ok: false,
        detail: `connection=${error.code || error.message || "error"}`,
      });
    });
    clientRequest.end();
    void startedAt;
  });
}

function sleep(delayMs) {
  return new Promise((resolve) => setTimeout(resolve, delayMs));
}

async function main() {
  const { url, timeoutMs, intervalMs, pid } = parseArgs(process.argv.slice(2));
  const startedAt = Date.now();
  const deadline = startedAt + timeoutMs;
  let lastDetail = "no response";

  while (Date.now() <= deadline) {
    if (pid !== undefined && !processIsRunning(pid)) {
      console.error(`PROCESS_EXITED pid=${pid} elapsed_ms=${Date.now() - startedAt}`);
      process.exit(1);
    }

    const result = await probe(url, Math.max(1, Math.min(intervalMs, deadline - Date.now())));
    lastDetail = result.detail;
    if (result.ok) {
      console.log(`READY_AFTER_MS=${Date.now() - startedAt} ${result.detail}`);
      process.exit(0);
    }

    if (Date.now() >= deadline) {
      break;
    }
    await sleep(Math.min(intervalMs, deadline - Date.now()));
  }

  console.error(
    `TIMEOUT_AFTER_MS=${Date.now() - startedAt} last_check=${lastDetail} url=${url.origin}${url.pathname}`,
  );
  process.exit(1);
}

main().catch((error) => {
  console.error(`READINESS_ERROR=${error instanceof Error ? error.message : "unknown error"}`);
  process.exit(1);
});
