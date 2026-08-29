---
name: bkeel-imagegen
description: Generate project image assets through the configured BKEEL-compatible GPT Image endpoint without placing API credentials in source-controlled files.
---

# BKEEL Image Generation

Use this project-local instruction when generating course covers, posters, and other bitmap assets for this repository.

## Credential handling

Never place an API key in this file, committed source, Markdown, shell history, browser code, or client-side environment variables.

The local operator configures these ignored environment variables in `/root/vod/vod/.env`:

```bash
BKEEL_IMAGE_API_KEY=...
BKEEL_IMAGE_BASE_URL=https://api.bkeel.com/v1
BKEEL_IMAGE_MODEL=og-image2-low
```

## BKEEL-compatible API behavior

This upstream does not return the standard OpenAI `data[].b64_json` response. It creates an asynchronous task:

1. `POST /images/generations` with `model`, `prompt`, `size`, and `output_format`.
2. Expect `202` and read `poll_url`.
3. Poll `https://api.bkeel.com{poll_url}` until `status` is `succeeded`.
4. Download `download_url` or `image_url` immediately.
5. Save the image under `public/assets/images/...`; do not use the upstream image URL in the website because it can expire.
6. Inspect format, dimensions, and image content before changing an asset reference.

Current available model names are `og-image2-low`, `og-image2-medium`, and `og-image2-high`. Use `og-image2-low` for drafts and `og-image2-medium` or `og-image2-high` for final production assets when the operator requests the added cost.

The generic bundled image CLI expects the standard OpenAI response format, so it cannot directly consume this upstream's asynchronous response. Use the documented asynchronous request, polling, and local download flow instead.

Before a generation run, read these values only from the current process environment:

```bash
export OPENAI_API_KEY="$BKEEL_IMAGE_API_KEY"
export OPENAI_BASE_URL="$BKEEL_IMAGE_BASE_URL"
```

Write final images to `public/assets/images/...`; use `tmp/imagegen/` only for temporary prompt files and task responses.

## Required validation

- Use 16:9 images for course covers, normally `2048x1152`.
- Do not overwrite an existing image unless the task explicitly requires replacement.
- Inspect the generated image before using it.
- Keep image prompts free of in-image text when the page renders text separately.
- Avoid visible logos, watermarks, copyrighted characters, recognizable brands, and identifiable children.
- Do not log, print, commit, or include signed URLs and credentials in final responses.
