#!/usr/bin/env python3
import json
import os
import queue
import shutil
import subprocess
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


TOKEN = os.environ.get("MEDIA_WORKER_TOKEN", "")
BIND_HOST = os.environ.get("MEDIA_WORKER_BIND_HOST", "100.117.92.13")
PORT = int(os.environ.get("MEDIA_WORKER_PORT", "7319"))
WORK_DIR = Path(os.environ.get("MEDIA_WORK_DIR", "/root/vod"))
MEDIA_STORE_DIR = Path(os.environ.get("MEDIA_STORE_DIR", "/var/www/vod-media"))
FFMPEG = os.environ.get("MEDIA_FFMPEG_PATH", "/root/vod/bin/ffmpeg")
FFPROBE = os.environ.get("MEDIA_FFPROBE_PATH", "/root/vod/bin/ffprobe")
CURL_LIMIT_RATE = os.environ.get("MEDIA_CURL_LIMIT_RATE", "120M")
MIN_FREE_DISK_MB = int(os.environ.get("MEDIA_MIN_FREE_DISK_MB", "4096"))
QUEUE_MAX_SIZE = int(os.environ.get("MEDIA_QUEUE_MAX_SIZE", "20"))

jobs = queue.Queue(maxsize=QUEUE_MAX_SIZE)


def log(message):
    print(f"[{time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}] {message}", flush=True)


def redact(value):
    if not isinstance(value, str):
        return value
    parts = []

    for part in value.split():
        if ".myqcloud.com/" in part:
            parts.append("<cos-signed-url>")
        else:
            parts.append(part)

    return " ".join(parts)


def json_response(handler, status, payload):
    body = json.dumps(payload).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json")
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


def require_string(payload, key):
    value = payload.get(key)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{key} is required")
    return value.strip()


def run_command(args, cwd):
    subprocess.run(args, cwd=cwd, check=True)


def write_curl_config(path, url, output=None, upload_file=None):
    lines = [
        "fail",
        "location",
        "retry = 3",
        "retry-delay = 2",
        "connect-timeout = 20",
        f"limit-rate = {CURL_LIMIT_RATE}",
        f"url = {json.dumps(url)}",
    ]

    if output:
        lines.append(f"output = {json.dumps(str(output))}")
    if upload_file:
        lines.extend(
            [
                "request = PUT",
                "header = \"Content-Type: video/mp4\"",
                "header = \"Cache-Control: public, max-age=604800\"",
                f"data-binary = @{upload_file}",
            ],
        )

    path.write_text("\n".join(lines) + "\n")
    path.chmod(0o600)


def check_free_disk():
    usage = shutil.disk_usage(WORK_DIR)
    free_mb = usage.free // 1024 // 1024
    if free_mb < MIN_FREE_DISK_MB:
        raise RuntimeError(f"free disk {free_mb}MB below threshold {MIN_FREE_DISK_MB}MB")


def safe_relay_object_path(value, asset_id):
    path = value.strip() if isinstance(value, str) and value.strip() else f"videos/{asset_id}/index.mp4"
    if path.startswith("/") or ".." in Path(path).parts:
        raise ValueError("invalid relayObjectPath")
    if not path.endswith(".mp4"):
        raise ValueError("relayObjectPath must end with .mp4")
    return path


def callback(job, payload):
    data = json.dumps(payload).encode("utf-8")
    request = urllib.request.Request(
        job["callbackUrl"],
        data=data,
        method="POST",
        headers={
            "Authorization": f"Bearer {job['callbackToken']}",
            "Content-Type": "application/json",
            "User-Agent": "vod-media-worker/1.0",
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            response.read()
            if response.status >= 300:
                raise RuntimeError(f"callback HTTP {response.status}")
    except urllib.error.HTTPError as err:
        raise RuntimeError(f"callback HTTP {err.code}") from err


def probe(output_path):
    result = subprocess.run(
        [FFPROBE, "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(output_path)],
        check=True,
        capture_output=True,
        text=True,
    )
    metadata = json.loads(result.stdout)
    streams = metadata.get("streams") or []
    video = next((stream for stream in streams if stream.get("codec_type") == "video"), {})
    audio = next((stream for stream in streams if stream.get("codec_type") == "audio"), {})
    fmt = metadata.get("format") or {}

    def positive_int(value):
        try:
            parsed = round(float(value))
            return parsed if parsed > 0 else None
        except (TypeError, ValueError):
            return None

    return {
        "durationSec": positive_int(fmt.get("duration")),
        "videoCodec": video.get("codec_name"),
        "audioCodec": audio.get("codec_name"),
        "width": positive_int(video.get("width")),
        "height": positive_int(video.get("height")),
        "bitrate": positive_int(fmt.get("bit_rate") or video.get("bit_rate")),
    }


def process_job(job):
    asset_id = job["assetId"]
    job_dir = WORK_DIR / f"faststart-{asset_id}"
    source_path = job_dir / "source.mp4"
    output_path = job_dir / "index.mp4"
    download_config_path = job_dir / "download.curl"
    upload_config_path = job_dir / "upload.curl"
    relay_object_path = safe_relay_object_path(job.get("relayObjectPath"), asset_id)
    relay_output_path = MEDIA_STORE_DIR / relay_object_path

    try:
        log(f"start {asset_id}")
        check_free_disk()
        job_dir.mkdir(parents=True, exist_ok=True)
        for item in (source_path, output_path):
            if item.exists():
                item.unlink()

        write_curl_config(download_config_path, job["sourceGetUrl"], output=source_path)
        run_command(["curl", "--config", str(download_config_path)], job_dir)
        run_command(
            [
                "ionice",
                "-c2",
                "-n7",
                "nice",
                "-n",
                "10",
                FFMPEG,
                "-y",
                "-i",
                str(source_path),
                "-c",
                "copy",
                "-movflags",
                "+faststart",
                str(output_path),
            ],
            job_dir,
        )
        metadata = probe(output_path)
        write_curl_config(upload_config_path, job["targetPutUrl"], upload_file=output_path)
        run_command(["curl", "--config", str(upload_config_path)], job_dir)
        size_bytes = output_path.stat().st_size
        relay_output_path.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(output_path, relay_output_path)
        relay_output_path.chmod(0o644)
        callback(
            job,
            {
                "assetId": asset_id,
                "status": "mp4_ready",
                "targetObjectKey": job["targetObjectKey"],
                "sizeBytes": size_bytes,
                "relayObjectPath": relay_object_path,
                "relaySizeBytes": relay_output_path.stat().st_size,
                **metadata,
            },
        )
        shutil.rmtree(job_dir, ignore_errors=True)
        log(f"done {asset_id} {size_bytes} bytes")
    except Exception as exc:
        shutil.rmtree(job_dir, ignore_errors=True)
        message = redact(str(exc))[:500]
        log(f"failed {asset_id}: {message}")
        try:
            callback(job, {"assetId": asset_id, "status": "failed", "error": message})
        except Exception as callback_exc:
            log(f"callback failed {asset_id}: {redact(str(callback_exc))[:500]}")


def worker_loop():
    while True:
        job = jobs.get()
        try:
            process_job(job)
        finally:
            jobs.task_done()


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        log(fmt % args)

    def do_GET(self):
        if self.path == "/healthz":
            json_response(self, 200, {"ok": True, "queue": jobs.qsize()})
            return
        json_response(self, 404, {"error": "not found"})

    def do_POST(self):
        if self.path != "/jobs/faststart":
            json_response(self, 404, {"error": "not found"})
            return
        if not TOKEN or self.headers.get("Authorization") != f"Bearer {TOKEN}":
            json_response(self, 401, {"error": "unauthorized"})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
            payload = json.loads(self.rfile.read(length))
            job = {
                "assetId": require_string(payload, "assetId"),
                "sourceObjectKey": require_string(payload, "sourceObjectKey"),
                "targetObjectKey": require_string(payload, "targetObjectKey"),
                "relayObjectPath": payload.get("relayObjectPath"),
                "sourceGetUrl": require_string(payload, "sourceGetUrl"),
                "targetPutUrl": require_string(payload, "targetPutUrl"),
                "callbackUrl": require_string(payload, "callbackUrl"),
                "callbackToken": require_string(payload, "callbackToken"),
            }
            jobs.put_nowait(job)
        except queue.Full:
            json_response(self, 503, {"error": "queue full"})
            return
        except Exception as exc:
            json_response(self, 400, {"error": str(exc)[:200]})
            return

        log(f"queued {job['assetId']} size={jobs.qsize()}")
        json_response(self, 202, {"ok": True, "assetId": job["assetId"], "queue": jobs.qsize()})


def main():
    if not TOKEN:
        raise SystemExit("MEDIA_WORKER_TOKEN is required")
    if not WORK_DIR.exists():
        raise SystemExit(f"{WORK_DIR} does not exist")
    MEDIA_STORE_DIR.mkdir(parents=True, exist_ok=True)

    threading.Thread(target=worker_loop, daemon=True).start()
    server = ThreadingHTTPServer((BIND_HOST, PORT), Handler)
    log(f"media worker listening on {BIND_HOST}:{PORT}")
    server.serve_forever()


if __name__ == "__main__":
    main()
