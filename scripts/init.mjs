// Create new data only. Never merge with an existing database or progress directory.
import { DatabaseSync } from 'node:sqlite'
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, constants } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'

const read = name => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'))
const json = (file, data) => writeFileSync(file, JSON.stringify(data, null, 2) + '\n', {flag:'wx',mode:0o600})
const home = homedir()
const data = process.env.DPH_DATA_DIR || join(home,'.dsh/practice-hub')
const file = process.env.DPH_CONFIG || join(data,'config.json')
const site = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
const dir = value => resolve(home, value.replace(/^~\//,''))
const math = join(dir(process.env.DPH_LEARNING_DIR || site.learningDir || 'study/learning'),'math-proof')
const algo = dir(process.env.DPH_ALGO_ROOT || site.algoRoot || 'algorithm-practice-lab')
function create(root, init) {
  if (existsSync(root)) return console.log('保留已有目录',root)
  mkdirSync(root,{recursive:true,mode:0o700})
  init()
  console.log('已初始化',root)
}

create(math,()=>{
  const stages = read('./math.json')
  const units = {...read('../proof-calc.json'), ...read('../linear-stats.json')}
  const items = []
  for(const stage of stages) for(const lesson of stage.lessons){
    lesson.points=units[lesson.id].map(([title,,question,answer],i)=>{
      items.push({id:lesson.id+'-'+(i+1),lessonId:lesson.id,title,pointIndex:i+1,question,answer})
      return title
    })
  }
  json(join(math,'question-bank.json'),{items})
  json(join(math,'plan.json'),{title:'数学',subject:'math-proof',stages})
})

// Only IDs and links to public exercises. No site credentials, statements or solutions.
const groups = [
  [100,'输入与分支',[['P1001','A+B Problem'],['P1422','小玉家的电费']]],
  [106,'排序与二分',[['P1177','快速排序'],['P2249','查找'],['P2678','跳石头']]],
  [113,'单调队列',[['P1886','滑动窗口']]],
  [200,'树状数组与归并',[['P3374','树状数组 1'],['P1966','火柴排队']]],
  [207,'拓扑排序',[['P1113','杂务'],['P4017','最大食物链计数']]],
  [211,'动态规划',[['P1048','采药'],['P1850','换教室']]],
  [216,'概率与期望',[['P1365','WJMZBMR 打 osu! / Easy']]]
]
create(algo,()=>{
  mkdirSync(join(algo,'data'))
  const db = new DatabaseSync(join(algo,'data/catalog.db'))
  try{
    db.exec(`BEGIN;
      CREATE TABLE problems(platform TEXT,pid TEXT,title TEXT,url TEXT,statement TEXT,samples TEXT,difficulty INTEGER,tags TEXT,done INTEGER DEFAULT 0,PRIMARY KEY(platform,pid));
      CREATE TABLE groups(id TEXT PRIMARY KEY,platform TEXT,category TEXT,title TEXT,url TEXT);
      CREATE TABLE members(group_id TEXT,platform TEXT,pid TEXT,position INTEGER);
      CREATE TABLE practice_focus(id INTEGER,topic TEXT);
      CREATE TABLE practice_events(id INTEGER PRIMARY KEY,day TEXT,platform TEXT,pid TEXT,kind TEXT,detail TEXT);`)
    const tags=[]
    for(const [id,title,items] of groups){
      const key='luogu:'+id
      tags.push({id,type:2,name:title})
      db.prepare("INSERT INTO groups VALUES(?,'luogu','入门练习',?,?)").run(key,title,'https://www.luogu.com.cn/problem/list')
      for(const [i,[pid,name]] of items.entries()){
        db.prepare("INSERT INTO problems VALUES('luogu',?,?,?,NULL,'[]',0,?,0)").run(pid,name,'https://www.luogu.com.cn/problem/'+pid,JSON.stringify([title]))
        db.prepare("INSERT INTO members VALUES(?,'luogu',?,?)").run(key,pid,i+1)
      }
    }
    db.exec('COMMIT')
    json(join(algo,'data/luogu-tags.json'),{tags})
  }finally{db.close()}
  copyFileSync(new URL('./practice.mjs',import.meta.url),join(algo,'practice.mjs'),constants.COPYFILE_EXCL)
  writeFileSync(join(algo,'practice.sh'),'#!/bin/sh\nexec node ./practice.mjs "$@"\n',{flag:'wx',mode:0o700})
})
