import fs from 'node:fs/promises';
import path from 'node:path';
const manifest=JSON.parse(await fs.readFile('media-manifest.json','utf8'));
const entries=Object.entries(manifest).flatMap(([slug,items])=>items.map((item,index)=>({slug,index:index+1,url:item.u})));
const wanted=process.argv.includes('--sample')?entries.slice(0,3):process.argv.includes('--sample-gifs')?entries.filter(e=>e.slug==='artistic-intelligence'&&[8,9].includes(e.index)):entries;
const extensions=new Set(['webp','jpg','png','gif','avif']);
let saved=0,failed=[],bytes=0,finished=0;
function type(b){if(b.length<12)return null;if(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP')return 'webp';if(b[0]===255&&b[1]===216&&b[2]===255)return 'jpg';if(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return 'png';if(b.toString('ascii',0,6)==='GIF87a'||b.toString('ascii',0,6)==='GIF89a')return 'gif';if(b.toString('ascii',4,8)==='ftyp'&&b.toString('ascii',8,12).match(/avif|avis/))return 'avif';return null}
async function mirror(item){
  const {slug,index,url}=item;const u=new URL(url);
  if(!/^[a-z0-9-]+$/.test(slug)||u.protocol!=='https:'||u.hostname!=='mir-s3-cdn-cf.behance.net'||!u.pathname.startsWith('/project_modules/'))throw Error('Unapproved media URL');
  const dir=path.join('media',slug),prefix=String(index).padStart(3,'0');await fs.mkdir(dir,{recursive:true});
  for(const ext of extensions){const f=path.join(dir,prefix+'.'+ext);try{const info=await fs.stat(f);if(info.size>0){saved++;bytes+=info.size;return}}catch{}}
  let last;
  for(let attempt=0;attempt<2;attempt++){
    try{let response=await fetch(u,{signal:AbortSignal.timeout(120000),redirect:'manual'});if([301,302,303,307,308].includes(response.status)){const location=response.headers.get('location');if(!location)throw Error('Missing redirect target');const target=new URL(location,u);if(target.protocol!=='https:'||target.hostname!=='mir-cdn.behance.net'||!target.pathname.startsWith('/v1/rendition/project_modules/'))throw Error('Unapproved redirect');response=await fetch(target,{signal:AbortSignal.timeout(120000),redirect:'error'})}if(!response.ok)throw Error('HTTP '+response.status);const length=Number(response.headers.get('content-length'));if(length>48*1024*1024)throw Error('Image exceeds 48MB');const buffer=Buffer.from(await response.arrayBuffer());if(buffer.length>48*1024*1024)throw Error('Image exceeds 48MB');const ext=type(buffer);if(!ext)throw Error('Not a recognized image');await fs.writeFile(path.join(dir,prefix+'.'+ext),buffer);saved++;bytes+=buffer.length;return}catch(err){last=err;if(attempt===0)await new Promise(r=>setTimeout(r,800))}
  }
  failed.push({slug,index,error:last?.message||'Unknown error'});
}
let next=0;
async function worker(){while(next<wanted.length){const item=wanted[next++];try{await mirror(item)}catch(err){failed.push({slug:item.slug,index:item.index,error:err.message})}finally{finished++;if(finished%50===0||finished===wanted.length)console.log('Mirrored progress: '+finished+'/'+wanted.length+'; '+saved+' saved; '+failed.length+' errors; '+(bytes/1024/1024).toFixed(1)+' MiB') }}}
await Promise.all(Array.from({length:8},worker));
console.log('Image archive complete: '+saved+' of '+wanted.length+'; '+(bytes/1024/1024).toFixed(1)+' MiB.');
if(failed.length){console.warn(JSON.stringify(failed));if(saved===0)process.exit(1)}
await fs.writeFile('mirror-report.json',JSON.stringify({total:wanted.length,saved,failed,bytes},null,2));
