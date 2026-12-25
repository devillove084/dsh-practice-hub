import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtemp, rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

const home=await mkdtemp(join(tmpdir(),'practice-'))
try {
  for (const key of Object.keys(process.env)) if(key.startsWith('DPH_'))delete process.env[key]
  process.env.HOME=home
  const init=()=>execFileSync(process.execPath,[fileURLToPath(new URL('../scripts/init.mjs',import.meta.url))])
  init()
  const {__internal: api}=await import('../index.js')
  assert.equal(api.algoOverview().stats[0].total,13)
  await api.algoRoute()
  await api.algoPlan()
  await api.algoSave({pid:'P1001',code:'// demo'})
  await api.algoToggle({pid:'P1001'})
  await api.mathProofToggle({lessonId:'ch1-sets',pointIndex:1})
  init()
  assert.equal(api.algoOverview().stats[0].done,1)
  assert.equal((await api.algoEditor({pid:'P1001'})).code,'// demo')
  const math=await api.mathProofOverview()
  assert.equal(math.stages.flatMap(s=>s.lessons).length,39)
  assert.deepEqual(math.stages[0].lessons[0].learnedPoints,[1])
  await api.mathProofPlan()
  for(const subject of ['math','system']) {
    const {docs,routes}=await api.materialList({subject})
    for(const id of routes.flatMap(r=>r.ids)) assert.ok(docs.some(d=>d.id===id),id)
    assert.equal((await api.materialDoc({subject,id:docs[0].id})).missing,true)
  }
  await api.masteryOverview()
  await api.progressOverview({})
  console.log('PASS starter, offline progress and repeat initialization')
} finally { await rm(home,{recursive:true,force:true}) }
