import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { findNativeBinary } from "../bin/workspace-index.mjs";
test("native binary selection requires explicit path and matching hash", () => {
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"pcc-native-trust-"));
 try {
  const bin=path.join(dir,"candidate");
  fs.writeFileSync(bin,"inert test data");
  const hash=crypto.createHash("sha256").update(fs.readFileSync(bin)).digest("hex");
  assert.equal(findNativeBinary({env:{}}),null);
  assert.equal(findNativeBinary({env:{PCC_NATIVE_BIN:bin}}),null);
  assert.equal(findNativeBinary({env:{PCC_NATIVE_BIN:bin,PCC_NATIVE_SHA256:hash}}),bin);
  fs.writeFileSync(bin,"changed");
  assert.equal(findNativeBinary({env:{PCC_NATIVE_BIN:bin,PCC_NATIVE_SHA256:hash}}),null);
 } finally {fs.rmSync(dir,{recursive:true,force:true});}
});
