import test from "node:test";
import assert from "node:assert/strict";
import { encodeSecret,decodeSecret } from "../bin/secret-store.mjs";
import { createConsoleApprover,needsLocalApproval } from "../bin/local-approval.mjs";
import {createLocalBridge} from "../bin/local-bridge.mjs";
import {createPolicy} from "../bin/policy.mjs";
test("Windows secret envelope rejects plaintext and fails closed",()=>{
 const original={token:"fixture-secret"};
 const opts={platform:"win32",protect:()=>"opaque-fixture",unprotect:()=>Buffer.from(JSON.stringify(original)).toString("base64")};
 const text=encodeSecret(original,opts);
 assert.equal(text.includes(original.token),false);
 assert.deepEqual(decodeSecret(text,opts),original);
 assert.throws(()=>decodeSecret(JSON.stringify(original),opts));
 assert.throws(()=>encodeSecret(original,{platform:"win32",protect:()=>{throw Error("failed")}}));
});
test("local approval classifies mutating, unknown and batch operations conservatively",async()=>{
 const call=(name,args={})=>({method:"tools/call",params:{name,arguments:args}});
 assert.equal(needsLocalApproval(call("read_file")),false);
 for(const name of ["turbo_batch","turbo_exec","write_file","turbo_screenshot","extra__unknown"])assert.equal(needsLocalApproval(call(name)),true);
 assert.equal(needsLocalApproval(call("read_file",{isUrl:true})),true);
 assert.equal(await createConsoleApprover({input:{isTTY:false},output:{isTTY:false}})(call("turbo_exec")),false);
});
test("local bridge denies unapproved request before execution",async()=>{
 let ran=false,asked=0;
 const bridge=createLocalBridge({localBaseUrl:"http://127.0.0.1:1/mcp",policy:createPolicy(),isGatewayHealthy:()=>true,log:()=>{},approveLocal:async()=>{asked++;return false;},fetcher:async()=>{ran=true;throw Error("must not run");}});
 const res=await bridge.forwardRequest({body:JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name:"start_process",arguments:{command:"echo fixture"}}})});
 assert.equal(asked,1);assert.equal(ran,false);assert.equal(JSON.parse(res.body).result.isError,true);
});
