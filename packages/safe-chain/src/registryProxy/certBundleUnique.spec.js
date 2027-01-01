import { it, mock } from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

it("keeps CA bundles created in the same millisecond independent", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "safe-chain-unique-"));
  const previousTmp = process.env.TMPDIR;
  process.env.TMPDIR = tmpDir;
  const now = mock.method(Date, "now", () => 1767225600000);
  const first = await import("./certBundle.js?instance=first");
  const second = await import("./certBundle.js?instance=second");
  try {
    const firstPath = first.getCombinedCaBundlePath();
    const secondPath = second.getCombinedCaBundlePath();
    assert.notStrictEqual(firstPath, secondPath);

    first.cleanupCertBundle();
    assert.strictEqual(fs.existsSync(firstPath), false);
    assert.ok(fs.existsSync(secondPath), "Cleaning up one bundle removed another");

    second.cleanupCertBundle();
    assert.strictEqual(fs.existsSync(secondPath), false);
  } finally {
    now.mock.restore();
    if (previousTmp === undefined) delete process.env.TMPDIR;
    else process.env.TMPDIR = previousTmp;
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
