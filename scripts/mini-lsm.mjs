// Run this file inside a fresh course root containing upstream/mini-lsm.
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync, copyFileSync, constants, existsSync } from 'node:fs'
import { join } from 'node:path'
import { upstreamDigest } from './digest.mjs'

const root = process.cwd()
const cwd = join(root,'upstream/mini-lsm')
const rev = '4c10ba4b173fd3934f481383ea2aac9d07b56284'
const dir = 'mini-lsm-starter/src'
const repo = { name:'Mini-LSM · Rust', url:'https://github.com/skyzh/mini-lsm.git', rev, dir }
const days = [
  ['lsm-mem','写入与有序扫描','memtable',['mem_table','lsm_storage','iterators','key'],
    '在 MemTable 中实现写入与读取，沿扫描迭代器跟踪同一个键的两次覆盖。','检查空表、重复键和范围边界。','删除标记什么时候才可以丢弃？'],
  ['lsm-12','归并迭代器','merge-iterator',['iterators/merge_iterator','iterators/two_merge_iterator','lsm_storage'],
    '归并多个有序迭代器，保证每个键只输出一次。','用两个包含同名键的输入检查优先级。','子迭代器报错后还可以继续推进吗？'],
  ['lsm-block','数据块编码','block',['block','block/builder','block/iterator'],
    '实现数据块的构建、解码和定位。','校验单条记录超过目标块大小时的行为。','如何在变长数据中进行二分查找？']
]
const sources = {}
const projects = days.map(([id,title,slug,files,task,metric,decision], i)=>{
  const target='week1_day'+(i+1)
  sources[id]={edit:files.map(f=>dir+'/'+f+'.rs'),read:[dir+'/tests/'+target+'.rs',dir+'/tests/harness.rs']}
  return {id,title:'1.'+(i+1)+' · '+title,repo:'mini-lsm',target,task,metric,decision,
    prior:days[i-1]?.[0] || '',url:'https://skyzh.github.io/mini-lsm/week1-0'+(i+1)+'-'+slug+'.html'}
})
const [mode,id] = process.argv.slice(2)
const run = (...args)=>execFileSync('git',args,{cwd,encoding:'utf8'}).trim()
const json = (name,value)=>writeFileSync('curriculum/'+name+'.json',JSON.stringify(value,null,2)+'\n',{flag:'wx'})
if (run('rev-parse','HEAD')!==rev) throw Error('请先检出 Mini-LSM 指定版本 '+rev)
if(mode==='init'){
  if(existsSync('curriculum') || run('status','--porcelain')) throw Error('请使用全新的课程目录和干净的 Mini-LSM 检出')
  mkdirSync('curriculum')
  const src=join(cwd,dir)
  const tests=['harness',...projects.map(p=>p.target)]
  for(const name of tests) copyFileSync(join(cwd,'mini-lsm/src/tests',name+'.rs'),join(src,'tests',name+'.rs'),constants.COPYFILE_EXCL)
  writeFileSync(join(src,'tests.rs'),tests.map(name=>'mod '+name+';\n').join(''),{flag:'a'})
  json('catalog',{version:1,sources:{},coaching:[{label:'提示',prompt:'从反例入手。'}],
    lessons:[{id:'lab-capacity',title:'内存表容量估算',group:'容量估算',refs:[],requires:[],
      teaching:{concept:'条目数量与内存开销'},task:'每秒写入 2000 个不同的键，每项含元数据共 128 字节，估算一分钟的增量。',metric:'以 MiB 表示。',decision:'如何计入索引开销？'}]})
  json('projects',{repos:{'mini-lsm':repo},projects})
  json('sources',sources)
  for (const p of projects) console.log(p.id,p.title)
}else if(mode==='test'){
  const p=projects.find(p=>p.id===id)
  if(!p) throw Error('未知实验编号')
  const digest=await upstreamDigest({...repo,...p},root)
  const result=spawnSync('cargo',['test','--locked','-p','mini-lsm-starter','--lib',p.target],{cwd,encoding:'utf8',maxBuffer:8*1024*1024})
  const output=[result.error?.message,result.stderr,result.stdout].filter(Boolean).join('\n')
  console.log(output)
  const passed=result.status===0 && /test result: ok\. [1-9]\d* passed/.test(result.stdout)
  const lines=output.trim().split(/\r?\n/).slice(-8).map(s=>s.slice(0,400))
  mkdirSync('reports',{recursive:true})
  writeFileSync('reports/'+p.id+'.json',JSON.stringify({task:id,rev,digest,passed,lines,time:new Date().toISOString()}))
  if(!passed)process.exitCode=1
}else throw Error('用法：node project.mjs init 或 node project.mjs test lsm-mem')
