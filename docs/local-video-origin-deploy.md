# Local Video Origin Deployment

This branch runs the VOD platform as a single-server deployment: uploads, faststart processing, and playback all stay on the same server.

## Runtime Model

```text
Admin browser -> Next.js upload API -> local source disk
Next.js after() -> local ffmpeg faststart -> local public media disk
Student browser -> Nginx /media/* -> local MP4 file
```

No COS bucket, CDN domain, Tailscale relay worker, or media worker is required for this branch.

## Required Directories

```bash
sudo mkdir -p /var/lib/vod-media-source /var/www/vod-media
sudo chown -R vod:vod /var/lib/vod-media-source
sudo chown -R vod:www-data /var/www/vod-media
sudo chmod -R 750 /var/lib/vod-media-source
sudo chmod -R 755 /var/www/vod-media
```

Replace `vod` with the Linux user that runs `vod.service`.

## Required Environment Variables

```env
MEDIA_STORAGE_MODE=local
LOCAL_MEDIA_SOURCE_ROOT=/var/lib/vod-media-source
LOCAL_MEDIA_ROOT=/var/www/vod-media
LOCAL_MEDIA_BASE_URL=https://your-domain.example.com/media
LOCAL_MEDIA_SIGNING_SECRET=replace-with-a-long-random-secret
LOCAL_MEDIA_PLAY_EXPIRES_SECONDS=7200
```

Generate the secret with:

```bash
openssl rand -base64 32
```

## Nginx Media Location

Add this location to the HTTPS server block for your VOD domain:

```nginx
location /media/ {
    secure_link $arg_st,$arg_e;
    secure_link_md5 "$arg_e$uri YOUR_LOCAL_MEDIA_SIGNING_SECRET";

    if ($secure_link = "") { return 403; }
    if ($secure_link = "0") { return 410; }

    alias /var/www/vod-media/;
    types { video/mp4 mp4; }
    default_type application/octet-stream;
    add_header Cache-Control "private, max-age=0, no-store" always;
    add_header Accept-Ranges bytes always;
    try_files $uri =404;
}
```

Use the same value for `YOUR_LOCAL_MEDIA_SIGNING_SECRET` and `LOCAL_MEDIA_SIGNING_SECRET`.

## Deploy From GitHub

```bash
git clone https://github.com/watsonbkeel/vod.git
cd vod
git checkout local-vod
npm ci
npx prisma migrate deploy
npx prisma generate
npm run build
```

For standalone deployment:

```bash
rm -rf .next/standalone/.next/static
cp -a .next/static .next/standalone/.next/static
rm -rf .next/standalone/public
cp -a public .next/standalone/public
```

Then run `.next/standalone/server.js` with systemd, using the `.env` above.

## Upload Limits

Because uploads go through the same server in this mode, configure Nginx:

```nginx
client_max_body_size 2g;
proxy_request_buffering off;
proxy_read_timeout 3600s;
proxy_send_timeout 3600s;
```

For large courses, monitor disk usage:

```bash
df -h /var/lib/vod-media-source /var/www/vod-media
du -sh /var/lib/vod-media-source /var/www/vod-media
```
