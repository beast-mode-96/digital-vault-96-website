"use strict";
const form = document.querySelector("#verify-form");
const file = document.querySelector("#apk");
const expected = document.querySelector("#expected");
const result = document.querySelector("#verify-result");
const button = form.querySelector("button");
function reset(){result.textContent="";}
file.addEventListener("change",reset);
expected.addEventListener("input",reset);
form.addEventListener("submit",async event=>{
  event.preventDefault();
  const selected=file.files[0], checksum=expected.value.trim().toLowerCase();
  if(!selected || !/\.apk$/i.test(selected.name) || !/^[a-f0-9]{64}$/.test(checksum)){
    result.textContent="Select an APK and enter a valid 64-character checksum.";return;
  }
  if(selected.size===0 || selected.size>128*1024*1024){
    result.textContent="Select a non-empty APK up to 128 MB. Larger files require a trusted local checksum tool.";return;
  }
  if(!globalThis.crypto?.subtle){result.textContent="Checksum verification requires a secure browser context.";return;}
  button.disabled=true;file.disabled=true;expected.disabled=true;result.textContent="Calculating checksum locally…";
  try{
    const digest=await crypto.subtle.digest("SHA-256",await selected.arrayBuffer());
    const hex=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
    result.textContent=hex===checksum?"Checksum matches the value entered. Verify the release source before installation.":"Checksum does not match. Do not install this file. Calculated SHA-256: "+hex;
  }catch{result.textContent="Could not read this file. Try again.";}
  finally{button.disabled=false;file.disabled=false;expected.disabled=false;}
});
