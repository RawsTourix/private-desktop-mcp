import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { writeFileAtomic } from "./logging.mjs";

const DPAPI_SCHEME = "windows-dpapi-current-user-v1";
function dpapi(operation, input) {
  if (!["Protect", "Unprotect"].includes(operation)) throw Error("Invalid secret operation");
  const systemRoot = process.env.SystemRoot || "C:\\Windows";
  const powershell = path.join(systemRoot, "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
  // The script is fixed; secret input travels via stdin, never command-line arguments.
  const script = `$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Security; $b=[Convert]::FromBase64String([Console]::In.ReadToEnd()); $r=[System.Security.Cryptography.ProtectedData]::${operation}($b,$null,[System.Security.Cryptography.DataProtectionScope]::CurrentUser); [Console]::Out.Write([Convert]::ToBase64String($r))`;
  const r = spawnSync(powershell, ["-NoLogo","-NoProfile","-NonInteractive","-EncodedCommand",Buffer.from(script,"utf16le").toString("base64")], {
    input, encoding:"utf8", timeout:10000, windowsHide:true, maxBuffer:4*1024*1024
  });
  if (r.error || r.status !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(String(r.stdout || "").trim())) {
    throw Error("Windows DPAPI failed; no plaintext fallback");
  }
  return r.stdout.trim();
}

export function encodeSecret(value, { platform=process.platform, protect=(s)=>dpapi("Protect",s) }={}) {
  const json=JSON.stringify(value);
  if (platform!=="win32") return json;
  return JSON.stringify({scheme:DPAPI_SCHEME,blob:protect(Buffer.from(json,"utf8").toString("base64"))});
}
export function decodeSecret(text, {platform=process.platform,unprotect=(s)=>dpapi("Unprotect",s)}={}) {
  const record=JSON.parse(text);
  if (platform!=="win32") return record;
  if (record?.scheme!==DPAPI_SCHEME || typeof record.blob!=="string") throw Error("Legacy or invalid Windows secret; revoke and re-pair or explicitly rotate the key");
  return JSON.parse(Buffer.from(unprotect(record.blob),"base64").toString("utf8"));
}
export function readSecretFile(file) {
  const stat=fs.lstatSync(file);
  if (!stat.isFile() || stat.isSymbolicLink()) throw Error("Invalid secret file");
  if (process.platform!=="win32" && (stat.mode & 0o077)) throw Error("Secret file permissions must be private");
  return decodeSecret(fs.readFileSync(file,"utf8"));
}
export function writeSecretFile(file,value) {
  writeFileAtomic(file,encodeSecret(value),{mode:0o600});
}
