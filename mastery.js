// Shared skills are lenses on existing work. One item has one primary skill.
// IDs also set the order of suggested exercises, independent of catalog order.
const skills=[
  {
    id:"bounds",name:"边界与不变量",goal:"把合法范围说清楚，再保证每次读写都不越界。",boss:"越界巡卫",
    algo:["P1422","P1001"],cuda:["1","19","62"],proof:["ch1-sets","ch2-logic","ch4-direct","ch5-contrapositive","ch6-contradiction","ch7-nonconditional","ch8-sets-proof","ch9-disproof","calc-limits"],
    system:["lsm-mem","net-0","net-1","xv6-pgtbl"],
    tests:[
      ["每个 CUDA 线程处理一条记录，合法下标为 0 到 1000。每块 128 个线程，向上取整启动。最后一块有多少线程必须跳过写入？",23,"先算记录数。最后一个合法下标也占一条。","8 × 128 − 1001 = 23。越界线程必须在写入前退出。"],
      ["文件中一次读请求覆盖字节区间 [4095, 8193)，页大小 4096 字节。至少要访问多少个不同页？",3,"分别找首字节和最后一个实际读取字节的页号。","4095、4096、8192 分别落在第 0、1、2 页。"]
    ]
  },
  {
    id:"reduce",name:"分解与归并",goal:"把大任务拆成小任务，再从局部结果恢复全局答案。",boss:"归并巨像",
    algo:["P1177","P1966"],cuda:["4","16","13"],proof:["ch3-counting","ch10-induction","calc-integral","calc-series","calc-multivar-integral"],
    system:["lsm-12","mit-mr-1","cmu-sql-07","cmu-sql-09"],
    tests:[
      ["64 个工作节点各有一个局部最大值。每轮任意两个结果可并行合成一个结果。拿到全局最大值最少要几轮？",6,"关注每轮还剩几个结果，别把比较次数当成轮数。","64 → 32 → 16 → 8 → 4 → 2 → 1，共 6 轮。"],
      ["37 个有序文件，每轮每组最多归并 4 个文件，所有组并行。得到单个有序文件至少要几轮？",3,"每轮向上取整，落单的文件保留到下一轮。","37 → 10 → 3 → 1，共 3 轮。"]
    ]
  },
  {
    id:"memory",name:"索引与局部性",goal:"从下标追到物理地址，判断一次访问要搬多少数据。",boss:"缓存幽灵",
    algo:["P2249","P3374"],cuda:["3","31","63"],proof:["ch12-functions","ch14-cardinality","la-vectors","la-matrices","la-spaces","la-abstract"],
    system:["lsm-13","cmu-tree","cmu-bpm","xv6-mmap","dl-view"],
    tests:[
      ["数组首地址按 128 字节对齐，元素为 4 字节。一组线程读取下标 1 到 32（含两端）。覆盖多少个不同的 128 字节段？",2,"找出最后一个元素的起始字节偏移。","下标 32 从偏移 128 开始，跨入第二段。"],
      ["行主序矩阵每行有 64 个 4 字节元素，首地址按 128 字节对齐。读取前 8 行的第 0 列会触及几个不同的 128 字节段？",8,"相邻两行的首地址相差多少字节？","行跨度 256 字节，每行触及一个不同的段，共 8 个。"]
    ]
  },
  {
    id:"order",name:"并发与依赖",goal:"追踪谁必须等谁，找出并行执行的关键路径。",boss:"时序织蛛",
    algo:["P1113","P4017"],cuda:["6","9","10"],proof:["ch11-relations"],
    system:["mit-mr-2","mit-kv-2","mit-raft-1","xv6-lock","train-ddp","dl-graph"],
    tests:[
      ["A 耗时 3 ms。A 完成后 B 和 C 可并行，各需 5 和 8 ms。D 等两者结束后再运行 2 ms。资源充足，最短总耗时是多少 ms？",13,"汇合点等待较慢的分支。","3 + max(5, 8) + 2 = 13 ms。"],
      ["梯度计算分 3 段，在同一计算流中依次各用 4 ms。每段就绪后在同一通信流发起 6 ms 同步。两条流可以重叠。最早多少 ms 全部同步完成？",22,"通信流只能逐个同步，第一段计算结束后才启动。","通信从第 4 ms 开始，连续忙 18 ms，到第 22 ms 结束。"]
    ]
  },
  {
    id:"uncertainty",name:"概率与误差",goal:"用期望和误差界判断近似算法会带来多少额外工作。",boss:"噪声幻兽",
    algo:["P1365","P1850"],cuda:["5","25","27"],proof:["prob-basics","prob-random-vars","prob-distributions","prob-limit","stat-inference","stat-bayes","stat-regression","adv-prob-ml","adv-analysis","la-orthogonality"],
    system:["lsm-17","cmu-count-min-sketch","cmu-hyperloglog","dl-softmax"],
    tests:[
      ["1000 次查询中有 800 次查找不存在的键。Bloom 过滤器误报率 2%，每次误报恰好多读一个块。期望多读多少块？",16,"误报只发生在实际不存在的键上。","800 × 0.02 = 16 块。"],
      ["10000 个请求各发给两个副本，任一成功就返回。每个副本独立失败的概率为 3%。预计有多少个请求失败？",9,"请求失败需要两个副本同时失败。","10000 × 0.03 × 0.03 = 9。"]
    ]
  },
  {
    id:"cost",name:"代价与优化",goal:"在容量和吞吐限制下，定量比较不同实现。",boss:"带宽吞噬者",
    algo:["P1048","P2678","P1886"],cuda:["2","17","22"],proof:["calc-apps","calc-multivar","la-svd","adv-optimization","adv-linear-ml","adv-modeling","la-eigen","ch13-calculus"],
    system:["lsm-21","cmu-arc","cmu-sql-17","train-attention","train-fsdp"],
    tests:[
      ["一个算子读 48 MB、写 16 MB，持续带宽 800 GB/s。忽略计算和启动开销，按十进制单位，搬运至少需要多少微秒？",80,"读和写都占带宽。1 GB/s 等于 1000 字节/微秒。","64 × 10⁶ ÷ (800 × 10⁹) 秒，即 80 微秒。"],
      ["固定开销 4 GiB，每条并发序列占 640 MiB。可使用 24 GiB 显存且不允许超额，最多同时服务多少条？",32,"先扣掉固定开销，再按 1 GiB = 1024 MiB 换算。","20 × 1024 ÷ 640 = 32 条。"]
    ]
  }
];
const lanes=["algo","cuda","proof","system"];
const rules={
  algo:[/分支结构|循环结构|顺序结构|模拟|枚举/,/归并|分治|排序|前缀和|递归/,/树状数组|索引|线段树|字典树|哈希|二分查找/,/拓扑|有向无环|并查集|网络流|图论|最短路/,/概率|期望|随机|统计/,/背包|动态规划|贪心|单调队列|二分答案/],
  cuda:[/clamp|relu|vector add|pointwise|element.?wise|mask/i,/sum|scan|reduc|pool|histogram|sort/i,/transpose|gather|scatter|copy|layout|slice|paged/i,/atomic|sync|parallel|causal|recurrent|convolution/i,/norm|softmax|entropy|loss|quant|variance|random/i,/gemm|matrix mul|matmul|attention|fused|flash/i],
  system:[/^(net-|xv6-(traps|cow)|lsm-1[456]|cmu-page|cmu-sql-0[1-4]|dl-(mnist|data))/,
    /^(mit-mr|lsm-(22|23|24|37)|cmu-sql-1[0346]|dl-(forward|backward|ops))/,
    /^(cmu-(trie|tree|skiplist|sql-05)|xv6-fs|lsm-(25|26)|dl-(cpu|cuda|text))/,
    /^(mit-|xv6-|lsm-3|cmu-(orset|disk)|dl-sequence|train-ddp)/,
    /^(dl-(loss|init)|cmu-hyper)/,/^(train-|dl-|cmu-sql-20)/]
};
const targets=Object.fromEntries(lanes.map(k=>[k,new Map(skills.flatMap((s,i)=>s[k].map((id,j)=>[k==="cuda"?"leetgpu:"+id:id,[i,j]])))]));
export const seedPids=skills.flatMap(s=>s.algo);
export function buildTree({catalog,items,battles={},today}){
  const nodes=skills.map(s=>({id:s.id,name:s.name,goal:s.goal,boss:s.boss,paths:[],xp:0}));
  const stats={completed:0,verified:0,matched:0};
  for(const lane of lanes){
    const buckets=skills.map(()=>[]);
    for(const task of catalog[lane]||[]){
      const fixed=targets[lane].get(task.skillKey||task.id);
      const index=fixed?.[0]??rules[lane]?.findIndex(re=>re.test(task.match))??-1;
      const record=items[task.key];
      const ac=lane==="algo"&&record?.submissions?.some(x=>x.verdict==="AC");
      const tested=lane==="cuda"&&!!record?.cudaPassedAt;
      const pass=lane==="system"?!!(record?.lab?.passed&&record.lab.report?.passed&&!record.lab.report.stale):!!(ac||tested||task.done);
      const verified=!!(ac||tested||(lane==="system"&&pass));
      if(pass)stats.completed++;
      if(verified)stats.verified++;
      if(index<0)continue;
      if(pass)stats.matched++;
      const due=!!(record?.review?.nextAt&&record.review.nextAt<=today&&record.status!=="mastered");
      const source=ac?"洛谷 AC":tested?"算子测试":lane==="system"?"测试报告":lane==="proof"?"知识点自评":lane==="cuda"?"题库完成标记":"完成标记";
      buckets[index].push({id:task.id,title:task.title,to:task.to,pass,due,source,verified,priority:fixed?.[1]??99});
    }
    for(const [i,node] of nodes.entries()){
      const list=buckets[i].sort((a,b)=>Number(b.due)-Number(a.due)||a.priority-b.priority);
      const passed=list.filter(t=>t.pass).sort((a,b)=>Number(b.verified)-Number(a.verified));
      const focus=list.find(t=>t.due)||list.find(t=>!t.pass)||list[0];
      const points=passed.length?10+5*Math.min(2,passed.length-1):0;
      node.paths.push({lane,available:!!catalog[lane],count:passed.length,verifiedCount:passed.filter(t=>t.verified).length,points,focus,evidence:passed.slice(0,3)});
      node.xp+=points;
    }
  }
  for(const [i,node] of nodes.entries()){
    const {first,repeat,attempts=0}=battles[node.id]||{};
    node.coverage=node.paths.filter(p=>p.count).length;
    node.verified=node.paths.some(p=>p.verifiedCount>0);
    node.won=!!first&&node.coverage>=2;
    node.retained=node.won&&!!repeat&&node.verified;
    // Count milestones once, even if a single discipline contains thousands of tasks.
    node.checks=[node.coverage>0,node.verified,node.coverage>=2,node.won,node.retained];
    const phase=first?1:0;
    node.battle={first,repeat,attempts,phase,question:skills[i].tests[phase][0],ready:!first||today>=first.next};
    node.xp+=(node.won?25:0)+(node.retained?15:0);
  }
  return {nodes,stats,today,xp:nodes.reduce((sum,n)=>sum+n.xp,0),offline:lanes.filter(k=>!catalog[k])};
}

export function strike(battles,{id,phase,answer},today,next){
  const skill=skills.find(s=>s.id===id);
  if(!skill||!/^\d{1,9}$/.test(String(answer))||!["string","number"].includes(typeof answer))throw Error("请输入非负整数");
  const state=battles[id]||{attempts:0};
  if(phase!==(state.first?1:0)||state.repeat)throw Error("关卡已更新，请刷新进度");
  if(state.first&&today<state.first.next)throw Error("间隔复测尚未开放");
  const [,expected,hint,solution]=skill.tests[phase];
  const correct=Number(answer)===expected;
  state.attempts++;
  if(correct){
    if(phase===0)state.first={day:today,next};
    else state.repeat={day:today};
  }
  battles[id]=state;
  return {correct,message:correct?solution:hint};
}
