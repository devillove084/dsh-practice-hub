import { execFile } from 'node:child_process';
import { copyFile, mkdtemp, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const jobs = new Map();
let active;
let harness;

export function attachTranslator(ctx) {
  harness = ctx;
  return () => {
    if (harness !== ctx) return;
    harness = undefined;
    active?.controller.abort();
  };
}

// A heading may start partway down the next section's first page.
function pageRange(sections, index, count) {
  if (index === -1) return [1, count];
  if (!Number.isInteger(index) || !sections[index]) throw new Error('无效的目录项');
  const [level, , start] = sections[index];
  const next = sections.find(([depth, , page], i) => i > index && depth <= level && page >= start);
  return [start, next?.[2] ?? count];
}

async function render(job, source, route) {
  // Use the installed plugin's model bridge, translation memory and layout engine.
  const engine = new URL('./engine.js', import.meta.resolve('dsh-pdf-paper-translator'));
  const { translatePdf } = await import(engine);
  const dir = await mkdtemp(path.join(path.dirname(source), '.translate-'));
  const signal = job.controller.signal;
  const python = process.env.DSH_PDF_PYTHON || 'python3';
  try {
    const input = path.join(dir, 'paper.pdf');
    if (job.full) await copyFile(source, input);
    else await run(python, ['-c', `import pymupdf as pdf, sys
src = pdf.open(sys.argv[1])
out = pdf.open()
out.insert_pdf(src, from_page=int(sys.argv[3])-1, to_page=int(sys.argv[4])-1)
out.save(sys.argv[2])`, source, input, String(job.start), String(job.end)], { signal });
    signal.throwIfAborted();
    const result = await translatePdf(dir, { target: 'zh-CN', mode: 'mono', pages: '' }, route, signal, update => {
      if (Number.isFinite(update.progress)) job.progress = Math.max(job.progress, update.progress);
      if (update.warning) job.warning = update.warning;
    });
    const { stdout } = await run(python, ['-c', `import pymupdf, sys
print(len(pymupdf.open(sys.argv[1])))`, result], { signal });
    if (Number(stdout) !== job.end - job.start + 1) throw new Error('译文页数与原文不一致，未保存');
    signal.throwIfAborted();
    if (job.warning) await writeFile(job.file + '.warning', job.warning, 'utf8');
    await rename(result, job.file);
    job.state = 'ready';
    job.progress = 100;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export async function translatedPdf(source, sections, count, index, action = 'status') {
  const [start, end] = pageRange(sections, index, count);
  const info = await stat(source);
  const file = path.join(path.dirname(source), `zh-${info.size}-${Math.trunc(info.mtimeMs)}-${start}-${end}.pdf`);
  let job = jobs.get(file);
  if (!job) {
    const cached = await stat(file).catch(err => { if (err.code !== 'ENOENT') throw err; });
    const warning = cached && await readFile(file + '.warning', 'utf8').catch(err => {
      if (err.code !== 'ENOENT') throw err;
    });
    job = jobs.get(file) || { file, start, end, full: index === -1, state: cached ? 'ready' : 'idle', progress: cached ? 100 : 0, warning };
  }
  if (action === 'start' && !['running', 'ready'].includes(job.state)) {
    if (active) throw new Error('另一本资料正在翻译，完成后可开始本次翻译');
    if (!harness) throw new Error('Harness 翻译模型服务尚未就绪');
    if (!process.env.DPH_PDF_PROVIDER || !process.env.DPH_PDF_MODEL) throw new Error('请设置 DPH_PDF_PROVIDER 和 DPH_PDF_MODEL');
    const route = { llm: harness.llm, provider: process.env.DPH_PDF_PROVIDER,
      model: process.env.DPH_PDF_MODEL, reasoningEffort: 'off' };
    active = job = { file, start, end, full: index === -1, state: 'running', progress: 0, controller: new AbortController() };
    jobs.set(file, job);
    render(job, source, route).catch(error => {
      job.state = 'error';
      job.error = job.controller.signal.aborted ? '已停止翻译' : error.message;
    }).finally(() => { active = undefined; delete job.controller; });
  } else if (action === 'stop' && job.state === 'running') job.controller.abort();
  const { state, progress, error, warning } = job;
  return { file, status: { state, progress, start, end, index, error, warning } };
}
