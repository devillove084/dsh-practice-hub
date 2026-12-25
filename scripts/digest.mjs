import {createHash} from 'node:crypto'
import {realpath, readdir, open} from 'node:fs/promises'
import {constants as fsFlags} from 'node:fs'
import path from 'node:path'

export async function upstreamDigest(p, INFRA_ROOT) {
  const hash=createHash("sha256").update(p.rev+"\n"+p.target+"\n"+(p.filter||""));
  if(p.roots)hash.update(p.id+"\n");
  for(const folder of p.roots||[p.dir]){
  if(p.roots)hash.update(folder+"\0");
  const root=path.join(INFRA_ROOT,"upstream",p.repo,folder);
  if(await realpath(root)!==root)throw Error("上游工作区路径无效");
  const files=(await readdir(root,{recursive:true})).filter(f=>/\.(rs|go|cc|cpp|h|hpp|c|cmake|hh|cu|py)$|(^|\/)(Makefile|CMakeLists\.txt|go\.mod|go\.sum)$/.test(f)).sort();
  if(!files.length||files.length>5000)throw Error("请检查上游源码目录");

  let bytes=0;
  for(const f of files){
    const name=path.join(root,f);
    if(await realpath(name)!==name)throw Error("源码不能是链接");
    const file=await open(name,fsFlags.O_RDONLY|fsFlags.O_NOFOLLOW|fsFlags.O_NONBLOCK);
    try{
      const info=await file.stat();
      if(!info.isFile()||(bytes+=info.size)>64*1024*1024)throw Error("源码目录异常");
      hash.update(f+"\0").update(await file.readFile()).update("\0");
    }finally{await file.close();}
  }
  }
  return hash.digest("hex");
}
