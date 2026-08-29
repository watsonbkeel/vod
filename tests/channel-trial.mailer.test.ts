import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createConfiguredMailer } from "@/lib/channel-trial/mailer";

describe("channel report mailer", () => {
  it("does not require SMTP during build or when configuration is absent", async () => {
    const mailer = createConfiguredMailer({});
    assert.equal(mailer.configured, false);
    await assert.rejects(() => mailer.send({ to: "watson@example.com", subject: "test", html: "<p>test</p>" }), /SMTP/);
  });
});
