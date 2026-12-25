import {DatabaseSync} from 'node:sqlite'
import {mkdirSync,writeFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
const [action, platform, pid]=process.argv.slice(2)
const db=new DatabaseSync('data/catalog.db')
try {
  if(platform!=='luogu'||!db.prepare("SELECT pid FROM problems WHERE platform='luogu' AND pid=?").get(pid)) throw Error('题号不在示例目录中')
  if(action==='source'){
    const root=resolve('practice',platform,pid)
    mkdirSync(root,{recursive:true})
    const file=resolve(root,'main.cpp')
    if(!existsSync(file))writeFileSync(file,'#include <iostream>\n\nint main() {\n    return 0;\n}\n',{flag:'wx'})
    console.log(file)
  }else if(action==='toggle'||action==='done'){
    db.exec('BEGIN IMMEDIATE')
    const {done}=db.prepare("UPDATE problems SET done=CASE WHEN ?='done' THEN 1 ELSE 1-done END WHERE pid=? RETURNING done").get(action,pid)
    db.prepare("INSERT INTO practice_events(day,platform,pid,kind,detail) VALUES(date('now','+8 hours'),?,?,?,'')").run(platform,pid,done?'done':'undo')
    db.exec('COMMIT')
  }else{
    console.error('示例题库只提供练习链接和编辑记录。请在洛谷验证，或接入自己的 practice.sh 测试器。')
    process.exitCode=1
  }
}finally{db.close()}
