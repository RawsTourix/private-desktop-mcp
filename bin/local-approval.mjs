import readline from "node:readline/promises";
import crypto from "node:crypto";

// Deliberately narrow: even some nominally read-only tools can access private
// screenshots, network data or other sessions. Annotations are not authorization.
const SAFE_READS = new Set(["read_file","read_multiple_files","list_directory","get_file_info","turbo_read_files","turbo_search","turbo_tree"]);
const SAFE_METHODS = new Set(["initialize","ping","tools/list","notifications/initialized","notifications/cancelled","resources/list","prompts/list"]);
export function needsLocalApproval(rpc) {
  if (!rpc || typeof rpc.method!=="string") return true;
  if (rpc.method!=="tools/call") return !SAFE_METHODS.has(rpc.method);
  // Batch requests require explicit review of the complete batch.
  const name=rpc.params?.name;
  if (name==="read_file" && rpc.params?.arguments?.isUrl) return true;
  return !SAFE_READS.has(name);
}
export function createConsoleApprover({input=process.stdin,output=process.stderr,timeoutMs=30000}={}) {
  let busy=false;
  return async (rpc,{signal}={})=>{
    if (!input.isTTY || !output.isTTY || busy || signal?.aborted) return false;
    const details=JSON.stringify({method:rpc.method,params:rpc.params??{}});
    if (!details || Buffer.byteLength(details,"utf8")>8192) return false;
    const display=details.replace(/[\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,c=>"\\u"+c.charCodeAt(0).toString(16).padStart(4,"0"));
    const code=crypto.randomBytes(3).toString("hex");
    const controller=new AbortController();
    const cancel=()=>controller.abort();
    signal?.addEventListener("abort",cancel,{once:true});
    const timer=setTimeout(cancel,timeoutMs);
    let rl;
    busy=true;
    try {
      rl=readline.createInterface({input,output,terminal:true});
      const answer=await rl.question("\nLOCAL APPROVAL REQUIRED\n"+display+"\nType "+code+" to authorize this exact request; anything else denies: ",{signal:controller.signal});
      return !controller.signal.aborted && answer.trim()===code;
    } catch { return false; }
    finally { clearTimeout(timer); signal?.removeEventListener("abort",cancel); rl?.close(); busy=false; }
  };
}
