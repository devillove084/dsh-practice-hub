/**
 * Practice Hub client panel.
 *
 * A practice hub for the algorithm roadmap, the remote CUDA operator lab on
 * pro5000, and the system design learning tracks (including AI Infra).
 */

window.__ModuleLoader__.load({
  id: "dsh-practice-hub",
  factory(require) {
    const React = require("react");
    const h = React.createElement;
    const { useEffect, useMemo, useState } = React;
    let MarkdownText = null;
    try {
      MarkdownText =
        require("@deepseek-ai/dsh-client-ui-primitives").MarkdownText || null;
    } catch {
      MarkdownText = null;
    }

    const PANEL_ID = "practice-hub";
    const API_BASE = (() => {
      try {
        const src = document.currentScript && document.currentScript.src;
        if (typeof src === "string" && src) {
          const url = new URL(src, window.location.href);
          const match = /^(.*)\/plugins\//.exec(url.pathname);
          if (match) return `${match[1]}/dsh-practice-hub/api`;
        }
      } catch {
        /* root deployment */
      }
      return "/dsh-practice-hub/api";
    })();

    const STYLE = `
.dph-panel{
  height:100%;min-height:0;display:flex;flex-direction:column;
  --dph-accent:#2b7fff;
  --dph-accent-learn:var(--dsw-alias-state-success-primary,#22c55e);
  --dph-accent-cuda:#f59e0b;
  --dph-accent-proof:#8b5cf6;
  --dph-shadow:var(--dsw-shadow-lv1,0 2px 4px #0000000d),var(--dsw-shadow-lv1-blur,0 4px 12px #00000005);
  --dph-code-keyword:#8250df;
  --dph-code-type:#0550ae;
  --dph-code-string:#0a7a3e;
  --dph-code-number:#b35900;
  --dph-code-comment:#5f6b7a;
  --dph-code-func:#8250df;
  --dph-code-var:#11161d;
  --dph-code-op:#3f4a59;
  background:var(--dsw-alias-bg-base,#fff);
  color:var(--dsw-alias-label-primary,#0f1115);
  font-family:inherit;font-size:13px;line-height:1.5
}
html[data-sm-theme="dark"] .dph-panel,
html[data-ds-theme="dark"] .dph-panel,
body[data-ds-dark-theme] .dph-panel {
  --dph-code-keyword:#ff7b72;
  --dph-code-type:#79c0ff;
  --dph-code-string:#a5d6ff;
  --dph-code-number:#79c0ff;
  --dph-code-comment:#8b949e;
  --dph-code-func:#d2a8ff;
  --dph-code-var:#f3f6fa;
  --dph-code-op:#cbd4e0;
}
.dph-top{flex:none;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:22px 24px 14px;background:transparent}
.dph-kicker{font-size:10px;letter-spacing:.14em;font-weight:600;color:var(--dsw-alias-label-tertiary)}
.dph-title h1{margin:2px 0 0;font-size:20px;font-weight:500;line-height:28px}
.dph-sub{margin:4px 0 0;font-size:12px;color:var(--dsw-alias-label-secondary)}
.dph-topActions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dph-btn{appearance:none;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border-radius:8px;padding:5px 10px;font:inherit;font-size:12px;line-height:18px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.dph-btn:hover{border-color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dph-btn:disabled{opacity:.55;cursor:default}
.dph-btn.primary{border-color:transparent;background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-inverted)}
.dph-btn.primary:hover{border-color:transparent;background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-inverted);opacity:.86}
.dph-btn.ghost{background:transparent;border-color:transparent}
.dph-btn.ghost:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dph-tabs{flex:none;display:flex;gap:2px;padding:0 24px;border-bottom:1px solid var(--dsw-alias-border-l2);background:transparent}
.dph-tab{appearance:none;border:0;border-bottom:2px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);padding:9px 12px 10px;font:inherit;font-size:13px;font-weight:500;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.dph-tab:hover{color:var(--dsw-alias-label-primary)}
.dph-tab.is-active{color:var(--dsw-alias-label-primary);font-weight:600;border-bottom-color:currentColor}
.dph-tabCount{font-size:10.5px;font-weight:500;color:var(--dsw-alias-label-tertiary);background:var(--dsw-alias-interactive-bg-hover);border-radius:999px;padding:1px 7px}
.dph-body{flex:1;min-height:0;overflow:hidden;padding:16px 24px 22px}
.dph-grid{position:relative;display:grid;grid-template-columns:minmax(320px,480px) minmax(0,1fr);gap:12px;height:100%;min-height:0}
.dph-grid.has-editor{grid-template-columns:minmax(0,1fr) minmax(360px,1fr)}
.dph-grid.has-editor > .dph-detailPane{padding-left:34px}
.dph-rail{position:absolute;left:0;top:18px;z-index:29;display:flex;align-items:flex-start;justify-content:center;border:1px solid var(--dsw-alias-border-l2);border-left:0;border-radius:0 10px 10px 0;background:var(--dsw-alias-bg-layer-1);box-shadow:0 4px 12px #0000001c}
.dph-railBtn{writing-mode:vertical-rl;letter-spacing:.16em;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:11.5px;font-weight:600;cursor:pointer;padding:11px 4px;border-radius:0 9px 9px 0}
.dph-railBtn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dph-grid.has-editor > .dph-listPane{display:none}
.dph-grid.has-editor.drawer-open > .dph-listPane{box-sizing:border-box;display:flex;position:absolute;left:0;top:0;bottom:0;width:min(420px,92%);z-index:32;overflow:auto;border-radius:12px;box-shadow:0 12px 32px #00000030;animation:dphDrawerIn .16s ease-out}
.dph-drawerBackdrop{position:absolute;inset:0;z-index:30;border-radius:12px;background:color-mix(in srgb,var(--dsw-alias-bg-base,#fff) 55%,#000000 10%);backdrop-filter:blur(1px)}
@keyframes dphDrawerIn{from{transform:translateX(-10px);opacity:.65}to{transform:translateX(0);opacity:1}}
.dph-pane{min-height:0;overflow:auto;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-1);box-shadow:var(--dph-shadow)}
.dph-listPane{padding:14px;display:flex;flex-direction:column;gap:12px}
.dph-detailPane{padding:18px 20px}
.dph-detailSplit{display:grid;grid-template-columns:minmax(0,1fr) minmax(240px,320px);gap:16px;align-items:start}
.dph-detailMain{min-width:0}
.dph-detailStudy{min-width:0;position:sticky;top:0}
.dph-detailStudy .dph-study{margin-top:0;max-height:calc(100vh - 190px);overflow:auto}
.dph-grid.has-editor .dph-detailSplit{grid-template-columns:minmax(0,1fr) minmax(220px,280px)}
.dph-editorPane{padding:0;display:flex;flex-direction:column;overflow:hidden}
.dph-editorTop{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:10px 13px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.dph-editorTitle{font-size:12.5px;font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dph-editorSub{font-size:11px;color:var(--dsw-alias-label-tertiary);margin-top:2px}
.dph-editorActs{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.dph-editorHost{flex:1;min-height:0;overflow:hidden;background:var(--dsw-alias-bg-layer-1)}
.dph-editorWrap{flex:1;min-height:0;position:relative;display:flex;flex-direction:column}
.dph-editorOverlay{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:12.5px;text-align:center;z-index:2}
.dph-editorHost .cm-editor{height:100%;font-size:13px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}
.dph-editorHost .cm-scroller{overflow:auto;font-family:ui-monospace,SFMono-Regular,Consolas,"SF Mono",monospace;line-height:1.55}
.dph-editorHost .cm-gutters{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-tertiary);border-right:1px solid var(--dsw-alias-border-l1)}
.dph-editorHost .cm-activeLine{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent)}
.dph-editorHost .cm-activeLineGutter{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent)}
.dph-editorHost .cm-selectionBackground,.dph-editorHost .cm-focused .cm-selectionBackground{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 28%,transparent)!important}
.dph-editorHost .cm-cursor{border-left-color:var(--dsw-alias-label-primary)}
.dph-editorHost .cm-tooltip{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2)}
.dph-editorHost .cm-tooltip-autocomplete>ul>li[aria-selected]{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dph-editorStatus{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 12px;border-top:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);font-size:11px;color:var(--dsw-alias-label-secondary)}
.dph-editorOutput{flex:none;max-height:210px;overflow:auto;padding:10px 12px;border-top:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);display:flex;flex-direction:column;gap:7px}
.dph-progress{padding:18px 20px 24px;overflow:auto;height:100%;display:flex;flex-direction:column;gap:12px}
.dph-progressHead{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.dph-progressTitle{margin:0;font-size:20px;font-weight:500;line-height:28px}
.dph-progressMeta{font-size:11.5px;color:var(--dsw-alias-label-tertiary)}
.dph-seg{display:inline-flex;gap:2px;padding:2px;border-radius:8px;background:var(--dsw-alias-interactive-bg-hover);border:1px solid var(--dsw-alias-border-l1)}
.dph-segBtn{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);border-radius:5px;padding:3px 9px;font:inherit;font-size:11.5px;line-height:16px;cursor:pointer;white-space:nowrap}
.dph-segBtn:hover{color:var(--dsw-alias-label-primary)}
.dph-segBtn.is-on{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-weight:600;box-shadow:var(--dsw-shadow-lv1)}
.dph-kpis{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}
.dph-kpi{background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l2);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:2px;min-width:0}
.dph-kpiLabel{font-size:11px;font-weight:600;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dph-kpiValue{font-size:20px;font-weight:600;line-height:26px;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dph-kpiSub{font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dph-card{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:14px 16px;min-width:0}
.dph-cardHead{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.dph-cardTitle{font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-primary)}
.dph-cardSub{font-size:11px;color:var(--dsw-alias-label-tertiary)}
.dph-chart{display:flex;align-items:flex-end;gap:3px;height:130px}
.dph-chartCol{flex:1;min-width:0;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center}
.dph-chartStack{width:100%;max-width:14px;display:flex;flex-direction:column-reverse;justify-content:flex-start}
.dph-chartBar{width:100%;border-radius:2px 2px 0 0;background:var(--dph-accent);opacity:.9}
.dph-chartBar.is-learn{background:var(--dph-accent-learn)}
.dph-chartBar.is-proof{background:var(--dph-accent-proof)}
.dph-chartBar.is-empty{background:var(--dsw-alias-interactive-bg-hover);height:2px;opacity:1;border-radius:2px}
.dph-chartLabels{display:flex;gap:3px;margin-top:5px}
.dph-chartLabel{flex:1;min-width:0;text-align:center;font-size:10px;color:var(--dsw-alias-label-tertiary);white-space:nowrap}
.dph-legend{display:flex;align-items:center;gap:12px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.dph-legendDot{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px}
.dph-progressCols{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:12px;align-items:start}
.dph-subjectGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
.dph-subjectCard{background:var(--dsw-alias-interactive-bg-hover);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:11px 12px;display:flex;flex-direction:column;gap:3px;min-width:0}
.dph-subjectTop{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.dph-subjectName{font-size:12px;font-weight:600}
.dph-subjectValue{font-size:16px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.dph-subjectSub{font-size:11px;color:var(--dsw-alias-label-secondary)}
.dph-bar{height:7px;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover);overflow:hidden;margin-top:4px}
.dph-barFill{height:100%;border-radius:999px;background:var(--dph-accent)}
.dph-barFill.is-learn{background:var(--dph-accent-learn)}
.dph-barFill.is-proof{background:var(--dph-accent-proof)}
.dph-barFill.is-cuda{background:var(--dph-accent-cuda)}
.dph-lessonRows{display:flex;flex-direction:column;gap:10px}
.dph-lessonRow{display:flex;flex-direction:column;gap:4px;padding-bottom:10px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.dph-lessonRow:last-child{border-bottom:0;padding-bottom:0}
.dph-lessonTop{display:flex;align-items:baseline;justify-content:space-between;gap:10px;font-size:12px}
.dph-lessonMeta{font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.dph-recentRows{display:flex;flex-direction:column;gap:2px}
.dph-recentRow{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--dsw-alias-border-l1);font-size:12px}
.dph-recentRow:last-child{border-bottom:0}
.dph-recentDay{font-size:11px;color:var(--dsw-alias-label-tertiary);white-space:nowrap}
.dph-recentText{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dph-todayGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.dph-todayCard{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);border-radius:9px;padding:8px 10px;font-size:12px;min-width:0}
.dph-todayCard.is-done{border-color:var(--dsw-alias-state-success-primary)}
.dph-todayCard b{display:block;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dph-todayCard span{font-size:11px;color:var(--dsw-alias-label-secondary)}
.dph-coachBody .dph-markdown{padding:0;border:0;background:transparent}
.dph-topicCols{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
.dph-topicBlock{min-width:0;display:flex;flex-direction:column;gap:6px}
.dph-topicBlockTitle{font-size:11.5px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.dph-topicGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.dph-topicItem{border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:6px 8px;background:var(--dsw-alias-bg-layer-2);min-width:0}
.dph-topicItem.is-muted{opacity:.62}
.dph-topicTop{display:flex;justify-content:space-between;gap:8px;font-size:11.5px;min-width:0}
.dph-topicName{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dph-topicValue{color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;white-space:nowrap}
.dph-topicItem .dph-bar{margin-top:4px;height:5px}
.dph-summary{padding:13px 14px;border-radius:12px;background:var(--dsw-alias-bg-layer-2,#fff);border:1px solid var(--dsw-alias-border-l2)}
.dph-summary h2{margin:0 0 4px;font-size:15px}
.dph-summary p{margin:0;color:var(--dsw-alias-label-secondary,#67707c);font-size:12.5px}
.dph-stats{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.dph-stat{border:1px solid var(--dsw-alias-border-l1,#dfe3e8);background:var(--dsw-alias-bg-layer-1,#fff);border-radius:8px;padding:5px 8px;font-size:11.5px;color:var(--dsw-alias-label-secondary,#67707c)}
.dph-stat b{color:var(--dsw-alias-label-primary,#20242a)}
.dph-sectionTitle{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 2px 6px;color:var(--dsw-alias-label-secondary,#67707c);font-size:11.5px;font-weight:700;letter-spacing:.03em}
.dph-today{display:flex;flex-direction:column;gap:7px}
.dph-problemButton{width:100%;text-align:left;appearance:none;border:1px solid var(--dsw-alias-border-l1,#dfe3e8);background:var(--dsw-alias-bg-layer-1,#fff);border-radius:10px;padding:9px 11px;cursor:pointer;color:inherit;display:flex;align-items:flex-start;gap:9px}
.dph-problemButton:hover{border-color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-interactive-bg-hover)}
.dph-problemButton.is-selected{border-color:var(--dsw-alias-label-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-label-primary) 12%,transparent)}
.dph-dot{flex:none;width:8px;height:8px;border-radius:50%;margin-top:5px;background:var(--dsw-alias-border-l3,#aeb7c2)}
.dph-dot.is-done{background:var(--dsw-alias-state-success-primary,#2d9d63)}
.dph-problemMain{min-width:0;flex:1;display:flex;flex-direction:column;gap:1px}
.dph-problemTitle{font-size:12.5px;line-height:18px;font-weight:600;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.dph-problemMeta{font-size:11px;color:var(--dsw-alias-label-tertiary,#7b8491);display:flex;gap:6px;flex-wrap:wrap}
.dph-badge{display:inline-flex;align-items:center;border-radius:5px;padding:1px 5px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary);font-size:10.5px}
.dph-badge.is-done{background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 16%,transparent);color:var(--dsw-alias-state-success-primary)}
.dph-pointBtn{appearance:none;border:1px solid transparent;font:inherit;font-size:10.5px;cursor:pointer;line-height:1.5}
.dph-pointBtn:hover{border-color:var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary)}
.dph-pointBtn:disabled{opacity:.55;cursor:default}
.dph-pointToggle{appearance:none;border:0;font:inherit;cursor:pointer}
.dph-pointToggle:disabled{opacity:.55;cursor:default}
.dph-study{margin-top:16px;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:12px 13px;background:var(--dsw-alias-bg-layer-2)}
.dph-studyHead{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
.dph-studyStats{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.dph-studyStat{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:999px;padding:2px 8px}
.dph-studyRow{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px;font-size:12px}
.dph-studyTextarea{box-sizing:border-box;display:block;width:100%;max-width:100%;min-width:0;min-height:56px;max-height:220px;margin-top:6px;border:1px solid var(--dsw-alias-border-l2);border-radius:9px;padding:8px 9px;font:inherit;font-size:12px;line-height:1.55;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);resize:vertical}
.dph-studyNote{padding:6px 0;border-bottom:1px solid var(--dsw-alias-border-l1);font-size:12px;white-space:pre-wrap;word-break:break-word}
.dph-studyNote:last-child{border-bottom:0}
.dph-study .dph-select{padding:4px 7px;font-size:11.5px;max-width:170px}
.dph-planGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px}
.dph-planGraph{display:flex;gap:10px;overflow-x:auto;padding:4px 0 10px;align-items:stretch}
.dph-graphLevel{display:flex;flex-direction:column;gap:8px;min-width:196px;flex:1}
.dph-graphNode{border:1px solid var(--dsw-alias-border-l2);border-radius:10px;padding:9px 10px;background:var(--dsw-alias-bg-layer-2);min-width:0;display:flex;flex-direction:column;gap:4px}
.dph-graphNode.is-locked{opacity:.62;border-style:dashed}
.dph-graphNode.is-done{border-color:var(--dph-accent-learn)}
.dph-graphNodeTop{display:flex;align-items:baseline;justify-content:space-between;gap:6px}
.dph-graphNodeTitle{font-size:12.5px;font-weight:700;color:var(--dsw-alias-label-primary)}
.dph-graphNodeMeta{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.45}
.dph-graphArrow{display:flex;align-items:center;color:var(--dsw-alias-label-secondary);font-size:18px;flex:none;padding-top:12px}
.dph-planMonth{border:1px solid var(--dsw-alias-border-l2);border-radius:10px;padding:10px 11px;background:var(--dsw-alias-bg-layer-1);display:flex;flex-direction:column;gap:5px}
.dph-planMonth.is-active{border-color:var(--dsw-alias-label-primary);box-shadow:0 0 0 1px var(--dsw-alias-label-primary)}
.dph-planMonthHead{display:flex;justify-content:space-between;gap:8px;align-items:baseline;font-size:12.5px;font-weight:600}
.dph-planMonthMeta{font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.dph-planMonthGoals{margin:0;padding-left:16px;font-size:11.5px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.dph-toolbar{display:flex;gap:7px;flex-wrap:wrap;align-items:center}
.dph-input,.dph-select{border:1px solid var(--dsw-alias-border-l2,#cfd5dd);background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#20242a);border-radius:9px;padding:7px 9px;font:inherit;font-size:12px;min-width:0}
.dph-input{flex:1;min-width:150px}
.dph-select{max-width:170px}
.dph-pager{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;font-size:11.5px;color:var(--dsw-alias-label-tertiary,#7b8491)}
.dph-empty{padding:20px 12px;text-align:center;color:var(--dsw-alias-label-tertiary,#7b8491);font-size:12px}
.dph-error{padding:10px 12px;border:1px solid var(--dsw-alias-state-error-primary);border-radius:10px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent);color:var(--dsw-alias-state-error-primary);font-size:12px;white-space:pre-wrap}
.dph-detailHead{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;border-bottom:1px solid var(--dsw-alias-border-l1,#dfe3e8);padding-bottom:12px;margin-bottom:14px}
.dph-detailHead h2{margin:0;font-size:18px;line-height:25px}
.dph-detailMeta{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px;color:var(--dsw-alias-label-secondary,#67707c);font-size:12px}
.dph-detailActions{display:flex;gap:7px;flex-wrap:wrap;margin-top:12px}
.dph-actionResult{margin:12px 0;padding:11px 13px;border:1px solid var(--dsw-alias-border-l1);border-radius:11px;background:var(--dsw-alias-bg-layer-2);display:flex;flex-direction:column;gap:7px}
.dph-actionResult.is-error{border-color:var(--dsw-alias-state-error-primary);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent)}
.dph-actionTitle{font-size:12.5px;font-weight:700;color:var(--dsw-alias-label-primary)}
.dph-actionText{margin:0;font-size:12px;line-height:1.7;color:var(--dsw-alias-label-secondary)}
.dph-actionCode{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.6 ui-monospace,SFMono-Regular,Consolas,"SF Mono",monospace;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:10px;max-height:240px;overflow:auto;color:var(--dsw-alias-label-primary)}
.dph-statement{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font:12.5px/1.7 ui-monospace,SFMono-Regular,Consolas,"SF Mono",monospace;background:var(--dsw-alias-bg-layer-2,#f5f6f8);border:1px solid var(--dsw-alias-border-l1,#dfe3e8);border-radius:12px;padding:14px 15px;color:var(--dsw-alias-label-primary,#20242a)}
.dph-markdown{padding:14px 16px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);overflow:auto;overflow-wrap:anywhere}
.dph-markdown img{max-width:100%;height:auto;border-radius:8px}
.dph-markdown table{display:block;max-width:100%;overflow:auto}
.dph-detailHint{padding:38px 20px;text-align:center;color:var(--dsw-alias-label-tertiary,#7b8491)}
.dph-stageList{display:flex;flex-wrap:wrap;gap:6px}
.dph-stageChip{border:1px solid var(--dsw-alias-border-l1,#dfe3e8);background:var(--dsw-alias-bg-layer-1,#fff);border-radius:999px;padding:4px 9px;font-size:11px;color:var(--dsw-alias-label-secondary,#67707c)}
.dph-stageChip b{color:var(--dsw-alias-label-primary);margin-right:3px}
.dph-progressStack{display:flex;flex-direction:column;gap:12px;min-width:0}
.dph-routeStage{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:9px 10px;background:var(--dsw-alias-bg-layer-2);display:flex;flex-direction:column;gap:6px;min-width:0}
.dph-routeStage.is-current{border-color:var(--dph-accent)}
.dph-routeStageHead{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:12px;font-weight:600}
button.dph-routeStageHead{appearance:none;border:0;background:transparent;width:100%;padding:0;cursor:pointer;color:inherit;font:inherit;font-weight:600;text-align:left}
.dph-routeStageSub{font-size:11px;color:var(--dsw-alias-label-tertiary);line-height:1.5}
.dph-routeGroups{display:flex;flex-wrap:wrap;gap:5px}
.dph-routeGroup{appearance:none;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);border-radius:8px;padding:4px 7px;font:inherit;font-size:11px;line-height:15px;cursor:pointer;text-align:left}
.dph-routeGroup:hover{border-color:var(--dsw-alias-label-secondary);color:var(--dsw-alias-label-primary)}
.dph-routeGroup.is-active{border-color:var(--dph-accent);color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dph-accent) 10%,transparent);font-weight:600}
.dph-routeGroup b{font-weight:600;color:var(--dsw-alias-label-tertiary);margin-left:4px;font-variant-numeric:tabular-nums}
.dph-routeGuides{display:flex;flex-wrap:wrap;gap:8px;font-size:11px}
.dph-routeGuide{color:var(--dph-accent);text-decoration:none}
.dph-routeGuide:hover{text-decoration:underline}
.dph-routeNext{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:9px 10px;background:var(--dsw-alias-bg-layer-2)}
.dph-routeNextMain{min-width:0;display:flex;flex-direction:column;gap:2px}
.dph-routeNextTitle{font-size:12.5px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dph-routeNextSub{font-size:11px;color:var(--dsw-alias-label-secondary)}
.dph-trackList{display:flex;flex-direction:column;gap:7px}
.dph-trackBtn{appearance:none;width:100%;text-align:left;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:inherit;border-radius:10px;padding:9px 10px;cursor:pointer;display:flex;flex-direction:column;gap:4px}
.dph-trackBtn:hover{border-color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-interactive-bg-hover)}
.dph-trackBtn.is-active{border-color:var(--dph-accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--dph-accent) 14%,transparent)}
.dph-trackBtn.is-muted{opacity:.78}
.dph-trackTop{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:600}
.dph-trackStatus{font-size:10.5px;font-weight:500;color:var(--dsw-alias-label-tertiary);white-space:nowrap}
.dph-trackStatus.is-active{color:var(--dsw-alias-state-success-primary)}
.dph-trackSummary{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.5}
.dph-trackTopics{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:5px;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.dph-courseStage{border:1px solid var(--dsw-alias-border-l1,#dfe3e8);border-radius:12px;padding:10px 11px;background:var(--dsw-alias-bg-layer-2,#f7f8fa)}
.dph-courseStageTitle{font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary,#67707c);margin-bottom:8px}
.dph-courseStage .dph-lessons{gap:7px}
.dph-refLinks{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;font-size:11.5px}
.dph-materialBackdrop{position:fixed;inset:0;z-index:220;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.46)}
.dph-materialModal{width:min(1420px,96vw);height:min(920px,92vh);display:flex;flex-direction:column;overflow:hidden;border:1px solid var(--dsw-alias-border-l2);border-radius:14px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);box-shadow:0 24px 64px rgba(0,0,0,.38)}
.dph-materialHead{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.dph-materialHead h3{margin:0;font-size:14px}
.dph-materialBody{display:grid;grid-template-columns:280px minmax(0,1fr);min-height:0;flex:1}
.dph-materialSide{display:flex;flex-direction:column;min-height:0;border-right:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2)}
.dph-materialSearch{margin:10px 10px 6px;padding:6px 9px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px}
.dph-materialList{overflow:auto;padding:4px 8px 12px}
.dph-materialGroup{margin:10px 4px 4px;font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.dph-materialItem{display:flex;flex-direction:column;gap:2px;width:100%;text-align:left;appearance:none;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:1.35;padding:7px 8px;cursor:pointer}
.dph-materialItem:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dph-materialItem.is-active{border-color:var(--dph-accent-learn);background:color-mix(in srgb,var(--dph-accent-learn) 10%,transparent)}
.dph-materialItemMeta{font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.dph-materialReader{display:flex;flex-direction:column;min-width:0;min-height:0}
.dph-materialReaderHead{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 16px;border-bottom:1px solid var(--dsw-alias-border-l1);flex-wrap:wrap}
.dph-materialReaderTitle{font-size:13px;font-weight:700}
.dph-materialReaderMeta{font-size:11px;color:var(--dsw-alias-label-secondary);margin-top:2px}
.dph-materialTabs{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.dph-materialTab{appearance:none;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);border-radius:7px;padding:4px 9px;font:inherit;font-size:11.5px;cursor:pointer}
.dph-materialTab.is-active{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-secondary)}
.dph-materialContent{flex:1;min-height:0;overflow:auto;padding:18px 22px 28px}
.dph-materialContent .dph-markdown{font-size:13px;line-height:1.65}
.dph-materialPdf{width:100%;height:100%;min-height:620px;border:0;background:#fff;border-radius:8px}
.dph-materialEmpty{padding:28px;color:var(--dsw-alias-label-secondary);font-size:12.5px}
.dph-graphPage{display:grid;grid-template-columns:280px minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);gap:10px;padding:12px 16px 14px;width:100%;height:100%;min-height:0;box-sizing:border-box;overflow:hidden}
.dph-graphTop{grid-column:1 / -1;display:flex;flex-direction:column;gap:6px;min-width:0}
.dph-graphTop h2{margin:0;font-size:16px}
.dph-graphTop p{margin:0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.dph-graphBoard{grid-column:1;grid-row:2;display:flex;flex-direction:column;gap:10px;overflow:auto;padding:2px 10px 2px 2px;align-items:stretch;min-height:0;border-right:1px solid var(--dsw-alias-border-l1)}
.dph-graphCol{display:flex;flex-direction:column;gap:5px;min-width:0;flex:none;justify-content:flex-start}
.dph-graphColLabel{font-size:9.5px;font-weight:700;letter-spacing:.08em;color:var(--dsw-alias-label-secondary);text-transform:uppercase;flex:none}
.dph-graphCard{appearance:none;display:flex;flex-direction:row;align-items:center;justify-content:space-between;gap:5px;text-align:left;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;padding:5px 7px;cursor:pointer;box-shadow:var(--dph-shadow);min-width:0;max-width:100%}
.dph-graphCard:hover{border-color:var(--dsw-alias-label-secondary)}
.dph-graphCard.is-selected{border-color:var(--dph-accent-learn);box-shadow:0 0 0 2px color-mix(in srgb,var(--dph-accent-learn) 20%,transparent)}
.dph-graphCard.is-locked{opacity:.68;border-style:dashed}
.dph-graphCardTop{display:flex;align-items:center;justify-content:space-between;gap:6px}
.dph-graphCardTitle{font-size:11px;font-weight:700;line-height:1.25;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dph-graphCardPct{font-size:10px;color:var(--dsw-alias-label-secondary);flex:none;font-variant-numeric:tabular-nums}
.dph-graphCardMeta{font-size:10px;color:var(--dsw-alias-label-secondary);line-height:1.4;overflow-wrap:anywhere}
.dph-graphCardBar{height:5px;border-radius:99px;background:var(--dsw-alias-interactive-bg-hover);overflow:hidden}
.dph-graphCardBar > i{display:block;height:100%;background:var(--dph-accent-learn)}
.dph-graphNodeDetail{grid-column:2;grid-row:2;display:flex;flex-direction:column;gap:10px;border:1px solid var(--dsw-alias-border-l2);border-radius:14px;background:var(--dsw-alias-bg-layer-1);padding:13px 16px;box-shadow:var(--dph-shadow);min-height:0;height:100%;overflow:auto}
.dph-graphNodeHead{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;flex:none;min-width:0}
.dph-graphNodeHead h3{margin:0 0 4px;font-size:15px}
.dph-graphNodeHead p{margin:0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.55}
.dph-graphNodeSplit{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(340px,.88fr);gap:16px;align-items:start}
.dph-graphNodeLearn{min-width:0}
.dph-graphNodeSide{min-width:0;border-left:1px solid var(--dsw-alias-border-l1);padding-left:16px;display:flex;flex-direction:column;gap:10px}
.dph-stageMaterials{display:flex;flex-direction:column;gap:8px;min-width:0}
.dph-stageMaterialList{display:flex;flex-wrap:nowrap;gap:6px;overflow-x:auto;padding:0 0 4px}
.dph-stageMatBtn{appearance:none;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border-radius:8px;padding:4px 8px;font:inherit;font-size:11px;cursor:pointer;text-align:left;white-space:nowrap;flex:none}
.dph-stageMatBtn:hover{border-color:var(--dsw-alias-label-secondary)}
.dph-stageMatBtn.is-active{border-color:var(--dph-accent-learn);background:color-mix(in srgb,var(--dph-accent-learn) 12%,transparent)}
.dph-stageMatReader{display:flex;flex-direction:column;gap:6px;min-width:0}
.dph-stageMatHead{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.dph-stageMatTitle{font-size:12px;font-weight:700}
.dph-stageMatContent{max-height:min(48vh,560px);overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:12px 14px;background:var(--dsw-alias-bg-base,#fff)}
.dph-stageMatContent .dph-markdown{font-size:12px;line-height:1.62}
.dph-stageMatPdf{width:100%;height:min(48vh,560px);min-height:320px;border:0;background:#fff;border-radius:8px}
.dph-stageMatFocus{font-size:11px;color:var(--dsw-alias-label-secondary);border:1px dashed var(--dsw-alias-border-l2);border-radius:8px;padding:4px 8px;margin-bottom:6px;overflow-wrap:anywhere}
.dph-headFlash{background:color-mix(in srgb,var(--dph-accent-learn) 18%,transparent);border-radius:4px;outline:2px solid color-mix(in srgb,var(--dph-accent-learn) 45%,transparent);outline-offset:2px}
.dph-rubricItem{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:7px 8px;border:1px solid transparent;border-radius:8px}
.dph-rubricItem:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dph-rubricItem.is-active{border-color:var(--dph-accent-learn);background:color-mix(in srgb,var(--dph-accent-learn) 8%,transparent)}
.dph-rubricItem h3{margin:0;font-size:12.5px;font-weight:600;line-height:1.45}
.dph-pointMain{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.dph-pointLink{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;padding:0;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:3px;min-width:0}
.dph-pointLink:hover .dph-pointTitle{color:var(--dph-accent-learn);text-decoration:underline}
.dph-pointRef{font-size:10.5px;color:var(--dsw-alias-label-secondary);line-height:1.35;overflow-wrap:anywhere}
.dph-lessonChips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px}
.dph-lessonChip{appearance:none;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border-radius:8px;padding:5px 9px;font:inherit;font-size:11.5px;cursor:pointer;text-align:left}
.dph-lessonChip.is-active{border-color:var(--dph-accent-learn);background:color-mix(in srgb,var(--dph-accent-learn) 10%,transparent)}
@media (max-width:1050px){
  .dph-graphNodeSplit{grid-template-columns:1fr}
  .dph-graphNodeSide{border-left:0;border-top:1px solid var(--dsw-alias-border-l1);padding-left:0;padding-top:12px}
  .dph-graphPage{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(320px,1fr);overflow:auto}
  .dph-graphBoard{grid-column:1;grid-row:2;flex-direction:row;max-height:112px;border-right:0;border-bottom:1px solid var(--dsw-alias-border-l1);padding:2px 0 8px}
  .dph-graphCol{min-width:150px;flex:0 0 150px}
  .dph-graphNodeDetail{grid-column:1;grid-row:3;height:auto;min-height:320px;overflow:visible}
}
@media (max-width:900px){.dph-materialBody{grid-template-columns:1fr}.dph-materialSide{max-height:220px;border-right:0;border-bottom:1px solid var(--dsw-alias-border-l1)}}
.dph-link{color:var(--dph-accent);text-decoration:none}
.dph-link:hover{text-decoration:underline}
.dph-lessons{display:flex;flex-direction:column;gap:12px}
.dph-lesson{border:1px solid var(--dsw-alias-border-l1,#dfe3e8);border-radius:12px;padding:12px 13px;background:var(--dsw-alias-bg-layer-1,#fff)}
.dph-lesson h3{margin:0 0 3px;font-size:14px}
.dph-lesson p{margin:0;color:var(--dsw-alias-label-secondary,#67707c);font-size:12px}
.dph-lessonQuestions{display:flex;flex-direction:column;gap:5px;margin-top:9px}
.dph-miniQuestion{appearance:none;border:1px solid var(--dsw-alias-border-l1,#dfe3e8);background:var(--dsw-alias-bg-layer-2,#f7f8fa);border-radius:8px;padding:7px 9px;text-align:left;font-size:12px;color:inherit;cursor:pointer}
.dph-miniQuestion:hover{border-color:var(--dsw-alias-label-secondary)}
.dph-rubric{margin:8px 0 0;padding-left:18px;color:var(--dsw-alias-label-secondary,#67707c);font-size:12px;line-height:1.8}
.dph-detailsBox{margin-top:12px;border:1px solid var(--dsw-alias-border-l1,#dfe3e8);border-radius:10px;padding:10px 12px;background:var(--dsw-alias-bg-layer-2,#f7f8fa)}
.dph-detailsBox summary{cursor:pointer;font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary,#67707c)}
.dph-detailsBox h4{margin:10px 0 3px;font-size:12px}
.dph-detailsBox p{margin:3px 0;font-size:12px;line-height:1.65}
@media (max-width:900px){
  .dph-top{padding:14px 16px 10px;align-items:flex-start;flex-direction:column}
  .dph-tabs{padding:8px 16px 0;overflow:auto}
  .dph-body{padding:12px 14px 18px;overflow:auto}
  .dph-grid{grid-template-columns:1fr;height:auto}
  .dph-grid.has-editor{grid-template-columns:1fr;height:auto}
  .dph-pane{overflow:visible}
  .dph-editorPane{min-height:460px}
  .dph-detailSplit{grid-template-columns:1fr}
  .dph-detailStudy{position:static}
  .dph-detailStudy .dph-study{max-height:none}
  .dph-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
  .dph-progressCols{grid-template-columns:1fr}
  .dph-subjectGrid{grid-template-columns:1fr}
  .dph-todayGrid{grid-template-columns:1fr}
  .dph-topicCols{grid-template-columns:1fr}
  .dph-progress{height:auto;overflow:visible}
}
@media (max-width:1200px){
  .dph-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}
  .dph-grid.has-editor{grid-template-columns:minmax(0,1fr) minmax(340px,.9fr)}
}
`;

    function injectStyles() {
      const style = document.createElement("style");
      style.id = "dsh-practice-hub/styles";
      style.textContent = STYLE;
      (document.head || document.documentElement).append(style);
      return () => style.remove();
    }

    function PracticeIcon({ size = 18 }) {
      return h(
        "svg",
        {
          width: size,
          height: size,
          viewBox: "0 0 24 24",
          fill: "none",
          "aria-hidden": true,
        },
        h("path", {
          d: "M5 4.5h11.5a2 2 0 0 1 2 2V19H7a2 2 0 0 1-2-2V4.5Z",
          stroke: "currentColor",
          strokeWidth: 1.6,
          strokeLinejoin: "round",
        }),
        h("path", {
          d: "M5 16.5h13.5M8 8.5h7.5M8 11.5h5.5",
          stroke: "currentColor",
          strokeWidth: 1.6,
          strokeLinecap: "round",
        }),
      );
    }

    function formatDuration(sec) {
      const total = Math.max(0, Math.round(Number(sec) || 0));
      const hours = Math.floor(total / 3600);
      const minutes = Math.floor((total % 3600) / 60);
      const seconds = total % 60;
      if (hours > 0) return `${hours}h${String(minutes).padStart(2, "0")}m`;
      if (minutes > 0) return `${minutes}m${String(seconds).padStart(2, "0")}s`;
      return `${seconds}s`;
    }

    const STUDY_STATUS_LABELS = {
      todo: "待做",
      learning: "进行中",
      solved: "已解决",
      review: "需复习",
      mastered: "已掌握",
    };
    const STUDY_SUBJECT_LABELS = {
      algo: "算法",
      cuda: "CUDA 算子",
      proof: "数学",
      system: "系统设计",
    };
    const COACH_PRESETS = [
      "没思路，给我一个思路提示（不要直接给答案）",
      "帮我分析这道题的考点和切入点",
      "检查我的思路是否可行，指出漏洞",
      "讲解关键步骤和常见易错点",
    ];

    const API_CACHE_PREFIX = "dph:api-cache:v1:";
    const API_CACHE_TTL_MS = 2 * 60_000;
    const API_CACHE_MAX_CHARS = 500_000;
    const apiMemoryCache = new Map();
    let apiCacheBust = 0;

    function readApiCache(key) {
      const now = Date.now();
      const memory = apiMemoryCache.get(key);
      if (memory) {
        if (now - memory.ts < API_CACHE_TTL_MS) return memory.data;
        apiMemoryCache.delete(key);
      }
      try {
        const raw = localStorage.getItem(API_CACHE_PREFIX + key);
        if (!raw) return undefined;
        const entry = JSON.parse(raw);
        if (!entry || now - entry.ts >= API_CACHE_TTL_MS) {
          localStorage.removeItem(API_CACHE_PREFIX + key);
          return undefined;
        }
        apiMemoryCache.set(key, entry);
        return entry.data;
      } catch {
        return undefined;
      }
    }

    function writeApiCache(key, data) {
      const entry = { ts: Date.now(), data };
      apiMemoryCache.set(key, entry);
      try {
        const raw = JSON.stringify(entry);
        if (raw.length <= API_CACHE_MAX_CHARS) {
          localStorage.setItem(API_CACHE_PREFIX + key, raw);
        }
      } catch {
        /* storage is best-effort */
      }
    }

    function clearApiCache() {
      apiMemoryCache.clear();
      apiCacheBust = apiCacheBust === 0 ? 1 : apiCacheBust + 1;
      try {
        const keys = [];
        for (let index = 0; index < localStorage.length; index += 1) {
          const key = localStorage.key(index);
          if (key && key.startsWith(API_CACHE_PREFIX)) keys.push(key);
        }
        for (const key of keys) localStorage.removeItem(key);
      } catch {
        /* storage is best-effort */
      }
    }

    async function apiGet(path, signal) {
      const cached = readApiCache(path);
      if (cached !== undefined) return cached;
      const fetchPath =
        apiCacheBust > 0
          ? `${path}${path.includes("?") ? "&" : "?"}__dph_b=${apiCacheBust}`
          : path;
      const response = await fetch(`${API_BASE}${fetchPath}`, {
        method: "GET",
        credentials: "same-origin",
        headers: { accept: "application/json" },
        signal,
      });
      let data = null;
      try {
        data = await response.json();
      } catch {
        /* non-json error body */
      }
      if (!response.ok || !data || data.ok === false) {
        throw new Error(data?.error || `请求失败（HTTP ${response.status}）`);
      }
      writeApiCache(path, data);
      return data;
    }

    async function apiPost(path, body) {
      const cacheable = path === "/coach/plan" && !body?.force;
      const postCacheKey = cacheable
        ? `POST:${path}:${body?.subject || "algo"}`
        : "";
      if (cacheable) {
        const cached = readApiCache(postCacheKey);
        if (cached !== undefined) return cached;
      }
      const response = await fetch(`${API_BASE}${path}`, {
        method: "POST",
        credentials: "same-origin",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
        },
        body: JSON.stringify(body ?? {}),
      });
      let data = null;
      try {
        data = await response.json();
      } catch {
        /* non-json error body */
      }
      if (!response.ok || !data || data.ok === false) {
        throw new Error(data?.error || `请求失败（HTTP ${response.status}）`);
      }
      const timeOnlyStudyTick =
        path === "/study/update" &&
        body &&
        typeof body === "object" &&
        !("status" in body) &&
        !("mastery" in body) &&
        !("codeQuality" in body) &&
        !("noteText" in body) &&
        !("nextReviewAt" in body) &&
        !("reviewGrade" in body);
      if (cacheable) {
        if (!data.stale) writeApiCache(postCacheKey, data);
      } else if (path !== "/coach" && !timeOnlyStudyTick) {
        clearApiCache();
      }
      return data;
    }

    function formatNumber(value) {
      const n = Number(value);
      return Number.isFinite(n) ? n.toLocaleString("zh-CN") : "0";
    }

    const PLATFORM_LABELS = { luogu: "洛谷" };

    function platformLabel(value) {
      return PLATFORM_LABELS[value] || String(value || "");
    }

    const MARKDOWN_LABELS = {
      code: {
        copyLabel: "复制",
        copiedLabel: "已复制",
        toolbarLabels: {
          codeLabel: "代码",
          wrapLabel: "换行",
          unwrapLabel: "不换行",
        },
      },
      footnotes: "脚注",
    };

    function RichText({ text, variant = "body", className = "dph-markdown" }) {
      const source = String(text ?? "");
      if (MarkdownText) {
        return h(
          "div",
          { className },
          h(MarkdownText, {
            text: source,
            labels: MARKDOWN_LABELS,
            variant,
          }),
        );
      }
      return h("pre", { className: `${className} dph-statement` }, source);
    }

    function useDebounced(value, delay = 280) {
      const [debounced, setDebounced] = useState(value);
      useEffect(() => {
        const timer = window.setTimeout(() => setDebounced(value), delay);
        return () => window.clearTimeout(timer);
      }, [value, delay]);
      return debounced;
    }

    function CopyButton({ text, label = "复制命令" }) {
      const [state, setState] = useState("idle");
      const onClick = async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState("copied");
          window.setTimeout(() => setState("idle"), 1400);
        } catch {
          setState("failed");
        }
      };
      return h(
        "button",
        { type: "button", className: "dph-btn", onClick },
        state === "copied" ? "已复制" : state === "failed" ? "复制失败" : label,
      );
    }

    const EDITOR_SCRIPT_URL = "/dsh-practice-hub/editor.js";

    function loadCodeMirror() {
      if (window.__DPH_CODEMIRROR__) return Promise.resolve(window.__DPH_CODEMIRROR__);
      if (window.__DPH_CODEMIRROR_PROMISE__) return window.__DPH_CODEMIRROR_PROMISE__;
      const promise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = EDITOR_SCRIPT_URL;
        script.async = true;
        script.onload = () => {
          if (window.__DPH_CODEMIRROR__) resolve(window.__DPH_CODEMIRROR__);
          else reject(new Error("编辑器脚本已加载，但未初始化"));
        };
        script.onerror = () => reject(new Error("编辑器脚本加载失败"));
        document.head.appendChild(script);
      });
      window.__DPH_CODEMIRROR_PROMISE__ = promise;
      promise.catch(() => {
        if (window.__DPH_CODEMIRROR_PROMISE__ === promise) {
          window.__DPH_CODEMIRROR_PROMISE__ = null;
        }
      });
      return promise;
    }

    function createCodeMirrorEngine(lib, host, initialDoc, callbacks) {
      const {
        basicSetup,
        cpp,
        EditorView,
        EditorState,
        keymap,
        Prec,
        indentUnit,
        indentMore,
        indentLess,
        HighlightStyle,
        syntaxHighlighting,
        tags,
        completeAnyWord,
        completeFromList,
        startCompletion,
      } = lib;

      const basicCompletionWords = [
        "#include <bits/stdc++.h>",
        "using namespace std;",
        "int main()",
        "return 0;",
        "for (int i = 0; i < n; i++)",
        "while",
        "if",
        "else",
        "const",
        "static",
        "inline",
        "long long",
        "unsigned",
        "signed",
        "bool",
        "char",
        "double",
        "float",
        "int",
        "void",
        "auto",
        "struct",
        "class",
        "vector",
        "string",
        "pair",
        "map",
        "set",
        "unordered_map",
        "unordered_set",
        "queue",
        "stack",
        "deque",
        "priority_queue",
        "array",
        "sort",
        "reverse",
        "lower_bound",
        "upper_bound",
        "unique",
        "push_back",
        "pop_back",
        "emplace_back",
        "size",
        "empty",
        "clear",
        "resize",
        "begin",
        "end",
        "min",
        "max",
        "abs",
        "swap",
        "printf",
        "scanf",
        "malloc",
        "free",
        "memset",
        "memcpy",
        "sqrt",
        "pow",
        "log",
        "__global__",
        "__device__",
        "__host__",
        "blockIdx",
        "threadIdx",
        "blockDim",
        "gridDim",
        "__syncthreads",
      ];
      const cppCompletions = completeFromList(
        basicCompletionWords.map((label) => ({
          label,
          type: label.startsWith("#") || label.includes(" ") ? "text" : "keyword",
        })),
      );

      const highlight = HighlightStyle.define([
        { tag: tags.keyword, color: "var(--dph-code-keyword)" },
        {
          tag: [tags.typeName, tags.className, tags.namespace],
          color: "var(--dph-code-type)",
        },
        { tag: [tags.string, tags.character], color: "var(--dph-code-string)" },
        {
          tag: [tags.number, tags.bool, tags.null],
          color: "var(--dph-code-number)",
        },
        {
          tag: [tags.comment, tags.lineComment, tags.blockComment],
          color: "var(--dph-code-comment)",
          fontStyle: "italic",
        },
        {
          tag: [tags.function(tags.variableName), tags.labelName],
          color: "var(--dph-code-func)",
        },
        {
          tag: [tags.operator, tags.punctuation],
          color: "var(--dph-code-op)",
        },
        {
          tag: [tags.variableName, tags.propertyName],
          color: "var(--dph-code-var)",
        },
      ]);

      const editorKeymap = Prec.highest(
        keymap.of([
          {
            key: "Tab",
            run: (view) => {
                return indentMore(view);
            },
          },
          {
            key: "Shift-Tab",
            run: indentLess,
          },
          {
            key: "Mod-s",
            preventDefault: true,
            run: () => {
              if (typeof callbacks.onSave === "function") callbacks.onSave();
              return true;
            },
          },
          {
            key: "Ctrl-Space",
            preventDefault: true,
            run: (view) => startCompletion(view),
          },
        ]),
      );

      const state = EditorState.create({
        doc: initialDoc,
        extensions: [
          basicSetup,
          cpp(),
          indentUnit.of("    "),
          EditorState.tabSize.of(4),
          syntaxHighlighting(highlight),
          EditorState.languageData.of(() => [
            { autocomplete: completeAnyWord },
            { autocomplete: cppCompletions },
          ]),
          editorKeymap,
          EditorView.updateListener.of((update) => {
            if (update.docChanged && typeof callbacks.onDocChange === "function") {
              callbacks.onDocChange();
            }
          }),
        ],
      });
      const view = new EditorView({ state, parent: host });
      try {
        view.focus();
      } catch {
        /* focus is best-effort */
      }
      return {
        view,
        getDoc: () => view.state.doc.toString(),
        focus: () => view.focus(),
        destroy: () => view.destroy(),
      };
    }

    function ProblemEditor({ problem, kind = "algo", onClose, onProgress }) {
      const isCuda = kind === "cuda";
      const problemKey = isCuda
        ? `cuda:${problem.bank}:${problem.id}`
        : `algo:${problem.platform}:${problem.pid}`;
      const editorApi = isCuda
        ? {
            header: `${problem.bank} #${problem.id} ${problem.title || ""}`.trim(),
            fileHint: `${problem.bank}/${problem.id}/solution.cu`,
            editorPath: `/cuda/editor?bank=${encodeURIComponent(problem.bank)}&id=${encodeURIComponent(problem.id)}`,
            sourcePath: "/cuda/editor",
            sourceBody: () => ({ bank: problem.bank, id: problem.id }),
            savePath: "/cuda/save",
            saveBody: (code) => ({ bank: problem.bank, id: problem.id, code }),
            testPath: "/cuda/test",
            testBody: () => ({ bank: problem.bank, id: problem.id }),
            submitPath: null,
            togglePath: "/cuda/toggle",
            toggleBody: () => ({ bank: problem.bank, id: problem.id }),
          }
        : {
            header: `${problem.pid} ${problem.title || ""}`.trim(),
            fileHint: `${problem.platform}/${problem.pid}/main.cpp`,
            editorPath: `/algo/editor?platform=${encodeURIComponent(problem.platform)}&pid=${encodeURIComponent(problem.pid)}`,
            sourcePath: "/algo/source",
            sourceBody: () => ({ platform: problem.platform, pid: problem.pid }),
            savePath: "/algo/save",
            saveBody: (code) => ({ platform: problem.platform, pid: problem.pid, code }),
            testPath: "/algo/test",
            testBody: () => ({ platform: problem.platform, pid: problem.pid }),
            submitPath: "/algo/submit",
            submitBody: () => ({ platform: problem.platform, pid: problem.pid }),
            togglePath: null,
            toggleBody: () => ({}),
          };
      const hostRef = React.useRef(null);
      const engineRef = React.useRef(null);
      const savedTextRef = React.useRef("");
      const dirtyRef = React.useRef(false);
      const savingRef = React.useRef(false);
      const actionRef = React.useRef("");

      const [loading, setLoading] = useState(true);
      const [loadError, setLoadError] = useState("");
      const [dirty, setDirty] = useState(false);
      const [saving, setSaving] = useState(false);
      const [busy, setBusy] = useState("");
      const [output, setOutput] = useState(null);
      const [fileInfo, setFileInfo] = useState(null);

      const saveCode = async () => {
        const engine = engineRef.current;
        if (!engine || savingRef.current) return false;
        savingRef.current = true;
        setSaving(true);
        try {
          const code = engine.getDoc();
          await apiPost(editorApi.savePath, editorApi.saveBody(code));
          savedTextRef.current = code;
          dirtyRef.current = false;
          setDirty(false);
          setOutput({ kind: "save", ok: true });
          return true;
        } catch (error) {
          setOutput({
            kind: "save",
            ok: false,
            message: error instanceof Error ? error.message : String(error),
          });
          return false;
        } finally {
          savingRef.current = false;
          setSaving(false);
        }
      };

      const runTest = async () => {
        if (actionRef.current) return;
        const saved = await saveCode();
        if (!saved) return;
        actionRef.current = "test";
        setBusy("test");
        try {
          const payload = await apiPost(editorApi.testPath, editorApi.testBody());
          setOutput({
            kind: "test",
            passed: Boolean(payload.passed),
            output: payload.output || "",
          });
          if (typeof onProgress === "function") onProgress();
        } catch (error) {
          setOutput({
            kind: "test",
            passed: false,
            output: error instanceof Error ? error.message : String(error),
          });
        } finally {
          actionRef.current = "";
          setBusy("");
        }
      };

      const runCodeReview = async () => {
        if (actionRef.current) return;
        const saved = await saveCode();
        if (!saved) return;
        actionRef.current = "review";
        setBusy("review");
        try {
          const code = engineRef.current ? engineRef.current.getDoc() : "";
          const payload = await apiPost("/coach/code", {
            key: problemKey,
            subject: isCuda ? "cuda" : "algo",
            id: isCuda ? `${problem.bank}:${problem.id}` : `${problem.platform}:${problem.pid}`,
            title: isCuda
              ? `${problem.bank} #${problem.id} ${problem.title || ""}`.trim()
              : `${problem.pid} ${problem.title || ""}`.trim(),
            code,
            context: String(
              isCuda ? problem.text || "" : problem.statement || "",
            ).slice(0, 3000),
          });
          setOutput({ kind: "review", ...payload });
          if (typeof onProgress === "function") onProgress();
        } catch (error) {
          setOutput({
            kind: "review",
            failed: true,
            message: error instanceof Error ? error.message : String(error),
          });
        } finally {
          actionRef.current = "";
          setBusy("");
        }
      };

      const runSubmit = async () => {
        if (actionRef.current) return;
        const saved = await saveCode();
        if (!saved) return;
        const action = editorApi.submitPath ? "submit" : "toggle";
        actionRef.current = action;
        setBusy(action);
        try {
          if (editorApi.submitPath) {
            const payload = await apiPost(editorApi.submitPath, editorApi.submitBody());
            setOutput({ kind: "submit", ...payload });
          } else {
            const payload = await apiPost(editorApi.togglePath, editorApi.toggleBody());
            setOutput({
              kind: "toggle",
              output: payload.output || "已切换完成状态",
            });
          }
          if (typeof onProgress === "function") onProgress();
        } catch (error) {
          setOutput({
            kind: action,
            failed: true,
            message: error instanceof Error ? error.message : String(error),
          });
        } finally {
          actionRef.current = "";
          setBusy("");
        }
      };

      useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setLoadError("");
        setDirty(false);
        setOutput(null);
        setFileInfo(null);
        dirtyRef.current = false;
        savedTextRef.current = "";

        const boot = async () => {
          try {
            let info = await apiGet(editorApi.editorPath);
            if (!info.exists) {
              await apiPost(editorApi.sourcePath, editorApi.sourceBody());
              info = await apiGet(editorApi.editorPath);
            }
            if (cancelled) return;
            setFileInfo(info);
            savedTextRef.current = info.code || "";
            const lib = await loadCodeMirror();
            if (cancelled) return;
            const host = hostRef.current;
            if (!host) throw new Error("编辑器容器不可用");
            const engine = createCodeMirrorEngine(lib, host, info.code || "", {
              onDocChange: () => {
                const code = engineRef.current ? engineRef.current.getDoc() : "";
                const isDirty = code !== savedTextRef.current;
                if (dirtyRef.current !== isDirty) {
                  dirtyRef.current = isDirty;
                  setDirty(isDirty);
                }
              },
              onSave: () => {
                void saveCode();
              },
            });
            engineRef.current = engine;
            setLoading(false);
          } catch (error) {
            if (cancelled) return;
            setLoadError(error instanceof Error ? error.message : String(error));
            setLoading(false);
          }
        };
        void boot();

        return () => {
          cancelled = true;
          if (engineRef.current) {
            engineRef.current.destroy();
            engineRef.current = null;
          }
        };
      }, [problemKey]);

      const renderOutput = () => {
        if (!output) return null;
        if (output.kind === "save") {
          return h(
            "div",
            { className: "dph-editorOutput" },
            h(
              "div",
              { className: "dph-actionTitle" },
              output.ok ? "已保存到磁盘" : "保存失败",
            ),
            output.ok
              ? null
              : h("pre", { className: "dph-actionCode" }, output.message || ""),
          );
        }
        if (output.kind === "test") {
          return h(
            "div",
            { className: "dph-editorOutput" },
            h(
              "div",
              { className: "dph-actionTitle" },
              output.passed ? "本地测试通过" : "本地测试失败",
            ),
            output.output
              ? h("pre", { className: "dph-actionCode" }, output.output)
              : null,
          );
        }
        if (output.kind === "review") {
          return h(
            "div",
            { className: "dph-editorOutput" },
            h(
              "div",
              { className: "dph-actionTitle" },
              output.failed
                ? "AI 代码评审失败"
                : `AI 代码评审 · 质量 ${output.quality || "—"}/5${output.mastery ? ` · 掌握度 ${output.mastery}/5` : ""}`,
            ),
            output.failed
              ? h("pre", { className: "dph-actionCode" }, output.message || "")
              : h(
                  React.Fragment,
                  null,
                  output.summary
                    ? h("p", { className: "dph-actionText" }, output.summary)
                    : null,
                  output.review ? h(RichText, { text: output.review }) : null,
                  output.issues?.length
                    ? h(
                        "ul",
                        { className: "dph-rubric" },
                        ...output.issues.map((item, index) =>
                          h("li", { key: index }, item),
                        ),
                      )
                    : null,
                ),
          );
        }
        if (output.kind === "toggle") {
          return h(
            "div",
            { className: "dph-editorOutput" },
            h(
              "div",
              { className: "dph-actionTitle" },
              output.failed ? "状态切换失败" : "已切换完成状态",
            ),
            h(
              "pre",
              { className: "dph-actionCode" },
              output.failed ? output.message || "" : output.output || "",
            ),
          );
        }
        if (output.failed) {
          return h(
            "div",
            { className: "dph-editorOutput" },
            h("div", { className: "dph-actionTitle" }, "提交准备失败"),
            h("pre", { className: "dph-actionCode" }, output.message || ""),
          );
        }
        return h(
          "div",
          { className: "dph-editorOutput" },
          h("div", { className: "dph-actionTitle" }, "本地测试通过，可以提交到洛谷"),
          h(
            "p",
            { className: "dph-actionText" },
            `评测语言：${output.language || "C++"}。复制源码后打开洛谷提交页面粘贴提交。`,
          ),
          h(
            "div",
            { className: "dph-detailActions", style: { marginTop: 0 } },
            output.url
              ? h(
                  "a",
                  {
                    className: "dph-btn primary",
                    href: output.url,
                    target: "_blank",
                    rel: "noreferrer",
                  },
                  "打开洛谷提交页面",
                )
              : null,
            h(CopyButton, { text: output.code || "", label: "复制已验证源码" }),
          ),
          output.checks
            ? h("pre", { className: "dph-actionCode" }, output.checks)
            : null,
        );
      };

      return h(
        "div",
        { className: "dph-pane dph-editorPane" },
        h(
          "div",
          { className: "dph-editorTop" },
          h(
            "div",
            { style: { minWidth: 0 } },
            h(
              "div",
              { className: "dph-editorTitle" },
              editorApi.header,
            ),
            h(
              "div",
              { className: "dph-editorSub" },
              fileInfo?.workRelativePath
                ? fileInfo.workRelativePath
                : editorApi.fileHint,
            ),
          ),
          h(
            "div",
            { className: "dph-editorActs" },
            h(
              "button",
              {
                type: "button",
                className: "dph-btn primary",
                disabled: loading || saving || Boolean(busy),
                onClick: () => {
                  void saveCode();
                },
              },
              saving ? "保存中…" : "保存",
            ),
            h(
              "button",
              {
                type: "button",
                className: "dph-btn",
                disabled: loading || Boolean(busy),
                onClick: () => {
                  void runTest();
                },
              },
              busy === "test" ? "测试中…" : "运行测试",
            ),
            h(
              "button",
              {
                type: "button",
                className: "dph-btn",
                disabled: loading || Boolean(busy),
                onClick: () => {
                  void runSubmit();
                },
              },
              isCuda
                ? busy === "toggle"
                  ? "切换中…"
                  : "标记完成"
                : busy === "submit"
                  ? "提交准备中…"
                  : "准备提交",
            ),
            h(
              "button",
              {
                type: "button",
                className: "dph-btn",
                disabled: loading || Boolean(busy),
                onClick: () => {
                  void runCodeReview();
                },
              },
              busy === "review" ? "评阅中…" : "AI 评代码",
            ),
            h(
              "button",
              {
                type: "button",
                className: "dph-btn ghost",
                onClick: onClose,
              },
              "关闭",
            ),
          ),
        ),
        h(
          "div",
          { className: "dph-editorWrap" },
          h("div", { className: "dph-editorHost", ref: hostRef }),
          loading
            ? h("div", { className: "dph-editorOverlay" }, "打开代码文件…")
            : loadError
              ? h("div", { className: "dph-editorOverlay" }, loadError)
              : null,
        ),
        h(
          "div",
          { className: "dph-editorStatus" },
          h("span", null, loading ? "加载中" : dirty ? "未保存" : "已保存"),
          h("span", null, "Tab 缩进 · Ctrl-Space 基础代码补全"),
        ),
        renderOutput(),
      );
    }

    function AutoGrowTextarea({ value, onChange, placeholder, maxHeight = 220 }) {
      const ref = React.useRef(null);
      React.useEffect(() => {
        const el = ref.current;
        if (!el) return;
        el.style.height = "auto";
        const nextHeight = Math.min(el.scrollHeight + 2, maxHeight);
        el.style.height = `${nextHeight}px`;
        el.style.overflowY = el.scrollHeight + 2 > maxHeight ? "auto" : "hidden";
      }, [value, maxHeight]);
      return h("textarea", {
        ref,
        className: "dph-studyTextarea",
        rows: 2,
        value,
        placeholder,
        onChange,
      });
    }

    function StudyCoachPanel({ subject, itemId, studyKey, title, context, refreshTick, onChanged }) {
      const key = studyKey || `${subject}:${itemId}`;
      const [record, setRecord] = useState(null);
      const [error, setError] = useState("");
      const [question, setQuestion] = useState("");
      const [asking, setAsking] = useState(false);
      const [answer, setAnswer] = useState("");
      const [assessment, setAssessment] = useState(null);
      const [noteText, setNoteText] = useState("");
      const [savingNote, setSavingNote] = useState(false);
      const [saving, setSaving] = useState(false);
      const [showNotes, setShowNotes] = useState(false);

      useEffect(() => {
        let cancelled = false;
        setError("");
        const params = new URLSearchParams({
          key,
          subject,
          id: itemId,
          title: title || "",
        });
        apiGet(`/study/item?${params}`)
          .then((payload) => {
            if (!cancelled) setRecord(payload.record || null);
          })
          .catch((err) => {
            if (!cancelled) setError(err.message || String(err));
          });
        return () => {
          cancelled = true;
        };
      }, [key, refreshTick]);

      useEffect(() => {
        let last = Date.now();
        const flush = (updateState) => {
          const now = Date.now();
          const sec = Math.floor((now - last) / 1000);
          if (sec <= 0) return;
          last = now;
          apiPost("/study/update", {
            key,
            subject,
            id: itemId,
            title: title || "",
            addTimeSec: Math.min(sec, 3600),
          })
            .then((payload) => {
              if (updateState && payload?.record) setRecord(payload.record);
            })
            .catch(() => {});
        };
        const timer = window.setInterval(() => flush(true), 30000);
        return () => {
          window.clearInterval(timer);
          flush(false);
        };
      }, [key]);

      const callAction = (path, body) => {
        setSaving(true);
        setError("");
        return apiPost(path, { key, subject, id: itemId, title: title || "", ...body })
          .then((payload) => {
            if (payload?.record) setRecord(payload.record);
            if (typeof onChanged === "function") onChanged();
            return payload;
          })
          .catch((err) => {
            setError(err.message || String(err));
            throw err;
          })
          .finally(() => {
            setSaving(false);
          });
      };

      const updatePatch = (patch) => {
        setSaving(true);
        setError("");
        apiPost("/study/update", {
          key,
          subject,
          id: itemId,
          title: title || "",
          ...patch,
        })
          .then((payload) => {
            if (payload?.record) setRecord(payload.record);
            if (typeof onChanged === "function") onChanged();
          })
          .catch((err) => setError(err.message || String(err)))
          .finally(() => setSaving(false));
      };

      const sendAsk = (text) => {
        const q = String(text === undefined ? question : text).trim();
        if (!q || asking) return;
        setAsking(true);
        setError("");
        setAnswer("");
        apiPost("/coach/ask", {
          key,
          subject,
          id: itemId,
          title: title || "",
          question: q,
          context: context || "",
        })
          .then((payload) => {
            setAnswer(payload.answer || "");
            setAssessment(payload.assessment || null);
            if (payload?.record) setRecord(payload.record);
            setQuestion("");
            if (typeof onChanged === "function") onChanged();
          })
          .catch((err) => setError(err.message || String(err)))
          .finally(() => setAsking(false));
      };

      const saveNote = () => {
        const text = noteText.trim();
        if (!text || savingNote) return;
        setSavingNote(true);
        setError("");
        apiPost("/study/note", {
          key,
          subject,
          id: itemId,
          title: title || "",
          text,
          kind: "manual",
        })
          .then((payload) => {
            if (payload?.record) setRecord(payload.record);
            setNoteText("");
            if (typeof onChanged === "function") onChanged();
          })
          .catch((err) => setError(err.message || String(err)))
          .finally(() => setSavingNote(false));
      };

      const review = (rating) => {
        callAction("/study/review", { rating }).catch(() => {});
      };

      const rec = record || {};
      const notes = rec.notes || [];
      return h(
        "div",
        { className: "dph-study" },
        h(
          "div",
          { className: "dph-studyHead" },
          h(
            "div",
            null,
            h("div", { className: "dph-cardTitle" }, "学习档案 · AI 教练"),
            h(
              "div",
              { className: "dph-cardSub" },
              `${STUDY_SUBJECT_LABELS[subject] || subject} · ${title || itemId}`,
            ),
          ),
          h(
            "span",
            { className: `dph-badge${rec.status === "mastered" ? " is-done" : ""}` },
            STUDY_STATUS_LABELS[rec.status] || rec.status || "待做",
          ),
        ),
        h(
          "div",
          { className: "dph-studyStats" },
          h("span", { className: "dph-studyStat" }, `用时 ${formatDuration(rec.timeSec)}`),
          h("span", { className: "dph-studyStat" }, `提问 ${rec.askCount || 0} 次`),
          h("span", { className: "dph-studyStat" }, `掌握度 ${rec.mastery || 0}/5`),
          subject === "algo" || subject === "cuda"
            ? h(
                "span",
                { className: "dph-studyStat" },
                `代码质量 ${rec.codeQuality || 0}/5`,
              )
            : null,
          h(
            "span",
            { className: "dph-studyStat" },
            `下次复习 ${rec.review?.nextAt || "未安排"}`,
          ),
        ),
        h(
          "div",
          { className: "dph-studyRow" },
          h("span", { className: "dph-cardSub" }, "状态"),
          h(
            "select",
            {
              className: "dph-select",
              value: rec.status || "todo",
              disabled: saving,
              onChange: (event) => updatePatch({ status: event.target.value }),
            },
            ...Object.entries(STUDY_STATUS_LABELS).map(([value, label]) =>
              h("option", { key: value, value }, label),
            ),
          ),
          h("span", { className: "dph-cardSub" }, "掌握度"),
          h(
            "select",
            {
              className: "dph-select",
              value: String(rec.mastery || 0),
              disabled: saving,
              onChange: (event) => updatePatch({ mastery: Number(event.target.value) }),
            },
            ...[0, 1, 2, 3, 4, 5].map((value) =>
              h("option", { key: value, value: String(value) }, value === 0 ? "未评" : `${value}/5`),
            ),
          ),
        ),
        h(
          "div",
          { className: "dph-studyRow" },
          h("span", { className: "dph-cardSub" }, "复习评级"),
          ...[
            ["again", "重来"],
            ["hard", "困难"],
            ["good", "一般"],
            ["easy", "熟练"],
          ].map(([rating, label]) =>
            h(
              "button",
              {
                key: rating,
                type: "button",
                className: "dph-btn ghost",
                style: { padding: "3px 8px", fontSize: 11 },
                disabled: saving,
                onClick: () => review(rating),
              },
              label,
            ),
          ),
        ),
        rec.codeQualityNote
          ? h("div", { className: "dph-detailHint" }, `代码质量备注：${rec.codeQualityNote}`)
          : null,
        error ? h("div", { className: "dph-error", style: { marginTop: 8 } }, error) : null,
        h(
          "div",
          { className: "dph-sectionTitle", style: { marginTop: 12 } },
          h("span", null, "卡住了？问 AI 教练"),
          h("span", null, "会记录提问、判断基础并安排复习"),
        ),
        h(
          "div",
          { className: "dph-studyRow" },
          ...COACH_PRESETS.map((preset) =>
            h(
              "button",
              {
                key: preset,
                type: "button",
                className: "dph-btn ghost",
                style: { padding: "3px 8px", fontSize: 11, textAlign: "left" },
                disabled: asking,
                onClick: () => sendAsk(preset),
              },
              preset,
            ),
          ),
        ),
        h(AutoGrowTextarea, {
          value: question,
          placeholder: "描述你的思路或卡点…（例如：我知道要二分，但不知道怎么处理精度）",
          onChange: (event) => setQuestion(event.target.value),
        }),
        h(
          "div",
          { className: "dph-studyRow" },
          h(
            "button",
            {
              type: "button",
              className: "dph-btn primary",
              disabled: asking || question.trim() === "",
              onClick: () => sendAsk(),
            },
            asking ? "AI 教练思考中…" : "发送问题",
          ),
          h(
            "button",
            {
              type: "button",
              className: "dph-btn ghost",
              disabled: asking,
              onClick: () => sendAsk("请先给我一个提示，让我自己再试一次，不要直接给完整答案。"),
            },
            "只给提示",
          ),
        ),
        answer
          ? h(
              "div",
              { className: "dph-detailsBox dph-studyAnswer" },
              h("h4", null, "AI 教练回答"),
              h(RichText, { text: answer }),
              assessment
                ? h(
                    "div",
                    { className: "dph-detailHint", style: { marginTop: 6 } },
                    `AI 判断：掌握度 ${assessment.mastery || "—"}/5`
                      + `${assessment.foundation ? ` · 基础：${assessment.foundation}` : ""}`
                      + `${assessment.needsReview ? ` · 建议 ${assessment.reviewInDays || 2} 天后复习` : " · 暂不安排复习"}`
                      + `${assessment.note ? ` · 笔记：${assessment.note}` : ""}`,
                  )
                : null,
            )
          : null,
        h(
          "div",
          { className: "dph-studyRow", style: { marginTop: 12 } },
          h("span", { className: "dph-cardSub" }, "不会的记一笔"),
          h(
            "button",
            {
              type: "button",
              className: "dph-btn ghost",
              style: { padding: "3px 8px", fontSize: 11 },
              onClick: () => setShowNotes(true),
            },
            `我的笔记（${notes.length}）`,
          ),
        ),
        h(AutoGrowTextarea, {
          value: noteText,
          placeholder: "写下关键思路、坑点或模板…",
          onChange: (event) => setNoteText(event.target.value),
        }),
        h(
          "div",
          { className: "dph-studyRow" },
          h(
            "button",
            {
              type: "button",
              className: "dph-btn",
              disabled: savingNote || noteText.trim() === "",
              onClick: saveNote,
            },
            savingNote ? "保存中…" : "保存笔记",
          ),
          h(
            "span",
            { className: "dph-detailHint" },
            "笔记同时写入 /root/study/learning/practice-notes",
          ),
        ),
        showNotes || notes.length
          ? h(
              "details",
              {
                className: "dph-detailsBox",
                open: showNotes,
                onToggle: (event) => setShowNotes(event.target.open),
              },
              h("summary", null, `我的笔记（${notes.length}）`),
              notes.length
                ? notes.slice(0, 12).map((note) =>
                    h(
                      "div",
                      { key: note.id || `${note.ts}-${note.text}`, className: "dph-studyNote" },
                      h(
                        "div",
                        { className: "dph-detailHint" },
                        `${String(note.ts || "").slice(0, 16).replace("T", " ")} · ${note.kind || "note"}`,
                      ),
                      String(note.text || ""),
                    ),
                  )
                : h("div", { className: "dph-detailHint" }, "还没有笔记"),
            )
          : null,
      );
    }

    function CoachPlanCard({ coachPlan, loading, error, onCoach, title = "AI 教练评估与计划调整" }) {
      const cp = coachPlan?.plan || null;
      return h(
        React.Fragment,
        null,
        error ? h("div", { className: "dph-error" }, error) : null,
        h(
          "div",
          { className: "dph-card" },
          h(
            "div",
            { className: "dph-cardHead" },
            h(
              "span",
              { className: "dph-cardTitle" },
              `${title}${coachPlan?.stale ? "（数据已更新，建议重新评估）" : ""}`,
            ),
            h(
              "button",
              {
                type: "button",
                className: "dph-btn",
                disabled: loading,
                onClick: () => onCoach && onCoach(true),
              },
              loading ? "AI 评估中…" : "让 AI 重新评估",
            ),
          ),
          cp
            ? h(
                React.Fragment,
                null,
                h(
                  "div",
                  { className: "dph-detailMeta", style: { marginBottom: 8 } },
                  h(
                    "span",
                    { className: "dph-badge is-done" },
                    `基础：${cp.foundation?.level || "待评估"} · ${cp.foundation?.score ?? 0}/100`,
                  ),
                  coachPlan?.cached ? h("span", null, "今日已评估") : h("span", null, "刚刚评估"),
                ),
                cp.foundation?.evidence?.length
                  ? h(
                      "ul",
                      { className: "dph-rubric" },
                      ...cp.foundation.evidence.map((item, index) =>
                        h("li", { key: index }, item),
                      ),
                    )
                  : null,
                h(
                  "div",
                  { className: "dph-detailMeta", style: { marginTop: 8 } },
                  h("span", null, `薄弱：${(cp.weakTopics || []).join("、") || "暂无"}`),
                ),
                cp.dailyPlan?.length
                  ? h(
                      "div",
                      { className: "dph-detailsBox" },
                      h("h4", null, "今日/近期建议"),
                      h(
                        "ul",
                        { className: "dph-rubric" },
                        ...cp.dailyPlan.map((item, index) =>
                          h("li", { key: index }, `${item.minutes} 分钟 · ${item.task}`),
                        ),
                      ),
                    )
                  : null,
                cp.weeklyAdjustments?.length
                  ? h(
                      "div",
                      { className: "dph-detailsBox" },
                      h("h4", null, "本周每日调整"),
                      h(
                        "ul",
                        { className: "dph-rubric" },
                        ...cp.weeklyAdjustments.map((item, index) =>
                          h("li", { key: index }, `${item.day || ""}：${item.suggestion || ""}`),
                        ),
                      ),
                    )
                  : null,
                cp.monthAdjustments?.length
                  ? h(
                      "div",
                      { className: "dph-detailsBox" },
                      h("h4", null, "阶段/月份调整建议"),
                      h(
                        "ul",
                        { className: "dph-rubric" },
                        ...cp.monthAdjustments.map((item, index) =>
                          h("li", { key: index }, `${item.month || ""}：${item.suggestion || ""}`),
                        ),
                      ),
                    )
                  : null,
                cp.reviewAdvice?.length
                  ? h(
                      "div",
                      { className: "dph-detailsBox" },
                      h("h4", null, "复习建议"),
                      h(
                        "ul",
                        { className: "dph-rubric" },
                        ...cp.reviewAdvice.map((item, index) =>
                          h("li", { key: index }, item),
                        ),
                      ),
                    )
                  : null,
                cp.summary
                  ? h("div", { className: "dph-studyAnswer" }, h(RichText, { text: cp.summary }))
                  : null,
              )
            : h(
                "div",
                { className: "dph-detailHint", style: { padding: "10px 0" } },
                loading
                  ? "AI 教练正在分析你的提问、掌握度、用时和复习情况…"
                  : "点击「让 AI 重新评估」，根据真实做题与提问记录调整每日/每周/阶段计划。",
              ),
        ),
      );
    }

    function PlanGraph({ graph }) {
      const nodes = graph?.nodes || [];
      if (!nodes.length) return null;
      const maxLevel = Math.max(...nodes.map((node) => Number(node.level) || 0));
      const levels = [];
      for (let level = 0; level <= maxLevel; level += 1) {
        levels.push(nodes.filter((node) => (Number(node.level) || 0) === level));
      }
      return h(
        "div",
        null,
        h(
          "div",
          { className: "dph-sectionTitle" },
          h("span", null, "学习路径图"),
          h("span", null, `${nodes.length} 个模块 · 按先修关系分层`),
        ),
        h(
          "div",
          { className: "dph-planGraph" },
          ...levels.map((levelNodes, levelIndex) => [
            h(
              "div",
              { key: `level-${levelIndex}`, className: "dph-graphLevel" },
              ...levelNodes.map((node) =>
                h(
                  "div",
                  {
                    key: node.id,
                    className: `dph-graphNode${node.unlocked ? "" : " is-locked"}${
                      node.total > 0 && node.done >= node.total ? " is-done" : ""
                    }`,
                  },
                  h(
                    "div",
                    { className: "dph-graphNodeTop" },
                    h(
                      "span",
                      { className: "dph-graphNodeTitle" },
                      `${node.unlocked ? "" : "🔒 "}${node.shortTitle || node.title}`,
                    ),
                    h(
                      "span",
                      { className: "dph-topicValue" },
                      node.total > 0 ? `${node.percent}%` : "—",
                    ),
                  ),
                  h(
                    "div",
                    { className: "dph-graphNodeMeta" },
                    node.requires?.length
                      ? `先修：${node.requires.join(" / ")}`
                      : "入口模块",
                  ),
                  h(
                    "div",
                    { className: "dph-graphNodeMeta" },
                    node.total > 0
                      ? `${formatNumber(node.done)} / ${formatNumber(node.total)} 学习点`
                      : "待补充",
                  ),
                  h(
                    "div",
                    { className: "dph-bar" },
                    h("div", {
                      className: "dph-barFill",
                      style: { width: `${node.percent || 0}%` },
                    }),
                  ),
                ),
              ),
            ),
            levelIndex < levels.length - 1
              ? h(
                  "div",
                  { key: `arrow-${levelIndex}`, className: "dph-graphArrow" },
                  "→",
                )
              : null,
          ]).flat(),
        ),
      );
    }

    function SubjectPlanView({
      plan,
      planError,
      coachPlan,
      coachPlanLoading,
      coachPlanError,
      onCoach,
      onOpenItem,
    }) {
      if (planError && !plan) return h("div", { className: "dph-error" }, planError);
      if (!plan) return h("div", { className: "dph-empty" }, "读取训练计划中…");
      const todayPlan = plan.todayPlan || null;
      const week = plan.week || [];
      const roadmap = plan.roadmap || [];
      const focusNames = (plan.focusTopics || []).map((topic) => topic.name);
      return h(
        React.Fragment,
        null,
        h(
          "div",
          { className: "dph-summary" },
          h("h2", null, plan.title || "训练计划"),
          h(
            "p",
            null,
            `每日目标 ${plan.dailyCount} 项 / 约 ${plan.dailyMinutes} 分钟 · 当前重点 ${focusNames.join(" → ") || "—"} · 计划随做题与提问自动调整`,
          ),
          h(
            "div",
            { className: "dph-stats" },
            h("span", { className: "dph-stat" }, "进度 ", h("b", null, `${formatNumber(plan.done)}/${formatNumber(plan.total)}`)),
            h("span", { className: "dph-stat" }, "完成度 ", h("b", null, `${plan.percent}%`)),
            plan.lessonsTotal
              ? h("span", { className: "dph-stat" }, "小节 ", h("b", null, `${plan.lessonsDone}/${plan.lessonsTotal}`))
              : null,
          ),
          h(
            "div",
            { className: "dph-bar" },
            h("div", { className: "dph-barFill", style: { width: `${plan.percent}%` } }),
          ),
        ),
        h(PlanGraph, { graph: plan.graph }),
        h(
          "div",
          { className: "dph-card" },
          h(
            "div",
            { className: "dph-cardHead" },
            h(
              "span",
              { className: "dph-cardTitle" },
              `今日计划${todayPlan ? ` · ${todayPlan.day} ${todayPlan.weekday}` : ""}`,
            ),
            h(
              "span",
              { className: "dph-cardSub" },
              `目标 ${plan.dailyCount} 项 · 约 ${plan.dailyMinutes} 分钟`,
            ),
          ),
          todayPlan && (todayPlan.topics || []).length
            ? (todayPlan.topics || []).map((group) =>
                h(
                  "div",
                  { key: group.topic, style: { marginBottom: 10 } },
                  h(
                    "div",
                    { className: "dph-lessonTop" },
                    h("span", { style: { fontWeight: 600 } }, group.topic),
                    h("span", { className: "dph-lessonMeta" }, `${group.count} 项`),
                  ),
                  h(
                    "div",
                    { className: "dph-lessonQuestions" },
                    ...(group.problems || []).map((item) =>
                      h(
                        "button",
                        {
                          key: item.uid || item.label,
                          type: "button",
                          className: "dph-miniQuestion",
                          onClick: () => onOpenItem && onOpenItem(item),
                        },
                        item.label || item.title || item.id || "查看",
                      ),
                    ),
                  ),
                ),
              )
            : h("div", { className: "dph-detailHint" }, "当前没有可安排的新内容，先完成前置小节或复习到期内容。"),
          todayPlan?.reviews?.length
            ? h(
                "div",
                { className: "dph-detailsBox" },
                h("h4", null, `到期复习（${todayPlan.reviewCount}）`),
                h(
                  "ul",
                  { className: "dph-rubric" },
                  ...todayPlan.reviews.map((item, index) =>
                    h(
                      "li",
                      { key: `${item.key}-${index}` },
                      `${STUDY_SUBJECT_LABELS[item.subject] || item.subject} · ${item.title} · ${item.nextAt}`,
                    ),
                  ),
                ),
              )
            : null,
          (plan.adjustments || []).length
            ? h(
                "div",
                { className: "dph-detailsBox" },
                h("h4", null, "今天为什么这样安排"),
                h(
                  "ul",
                  { className: "dph-rubric" },
                  ...(plan.adjustments || []).map((item, index) =>
                    h("li", { key: index }, item),
                  ),
                ),
              )
            : null,
        ),
        h(
          "div",
          { className: "dph-sectionTitle" },
          h("span", null, "未来 7 天计划"),
          h("span", null, "随进度自动滚动调整"),
        ),
        h(
          "div",
          { className: "dph-planGrid" },
          ...week.map((item) =>
            h(
              "div",
              {
                key: item.day,
                className: `dph-planMonth${item.isToday ? " is-active" : ""}`,
              },
              h(
                "div",
                { className: "dph-planMonthHead" },
                h("span", null, `${item.day} · ${item.weekday}`),
                h("span", { className: "dph-planMonthMeta" }, item.isToday ? "今天" : `${item.total} 项`),
              ),
              h(
                "div",
                { className: "dph-detailMeta" },
                ...(item.topics || []).map((group) =>
                  h("span", { key: group.topic, className: "dph-badge" }, `${group.topic} × ${group.count}`),
                ),
                item.reviewCount
                  ? h("span", { className: "dph-badge" }, `复习 ${item.reviewCount}`)
                  : null,
              ),
              h(
                "div",
                { className: "dph-cardSub" },
                (item.topics || [])
                  .flatMap((group) => group.problems || [])
                  .map((problem) => problem.label || problem.pid || problem.title)
                  .join("；")
                  .slice(0, 120),
              ),
            ),
          ),
        ),
        h(
          "div",
          { className: "dph-sectionTitle" },
          h("span", null, "先修路线"),
          h("span", null, "按主题先修关系逐步解锁"),
        ),
        h(
          "div",
          { className: "dph-today" },
          ...roadmap.map((phase) =>
            h(
              "div",
              { key: phase.id, className: "dph-courseStage" },
              h("div", { className: "dph-courseStageTitle" }, phase.title),
              h(
                "div",
                { className: "dph-topicGrid" },
                ...phase.topics.map((topic) => {
                  const ratio = percentOf(topic.done, topic.target || topic.total || 1);
                  return h(
                    "div",
                    {
                      key: topic.name,
                      className: `dph-topicItem${topic.unlocked ? "" : " is-muted"}`,
                    },
                    h(
                      "div",
                      { className: "dph-topicTop" },
                      h("span", { className: "dph-topicName", title: topic.name }, `${topic.name}${topic.unlocked ? "" : " 🔒"}`),
                      h("span", { className: "dph-topicValue" }, `${formatNumber(topic.done)}/${formatNumber(topic.total)}`),
                    ),
                    h(
                      "div",
                      { className: "dph-cardSub" },
                      topic.unlocked
                        ? `路线目标 ${topic.done}/${topic.target} · 学过 ${topic.studies?.studied || 0} · 提问 ${topic.studies?.asks || 0} · 掌握 ${topic.studies?.avgMastery || 0}/5`
                        : `先学：${(topic.requires || []).join(" / ")}`,
                    ),
                    h(
                      "div",
                      { className: "dph-bar" },
                      h("div", { className: "dph-barFill", style: { width: `${ratio}%` } }),
                    ),
                  );
                }),
              ),
            ),
          ),
        ),
        h(CoachPlanCard, {
          coachPlan,
          loading: coachPlanLoading,
          error: coachPlanError,
          onCoach,
        }),
      );
    }

    function AlgoPlanView({
      plan,
      planError,
      overview,
      coachPlan,
      coachPlanLoading,
      coachPlanError,
      onCoach,
      onOpenProblem,
    }) {
      if (planError && !plan) {
        return h("div", { className: "dph-error" }, planError);
      }
      if (!plan) {
        return h("div", { className: "dph-empty" }, "读取学习计划中…");
      }
      const months = plan.months || [];
      const active = months[plan.activeMonthIndex] || null;
      const roadmap = plan.roadmap || [];
      const todayPlan = plan.todayPlan || null;
      const week = plan.week || [];
      const topics = plan.topics || overview?.topics || [];
      const coverage = plan.topicCoverage || overview?.topicCoverage || null;
      const cp = coachPlan?.plan || null;
      const focusTopics = plan.focusTopics || [];
      return h(
        React.Fragment,
        null,
        h(
          "div",
          { className: "dph-summary" },
          h("h2", null, "算法训练"),
          h(
            "p",
            null,
            `当前月份 ${active ? `${active.month} · ${active.theme}` : "—"} · 每日目标 ${plan.dailyCount} 题 / 约 ${plan.dailyMinutes} 分钟 · 计划会随做题、提问与复习记录自动调整`,
          ),
          h(
            "div",
            { className: "dph-stats" },
            h("span", { className: "dph-stat" }, "总题数 ", h("b", null, formatNumber(plan.total))),
            h("span", { className: "dph-stat" }, "已做 ", h("b", null, formatNumber(plan.done))),
            h("span", { className: "dph-stat" }, "完成度 ", h("b", null, `${plan.percent}%`)),
            h(
              "span",
              { className: "dph-stat" },
              "已分类 ",
              h("b", null, `${formatNumber(plan.classified)} / ${formatNumber(plan.total)}`),
            ),
            h(
              "span",
              { className: "dph-stat" },
              "当前重点 ",
              h("b", null, focusTopics.map((topic) => topic.name).join(" → ") || "—"),
            ),
          ),
          h(
            "div",
            { className: "dph-bar" },
            h("div", { className: "dph-barFill", style: { width: `${plan.percent}%` } }),
          ),
        ),
        h(
          "div",
          { className: "dph-card" },
          h(
            "div",
            { className: "dph-cardHead" },
            h(
              "span",
              { className: "dph-cardTitle" },
              `今日计划${todayPlan ? ` · ${todayPlan.day} ${todayPlan.weekday}` : ""}`,
            ),
            h(
              "span",
              { className: "dph-cardSub" },
              `目标 ${plan.dailyCount} 题 · 约 ${plan.dailyMinutes} 分钟`,
            ),
          ),
          todayPlan && (todayPlan.topics || []).length
            ? h(
                React.Fragment,
                null,
                ...(todayPlan.topics || []).map((group) =>
                  h(
                    "div",
                    { key: group.topic, style: { marginBottom: 10 } },
                    h(
                      "div",
                      { className: "dph-lessonTop" },
                      h("span", { style: { fontWeight: 600 } }, group.topic),
                      h("span", { className: "dph-lessonMeta" }, `${group.count} 题`),
                    ),
                    h(
                      "div",
                      { className: "dph-lessonQuestions" },
                      ...(group.problems || []).map((problem) =>
                        h(
                          "button",
                          {
                            key: problem.pid,
                            type: "button",
                            className: "dph-miniQuestion",
                            onClick: () => onOpenProblem && onOpenProblem(problem),
                          },
                          `${problem.pid} · ${problem.title}${problem.difficultyLabel ? ` · ${problem.difficultyLabel}` : ""}`,
                        ),
                      ),
                    ),
                  ),
                ),
              )
            : h("div", { className: "dph-detailHint" }, "当前没有可安排的新题，先复习笔记或检查前置主题。"),
          todayPlan?.reviews?.length
            ? h(
                "div",
                { className: "dph-detailsBox" },
                h("h4", null, `到期复习（${todayPlan.reviewCount}）`),
                h(
                  "ul",
                  { className: "dph-rubric" },
                  ...todayPlan.reviews.map((item, index) =>
                    h(
                      "li",
                      { key: `${item.key}-${index}` },
                      `${STUDY_SUBJECT_LABELS[item.subject] || item.subject} · ${item.title} · 下次复习 ${item.nextAt}`,
                    ),
                  ),
                ),
              )
            : null,
          (plan.adjustments || []).length
            ? h(
                "div",
                { className: "dph-detailsBox" },
                h("h4", null, "今天为什么这样安排"),
                h(
                  "ul",
                  { className: "dph-rubric" },
                  ...(plan.adjustments || []).map((item, index) =>
                    h("li", { key: index }, item),
                  ),
                ),
              )
            : null,
        ),
        h(
          "div",
          { className: "dph-sectionTitle" },
          h("span", null, "未来 7 天计划"),
          h("span", null, "随进度自动滚动调整"),
        ),
        h(
          "div",
          { className: "dph-planGrid" },
          ...week.map((item) =>
            h(
              "div",
              {
                key: item.day,
                className: `dph-planMonth${item.isToday ? " is-active" : ""}`,
              },
              h(
                "div",
                { className: "dph-planMonthHead" },
                h("span", null, `${item.day} · ${item.weekday}`),
                h(
                  "span",
                  { className: "dph-planMonthMeta" },
                  item.isToday ? "今天" : `${item.total} 题`,
                ),
              ),
              h(
                "div",
                { className: "dph-detailMeta" },
                ...(item.topics || []).map((group) =>
                  h("span", { key: group.topic, className: "dph-badge" }, `${group.topic} × ${group.count}`),
                ),
                item.reviewCount
                  ? h("span", { className: "dph-badge" }, `复习 ${item.reviewCount}`)
                  : null,
              ),
              h(
                "div",
                { className: "dph-cardSub" },
                (item.topics || [])
                  .flatMap((group) => group.problems || [])
                  .map((problem) => problem.pid)
                  .join("、"),
              ),
            ),
          ),
        ),
        coachPlanError ? h("div", { className: "dph-error" }, coachPlanError) : null,
        h(
          "div",
          { className: "dph-card" },
          h(
            "div",
            { className: "dph-cardHead" },
            h(
              "span",
              { className: "dph-cardTitle" },
              `AI 教练评估与计划调整${coachPlan?.stale ? "（数据已更新，建议重新评估）" : ""}`,
            ),
            h(
              "button",
              {
                type: "button",
                className: "dph-btn",
                disabled: coachPlanLoading,
                onClick: () => onCoach(true),
              },
              coachPlanLoading ? "AI 评估中…" : "让 AI 重新评估",
            ),
          ),
          cp
            ? h(
                React.Fragment,
                null,
                h(
                  "div",
                  { className: "dph-detailMeta", style: { marginBottom: 8 } },
                  h(
                    "span",
                    { className: "dph-badge is-done" },
                    `基础：${cp.foundation?.level || "待评估"} · ${cp.foundation?.score ?? 0}/100`,
                  ),
                  coachPlan?.cached ? h("span", null, "今日已评估") : h("span", null, "刚刚评估"),
                ),
                cp.foundation?.evidence?.length
                  ? h(
                      "ul",
                      { className: "dph-rubric" },
                      ...cp.foundation.evidence.map((item, index) =>
                        h("li", { key: index }, item),
                      ),
                    )
                  : null,
                h(
                  "div",
                  { className: "dph-detailMeta", style: { marginTop: 8 } },
                  h("span", null, `薄弱：${(cp.weakTopics || []).join("、") || "暂无"}`),
                ),
                cp.dailyPlan?.length
                  ? h(
                      "div",
                      { className: "dph-detailsBox" },
                      h("h4", null, "今日/近期建议"),
                      h(
                        "ul",
                        { className: "dph-rubric" },
                        ...cp.dailyPlan.map((item, index) =>
                          h("li", { key: index }, `${item.minutes} 分钟 · ${item.task}`),
                        ),
                      ),
                    )
                  : null,
                cp.weeklyAdjustments?.length
                  ? h(
                      "div",
                      { className: "dph-detailsBox" },
                      h("h4", null, "本周每日调整"),
                      h(
                        "ul",
                        { className: "dph-rubric" },
                        ...cp.weeklyAdjustments.map((item, index) =>
                          h(
                            "li",
                            { key: index },
                            `${item.day || ""}：${item.suggestion || ""}`,
                          ),
                        ),
                      ),
                    )
                  : null,
                cp.monthAdjustments?.length
                  ? h(
                      "div",
                      { className: "dph-detailsBox" },
                      h("h4", null, "月份调整建议"),
                      h(
                        "ul",
                        { className: "dph-rubric" },
                        ...cp.monthAdjustments.map((item, index) =>
                          h(
                            "li",
                            { key: index },
                            `${item.month || ""}：${item.suggestion || ""}`,
                          ),
                        ),
                      ),
                    )
                  : null,
                cp.reviewAdvice?.length
                  ? h(
                      "div",
                      { className: "dph-detailsBox" },
                      h("h4", null, "复习建议"),
                      h(
                        "ul",
                        { className: "dph-rubric" },
                        ...cp.reviewAdvice.map((item, index) =>
                          h("li", { key: index }, item),
                        ),
                      ),
                    )
                  : null,
                cp.summary
                  ? h("div", { className: "dph-studyAnswer" }, h(RichText, { text: cp.summary }))
                  : null,
              )
            : h(
                "div",
                { className: "dph-detailHint", style: { padding: "10px 0" } },
                coachPlanLoading
                  ? "AI 教练正在分析你的提问、掌握度、用时和复习情况…"
                  : "点击「让 AI 重新评估」，根据真实做题与提问记录判断基础并调整每日/每周/每月计划。",
              ),
        ),
        h(
          "div",
          { className: "dph-sectionTitle" },
          h("span", null, "主题先修路线"),
          h("span", null, "按 topic 先修关系逐步解锁"),
        ),
        h(
          "div",
          { className: "dph-today" },
          ...roadmap.map((phase) =>
            h(
              "div",
              { key: phase.id, className: "dph-courseStage" },
              h("div", { className: "dph-courseStageTitle" }, phase.title),
              h(
                "div",
                { className: "dph-topicGrid" },
                ...phase.topics.map((topic) => {
                  const ratio = percentOf(topic.done, topic.target || topic.total || 1);
                  return h(
                    "div",
                    {
                      key: topic.name,
                      className: `dph-topicItem${topic.unlocked ? "" : " is-muted"}`,
                    },
                    h(
                      "div",
                      { className: "dph-topicTop" },
                      h(
                        "span",
                        { className: "dph-topicName", title: topic.name },
                        `${topic.name}${topic.unlocked ? "" : " 🔒"}`,
                      ),
                      h(
                        "span",
                        { className: "dph-topicValue" },
                        `${formatNumber(topic.done)}/${formatNumber(topic.total)}`,
                      ),
                    ),
                    h(
                      "div",
                      { className: "dph-cardSub" },
                      topic.unlocked
                        ? `路线目标 ${topic.done}/${topic.target} · 学过 ${topic.studies?.studied || 0} · 提问 ${topic.studies?.asks || 0} · 掌握 ${topic.studies?.avgMastery || 0}/5`
                        : `先学：${(topic.requires || []).join(" / ")}`,
                    ),
                    h(
                      "div",
                      { className: "dph-bar" },
                      h("div", {
                        className: "dph-barFill",
                        style: { width: `${ratio}%` },
                      }),
                    ),
                  );
                }),
              ),
            ),
          ),
        ),
        h(
          "div",
          { className: "dph-sectionTitle", style: { marginTop: 14 } },
          h("span", null, "12 个月主题进度"),
          h("span", null, `${months.length} 个月`),
        ),
        h(
          "div",
          { className: "dph-planGrid" },
          ...months.map((month) =>
            h(
              "div",
              {
                key: month.month,
                className: `dph-planMonth${month.active ? " is-active" : ""}`,
              },
              h(
                "div",
                { className: "dph-planMonthHead" },
                h("span", null, `${month.month} · ${month.theme}`),
                h(
                  "span",
                  { className: "dph-planMonthMeta" },
                  `${month.done}/${formatNumber(month.total)} · ${month.percent}%`,
                ),
              ),
              h(
                "div",
                { className: "dph-detailMeta" },
                month.active
                  ? h("span", { className: "dph-badge is-done" }, "本月")
                  : month.status === "done"
                    ? h("span", { className: "dph-badge is-done" }, "已完成")
                    : month.status === "past"
                      ? h("span", { className: "dph-badge" }, "已过")
                      : h("span", { className: "dph-badge" }, "待开始"),
                h("span", null, (month.topics || []).join(" / ")),
              ),
              h(
                "div",
                { className: "dph-bar" },
                h("div", {
                  className: "dph-barFill",
                  style: { width: `${month.percent}%` },
                }),
              ),
              h(
                "ul",
                { className: "dph-planMonthGoals" },
                ...(month.goals || []).map((goal, index) =>
                  h("li", { key: index }, goal),
                ),
              ),
            ),
          ),
        ),
        h(
          "div",
          { className: "dph-sectionTitle", style: { marginTop: 14 } },
          h("span", null, "洛谷题目分类总览"),
          h(
            "span",
            null,
            coverage
              ? `已分类 ${formatNumber(coverage.classified)} / ${formatNumber(coverage.total)} · 未分类 ${formatNumber(coverage.unclassified)}`
              : `${topics.length} 个分类`,
          ),
        ),
        h(
          "div",
          { className: "dph-topicGrid" },
          ...topics.map((topic) => {
            const ratio = percentOf(topic.done, topic.total);
            return h(
              "div",
              { key: topic.name, className: "dph-topicItem" },
              h(
                "div",
                { className: "dph-topicTop" },
                h("span", { className: "dph-topicName" }, topic.name),
                h(
                  "span",
                  { className: "dph-topicValue" },
                  `${formatNumber(topic.done)}/${formatNumber(topic.total)}`,
                ),
              ),
              h(
                "div",
                { className: "dph-bar" },
                h("div", { className: "dph-barFill", style: { width: `${ratio}%` } }),
              ),
            );
          }),
        ),
      );
    }

    function AlgoView({ refreshTick }) {
      const [overview, setOverview] = useState(null);
      const [overviewError, setOverviewError] = useState("");
      const [viewMode, setViewMode] = useState("route");
      const [plan, setPlan] = useState(null);
      const [planError, setPlanError] = useState("");
      const [coachPlan, setCoachPlan] = useState(null);
      const [coachPlanLoading, setCoachPlanLoading] = useState(false);
      const [coachPlanError, setCoachPlanError] = useState("");
      const [route, setRoute] = useState(null);
      const [routeError, setRouteError] = useState("");
      const [routeLoading, setRouteLoading] = useState(false);
      const [openStageId, setOpenStageId] = useState("");
      const [selectedGroupId, setSelectedGroupId] = useState("");
      const [groupData, setGroupData] = useState(null);
      const [groupError, setGroupError] = useState("");
      const [groupLoading, setGroupLoading] = useState(false);
      const [query, setQuery] = useState("");
      const debouncedQuery = useDebounced(query);
      const [platform, setPlatform] = useState("luogu");
      const [status, setStatus] = useState("all");
      const [offset, setOffset] = useState(0);
      const [page, setPage] = useState(null);
      const [pageError, setPageError] = useState("");
      const [pageLoading, setPageLoading] = useState(false);
      const [selected, setSelected] = useState(null);
      const [detailError, setDetailError] = useState("");
      const [detailLoading, setDetailLoading] = useState(false);
      const [editorOpen, setEditorOpen] = useState(false);
      const [planDrawerOpen, setPlanDrawerOpen] = useState(false);
      const [actionBusy, setActionBusy] = useState("");
      const [actionError, setActionError] = useState("");
      const [actionResult, setActionResult] = useState(null);

      useEffect(() => {
        if (!planDrawerOpen) return undefined;
        const handleKey = (event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            setPlanDrawerOpen(false);
          }
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
      }, [planDrawerOpen]);

      const loadOverview = () => {
        setOverviewError("");
        apiGet("/algo/overview")
          .then(setOverview)
          .catch((error) => setOverviewError(error.message || String(error)));
      };

      const loadRoute = () => {
        setRouteLoading(true);
        setRouteError("");
        apiGet("/algo/route")
          .then((data) => {
            setRoute(data);
            setRouteLoading(false);
            setOpenStageId((value) => value || data?.activeStageId || "");
            setSelectedGroupId((value) => value || data?.next?.groupId || "");
          })
          .catch((error) => {
            setRouteError(error.message || String(error));
            setRouteLoading(false);
          });
      };

      const loadGroup = (groupId) => {
        if (!groupId) {
          setGroupData(null);
          return;
        }
        setGroupLoading(true);
        setGroupError("");
        apiGet(`/algo/group?id=${encodeURIComponent(groupId)}`)
          .then((data) => {
            setGroupData(data);
            setGroupLoading(false);
          })
          .catch((error) => {
            setGroupError(error.message || String(error));
            setGroupLoading(false);
          });
      };

      const loadCoachPlan = (force) => {
        setCoachPlanLoading(true);
        setCoachPlanError("");
        apiPost("/coach/plan", { force: Boolean(force) })
          .then((payload) => setCoachPlan(payload))
          .catch((error) => setCoachPlanError(error.message || String(error)))
          .finally(() => setCoachPlanLoading(false));
      };

      useEffect(() => {
        loadOverview();
        loadRoute();
        setPlanError("");
        apiGet("/algo/plan")
          .then(setPlan)
          .catch((error) => setPlanError(error.message || String(error)));
        if (viewMode === "route") loadCoachPlan(false);
      }, [refreshTick, viewMode]);

      useEffect(() => {
        if (!selected) return;
        const params = new URLSearchParams({
          platform: selected.platform,
          pid: selected.pid,
        });
        apiGet(`/algo/problem?${params}`)
          .then((data) => setSelected(data))
          .catch(() => {});
      }, [refreshTick]);

      useEffect(() => {
        loadGroup(selectedGroupId);
      }, [selectedGroupId, refreshTick]);

      useEffect(() => {
        const controller = new AbortController();
        setPageLoading(true);
        setPageError("");
        const params = new URLSearchParams({
          platform,
          status,
          query: debouncedQuery,
          offset: String(offset),
          limit: "30",
        });
        apiGet(`/algo/problems?${params}`, controller.signal)
          .then((data) => {
            setPage(data);
            setPageLoading(false);
          })
          .catch((error) => {
            if (error.name === "AbortError") return;
            setPageError(error.message || String(error));
            setPageLoading(false);
          });
        return () => controller.abort();
      }, [platform, status, debouncedQuery, offset, refreshTick]);

      const openProblem = (item) => {
        setEditorOpen(true);
        setPlanDrawerOpen(false);
        setDetailError("");
        setDetailLoading(true);
        setActionError("");
        setActionResult(null);
        setSelected({ ...item, statement: null });
        const params = new URLSearchParams({ platform: item.platform, pid: item.pid });
        apiGet(`/algo/problem?${params}`)
          .then((data) => {
            setSelected(data);
            setDetailLoading(false);
          })
          .catch((error) => {
            setDetailError(error.message || String(error));
            setDetailLoading(false);
          });
      };

      const runAction = async (kind) => {
        if (!selected || actionBusy) return;
        setActionBusy(kind);
        setActionError("");
        setActionResult(null);
        try {
          const payload = await apiPost(`/algo/${kind}`, {
            platform: selected.platform,
            pid: selected.pid,
          });
          setActionResult({ kind, ...payload });
          if (kind === "test" || kind === "submit") loadOverview();
        } catch (error) {
          setActionError(error.message || String(error));
        } finally {
          setActionBusy("");
        }
      };

      const toggleDone = async () => {
        if (!selected || actionBusy) return;
        setActionBusy("toggle");
        setActionError("");
        try {
          const payload = await apiPost("/algo/toggle", {
            platform: selected.platform,
            pid: selected.pid,
          });
          const done = Boolean(payload.done);
          setSelected((current) => (current ? { ...current, done } : current));
          loadOverview();
          loadRoute();
          if (selectedGroupId) loadGroup(selectedGroupId);
        } catch (error) {
          setActionError(error.message || String(error));
        } finally {
          setActionBusy("");
        }
      };

      const statsMap = new Map((overview?.stats || []).map((s) => [s.platform, s]));
      const luogu = statsMap.get("luogu");
      const total = page?.total ?? 0;
      const pageStart = total === 0 ? 0 : offset + 1;
      const pageEnd = Math.min(total, offset + (page?.items?.length || 0));

      const renderProblemItem = (item) =>
        h(
          "button",
          {
            key: `${item.platform}:${item.pid}`,
            type: "button",
            className: `dph-problemButton${
              selected &&
              selected.platform === item.platform &&
              selected.pid === item.pid
                ? " is-selected"
                : ""
            }`,
            onClick: () => openProblem(item),
          },
          h("span", {
            className: `dph-dot${item.done ? " is-done" : ""}`,
          }),
          h(
            "span",
            { className: "dph-problemMain" },
            h(
              "span",
              { className: "dph-problemTitle" },
              `${item.platform === "luogu" ? "" : `${platformLabel(item.platform)} · `}${item.pid} ${item.title}`,
            ),
            h(
              "span",
              { className: "dph-problemMeta" },
              h("span", null, item.difficultyLabel || ""),
              item.hasStatement === false ? h("span", null, "无本地题面") : null,
              (item.tags || []).slice(0, 3).map((tag) =>
                h("span", { key: tag, className: "dph-badge" }, tag),
              ),
            ),
          ),
        );

      return h(
        "div",
        {
          className: `dph-grid${editorOpen && selected ? " has-editor" : ""}${
            editorOpen && selected && planDrawerOpen ? " drawer-open" : ""
          }`,
        },
        h(
          "div",
          { className: "dph-pane dph-listPane" },
          overviewError ? h("div", { className: "dph-error" }, overviewError) : null,
          h(
            "div",
            { className: "dph-summary" },
            h("h2", null, overview?.topic?.title || "洛谷算法"),
            h(
              "p",
              null,
              overview
                ? `${overview.day} · 洛谷已做 ${formatNumber(luogu?.done || 0)} / ${formatNumber(luogu?.total || 0)}`
                : "读取数据中…",
            ),
            h(
              "div",
              { className: "dph-stats" },
              ...(overview?.stats || []).map((s) =>
                h(
                  "span",
                  { key: s.platform, className: "dph-stat" },
                  `${platformLabel(s.platform)} `,
                  h("b", null, formatNumber(s.total)),
                  ` · 已做 `,
                  h("b", null, formatNumber(s.done)),
                ),
              ),
            ),
          ),
          h(
            "div",
            { className: "dph-seg", role: "group", "aria-label": "学习视图" },
            h(
              "button",
              {
                type: "button",
                className: `dph-segBtn${viewMode === "route" ? " is-on" : ""}`,
                onClick: () => setViewMode("route"),
              },
              "训练计划",
            ),
            h(
              "button",
              {
                type: "button",
                className: `dph-segBtn${viewMode === "all" ? " is-on" : ""}`,
                onClick: () => setViewMode("all"),
              },
              "全部题目",
            ),
          ),
          viewMode === "route"
            ? h(
                React.Fragment,
                null,
                h(AlgoPlanView, {
                  plan,
                  planError,
                  overview,
                  coachPlan,
                  coachPlanLoading,
                  coachPlanError,
                  onCoach: loadCoachPlan,
                  onOpenProblem: (problem) => openProblem(problem),
                }),
                h(
                  "div",
                  { className: "dph-sectionTitle", style: { marginTop: 16 } },
                  h("span", null, "核心题单路线（8 阶段，补充）"),
                  h("span", null, route ? `${route.done}/${route.total} 核心题` : ""),
                ),
                routeError ? h("div", { className: "dph-error" }, routeError) : null,
                !route && routeLoading
                  ? h("div", { className: "dph-empty" }, "读取算法路线中…")
                  : route
                    ? h(
                        React.Fragment,
                        null,
                        h(
                          "div",
                          { className: "dph-summary" },
                          h("h2", null, "核心题单进度"),
                          h("p", null, route.source || "按既定路线循序渐进"),
                          h(
                            "div",
                            { className: "dph-stats" },
                            h(
                              "span",
                              { className: "dph-stat" },
                              "路线进度 ",
                              h("b", null, `${route.done}/${route.total}`),
                            ),
                            h(
                              "span",
                              { className: "dph-stat" },
                              "完成度 ",
                              h("b", null, `${route.percent}%`),
                            ),
                            h(
                              "span",
                              { className: "dph-stat" },
                              "当前阶段 ",
                              h("b", null, route.next?.stageTitle || "已完成"),
                            ),
                          ),
                          h(
                            "div",
                            { className: "dph-bar" },
                            h("div", {
                              className: "dph-barFill",
                              style: { width: `${route.percent}%` },
                            }),
                          ),
                        ),
                        route.next
                          ? h(
                              "div",
                              { className: "dph-routeNext" },
                              h(
                                "div",
                                { className: "dph-routeNextMain" },
                                h(
                                  "span",
                                  { className: "dph-routeNextSub" },
                                  `${route.focus?.groupId === route.next.groupId ? "从当前专题继续" : "接着做"} · ${route.next.groupTitle}`,
                                ),
                                h(
                                  "span",
                                  { className: "dph-routeNextTitle" },
                                  `${route.next.pid} ${route.next.title}`,
                                ),
                              ),
                              h(
                                "button",
                                {
                                  type: "button",
                                  className: "dph-btn primary",
                                  onClick: () => {
                                    setOpenStageId(route.next.stageId);
                                    setSelectedGroupId(route.next.groupId);
                                    openProblem({
                                      platform: route.next.platform,
                                      pid: route.next.pid,
                                      title: route.next.title,
                                      difficulty: route.next.difficulty,
                                      difficultyLabel: route.next.difficultyLabel,
                                    });
                                  },
                                },
                                "继续下一题",
                              ),
                            )
                          : h(
                              "div",
                              { className: "dph-empty" },
                              route.total > 0
                                ? "这条路线已经全部完成，恭喜！"
                                : "路线题单暂未同步",
                            ),
                        h(
                          "div",
                          { className: "dph-sectionTitle" },
                          h("span", null, "路线阶段"),
                          h("span", null, `${route.stages?.length || 0} 个阶段`),
                        ),
                        h(
                          "div",
                          { className: "dph-today" },
                          ...(route.stages || []).map((stage) => {
                            const isOpen = openStageId === stage.id;
                            return h(
                              "div",
                              {
                                key: stage.id,
                                className: `dph-routeStage${
                                  stage.id === route.activeStageId ? " is-current" : ""
                                }`,
                              },
                              h(
                                "button",
                                {
                                  type: "button",
                                  className: "dph-routeStageHead",
                                  onClick: () =>
                                    setOpenStageId((value) =>
                                      value === stage.id ? "" : stage.id,
                                    ),
                                },
                                h(
                                  "span",
                                  null,
                                  `${isOpen ? "▾" : "▸"} ${stage.title}${stage.optional ? " · 可选" : ""}`,
                                ),
                                h(
                                  "span",
                                  { className: "dph-topicValue" },
                                  `${stage.done}/${stage.total} · ${stage.percent}%`,
                                ),
                              ),
                              h(
                                "div",
                                { className: "dph-routeStageSub" },
                                stage.subtitle || "",
                              ),
                              h(
                                "div",
                                { className: "dph-bar" },
                                h("div", {
                                  className: "dph-barFill",
                                  style: { width: `${stage.percent}%` },
                                }),
                              ),
                              isOpen
                                ? h(
                                    React.Fragment,
                                    null,
                                    h(
                                      "div",
                                      { className: "dph-routeGroups" },
                                      ...(stage.groups || []).map((group) =>
                                        h(
                                          "button",
                                          {
                                            key: group.id,
                                            type: "button",
                                            className: `dph-routeGroup${
                                              selectedGroupId === group.id ? " is-active" : ""
                                            }`,
                                            onClick: () => setSelectedGroupId(group.id),
                                          },
                                          group.title,
                                          h("b", null, `${group.done}/${group.total}`),
                                        ),
                                      ),
                                    ),
                                    stage.guides?.length
                                      ? h(
                                          "div",
                                          { className: "dph-routeGuides" },
                                          ...stage.guides.map((guide, index) =>
                                            h(
                                              "a",
                                              {
                                                key: index,
                                                className: "dph-routeGuide",
                                                href: guide.url,
                                                target: "_blank",
                                                rel: "noreferrer",
                                              },
                                              `方法卡：${guide.title}`,
                                            ),
                                          ),
                                        )
                                      : null,
                                  )
                                : null,
                            );
                          }),
                        ),
                        h(
                          "div",
                          { className: "dph-sectionTitle" },
                          h("span", null, groupData?.group?.title || "题单题目"),
                          h(
                            "span",
                            null,
                            groupData ? `${groupData.done}/${groupData.total}` : "",
                          ),
                        ),
                        groupError ? h("div", { className: "dph-error" }, groupError) : null,
                        groupLoading
                          ? h("div", { className: "dph-empty" }, "读取题单中…")
                          : groupData?.items?.length
                            ? h(
                                "div",
                                { className: "dph-today" },
                                ...groupData.items.map((item) => renderProblemItem(item)),
                              )
                            : h("div", { className: "dph-empty" }, "选择上方题单查看题目"),
                      )
                    : null,
              )
            : h(
                React.Fragment,
                null,
                h(
                  "div",
                  { className: "dph-sectionTitle" },
                  h("span", null, "全部题目"),
                  h("span", null, page ? `${formatNumber(total)} 题` : ""),
                ),
          h(
            "div",
            { className: "dph-toolbar" },
            h("input", {
              className: "dph-input",
              value: query,
              placeholder: "搜索题号 / 标题 / 标签",
              "aria-label": "搜索算法题",
              onChange: (event) => {
                setQuery(event.target.value);
                setOffset(0);
              },
            }),
            h(
              "select",
              {
                className: "dph-select",
                value: status,
                "aria-label": "完成状态",
                onChange: (event) => {
                  setStatus(event.target.value);
                  setOffset(0);
                },
              },
              h("option", { value: "all" }, "全部状态"),
              h("option", { value: "todo" }, "待做"),
              h("option", { value: "done" }, "已做"),
            ),
          ),
          pageError ? h("div", { className: "dph-error" }, pageError) : null,
          pageLoading
            ? h("div", { className: "dph-empty" }, "读取题目中…")
            : page?.items?.length
              ? h(
                  "div",
                  { className: "dph-today" },
                  ...page.items.map((item) => renderProblemItem(item)),
                )
              : h("div", { className: "dph-empty" }, "没有匹配的题目"),
          h(
            "div",
            { className: "dph-pager" },
            h(
              "span",
              null,
              total > 0 ? `${formatNumber(pageStart)}–${formatNumber(pageEnd)} / ${formatNumber(total)}` : "",
            ),
            h(
              "span",
              { style: { display: "flex", gap: "6px" } },
              h(
                "button",
                {
                  type: "button",
                  className: "dph-btn",
                  disabled: offset <= 0,
                  onClick: () => setOffset(Math.max(0, offset - 30)),
                },
                "上一页",
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "dph-btn",
                  disabled: offset + 30 >= total,
                  onClick: () => setOffset(offset + 30),
                },
                "下一页",
              ),
            ),
          ),
          ),
        ),
        editorOpen && selected
          ? h(
              "div",
              { className: "dph-rail" },
              h(
                "button",
                {
                  type: "button",
                  className: "dph-railBtn",
                  title: "展开计划与题目",
                  onClick: () => setPlanDrawerOpen(true),
                },
                "计划",
              ),
            )
          : null,
        planDrawerOpen && editorOpen && selected
          ? h("div", {
              className: "dph-drawerBackdrop",
              onClick: () => setPlanDrawerOpen(false),
            })
          : null,
        h(
          "div",
          { className: "dph-pane dph-detailPane" },
          detailError ? h("div", { className: "dph-error" }, detailError) : null,
          selected
            ? h(
                "div",
                { className: "dph-detailSplit" },
                h(
                  "div",
                  { className: "dph-detailMain" },
                h(
                  "div",
                  { className: "dph-detailHead" },
                  h(
                    "div",
                    null,
                    h("h2", null, `${selected.pid} ${selected.title || ""}`),
                    h(
                      "div",
                      { className: "dph-detailMeta" },
                      h("span", null, selected.difficultyLabel || ""),
                      selected.done
                        ? h("span", { className: "dph-badge is-done" }, "已做")
                        : h("span", { className: "dph-badge" }, "待做"),
                      ...(selected.tags || []).slice(0, 8).map((tag) =>
                        h("span", { key: tag, className: "dph-badge" }, tag),
                      ),
                    ),
                    h(
                      "div",
                      { className: "dph-detailActions" },
                      h(
                        "button",
                        {
                          type: "button",
                          className: "dph-btn primary",
                          onClick: () => setEditorOpen(true),
                        },
                        editorOpen ? "编辑中…" : "写代码",
                      ),
                      h(
                        "button",
                        {
                          type: "button",
                          className: "dph-btn",
                          disabled: Boolean(actionBusy),
                          onClick: () => runAction("source"),
                        },
                        actionBusy === "source" ? "初始化中…" : "初始化代码",
                      ),
                      h(
                        "button",
                        {
                          type: "button",
                          className: "dph-btn",
                          disabled: Boolean(actionBusy),
                          onClick: () => runAction("test"),
                        },
                        actionBusy === "test" ? "测试中…" : "运行测试",
                      ),
                      h(
                        "button",
                        {
                          type: "button",
                          className: "dph-btn",
                          disabled: Boolean(actionBusy),
                          onClick: () => runAction("submit"),
                        },
                        actionBusy === "submit" ? "提交准备中…" : "准备提交",
                      ),
                      h(
                        "button",
                        {
                          type: "button",
                          className: `dph-btn${selected.done ? " ghost" : ""}`,
                          disabled: Boolean(actionBusy),
                          onClick: () => {
                            void toggleDone();
                          },
                        },
                        actionBusy === "toggle"
                          ? "保存中…"
                          : selected.done
                            ? "标回待做"
                            : "标记完成",
                      ),
                      h(CopyButton, { text: `lab work ${selected.pid}`, label: "复制 lab work" }),
                      h(CopyButton, { text: `lab show ${selected.pid}`, label: "复制 lab show" }),
                      selected.url
                        ? h(
                            "a",
                            {
                              className: "dph-btn",
                              href: selected.url,
                              target: "_blank",
                              rel: "noreferrer",
                            },
                            "原题页面",
                          )
                        : null,
                    ),
                  ),
                ),
                actionError
                  ? h(
                      "div",
                      { className: "dph-actionResult is-error" },
                      h("div", { className: "dph-actionTitle" }, "操作失败"),
                      h("pre", { className: "dph-actionCode" }, actionError),
                    )
                  : null,
                actionResult
                  ? h(
                      "div",
                      { className: "dph-actionResult" },
                      actionResult.kind === "source"
                        ? h(
                            React.Fragment,
                            null,
                            h("div", { className: "dph-actionTitle" }, "代码文件已就绪"),
                            h(
                              "p",
                              { className: "dph-actionText" },
                              `文件：${actionResult.workRelativePath || actionResult.path}`,
                            ),
                            h(
                              "p",
                              { className: "dph-actionText" },
                              "点上方「写代码」直接在页面内编辑这个文件：内置编辑器带语法高亮、基础代码补全和 AI 代码评审，保存后可直接运行测试、准备提交。",
                            ),
                            h(CopyButton, {
                              text: actionResult.path || actionResult.workRelativePath || "",
                              label: "复制文件路径",
                            }),
                          )
                        : actionResult.kind === "test"
                          ? h(
                              React.Fragment,
                              null,
                              h(
                                "div",
                                { className: "dph-actionTitle" },
                                actionResult.passed ? "本地测试通过" : "本地测试失败",
                              ),
                              actionResult.output
                                ? h("pre", { className: "dph-actionCode" }, actionResult.output)
                                : h("p", { className: "dph-actionText" }, actionResult.passed ? "全部公开样例通过。" : "编译或运行失败。"),
                            )
                          : h(
                              React.Fragment,
                              null,
                              h("div", { className: "dph-actionTitle" }, "本地测试通过，可以提交到洛谷"),
                              h(
                                "p",
                                { className: "dph-actionText" },
                                `评测语言：${actionResult.language || "C++"}。复制源码后打开洛谷提交页面粘贴提交。`,
                              ),
                              h(
                                "div",
                                { className: "dph-detailActions" },
                                actionResult.url
                                  ? h(
                                      "a",
                                      {
                                        className: "dph-btn primary",
                                        href: actionResult.url,
                                        target: "_blank",
                                        rel: "noreferrer",
                                      },
                                      "打开洛谷提交页面",
                                    )
                                  : null,
                                h(CopyButton, {
                                  text: actionResult.code || "",
                                  label: "复制已验证源码",
                                }),
                              ),
                              actionResult.checks
                                ? h("pre", { className: "dph-actionCode" }, actionResult.checks)
                                : null,
                              actionResult.code
                                ? h(
                                    "details",
                                    { className: "dph-detailsBox" },
                                    h("summary", null, "查看已验证源码"),
                                    h("pre", { className: "dph-actionCode" }, actionResult.code),
                                  )
                                : null,
                            ),
                    )
                  : null,
                detailLoading
                  ? h("div", { className: "dph-detailHint" }, "读取题面中…")
                  : selected.statement
                    ? h(RichText, { text: selected.statement })
                    : h("div", { className: "dph-detailHint" }, "本地没有缓存这道题的题面"),
                ),
                h("div", { className: "dph-detailStudy" },
                h(StudyCoachPanel, {
                  key: `algo:${selected.platform}:${selected.pid}`,
                  subject: "algo",
                  itemId: `${selected.platform}:${selected.pid}`,
                  studyKey: `algo:${selected.platform}:${selected.pid}`,
                  title: `${selected.pid} ${selected.title || ""}`.trim(),
                  context: [
                    selected.title ? `题目：${selected.pid} ${selected.title}` : "",
                    selected.difficultyLabel ? `难度：${selected.difficultyLabel}` : "",
                    (selected.tags || []).length ? `标签：${(selected.tags || []).join("、")}` : "",
                    selected.statement || "",
                  ]
                    .filter(Boolean)
                    .join("\n"),
                  refreshTick,
                  onChanged: () => {
                    loadOverview();
                    loadRoute();
                    if (selectedGroupId) loadGroup(selectedGroupId);
                    apiGet("/algo/plan")
                      .then(setPlan)
                      .catch(() => {});
                    if (viewMode === "route") loadCoachPlan(false);
                  },
                }),
                ),
              )
            : h(
                "div",
                { className: "dph-detailHint" },
                "点左侧题目查看题面；点「写代码」在编辑器里写题（语法高亮、基础代码补全、AI 代码评审），保存后直接运行测试、准备提交。",
              ),
        ),
        editorOpen && selected
          ? h(ProblemEditor, {
              problem: selected,
              kind: "algo",
              onClose: () => {
                setEditorOpen(false);
                setPlanDrawerOpen(false);
              },
              onProgress: () => loadOverview(),
            })
          : null,
      );
    }

    function CudaView({ refreshTick }) {
      const [overview, setOverview] = useState(null);
      const [overviewError, setOverviewError] = useState("");
      const [overviewLoading, setOverviewLoading] = useState(false);
      const [bank, setBank] = useState("all");
      const [status, setStatus] = useState("all");
      const [query, setQuery] = useState("");
      const debouncedQuery = useDebounced(query);
      const [offset, setOffset] = useState(0);
      const [page, setPage] = useState(null);
      const [pageError, setPageError] = useState("");
      const [pageLoading, setPageLoading] = useState(false);
      const [selected, setSelected] = useState(null);
      const [detailError, setDetailError] = useState("");
      const [detailLoading, setDetailLoading] = useState(false);
      const [editorOpen, setEditorOpen] = useState(false);
      const [planDrawerOpen, setPlanDrawerOpen] = useState(false);
      const [plan, setPlan] = useState(null);
      const [planError, setPlanError] = useState("");
      const [coachPlan, setCoachPlan] = useState(null);
      const [coachPlanLoading, setCoachPlanLoading] = useState(false);
      const [coachPlanError, setCoachPlanError] = useState("");

      useEffect(() => {
        if (!planDrawerOpen) return undefined;
        const handleKey = (event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            setPlanDrawerOpen(false);
          }
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
      }, [planDrawerOpen]);

      const loadOverview = () => {
        setOverviewError("");
        setOverviewLoading(true);
        apiGet("/cuda/overview")
          .then((data) => {
            setOverview(data);
            setOverviewLoading(false);
          })
          .catch((error) => {
            setOverviewError(error.message || String(error));
            setOverviewLoading(false);
          });
      };

      const loadPlan = () => {
        setPlanError("");
        apiGet("/cuda/plan")
          .then(setPlan)
          .catch((error) => setPlanError(error.message || String(error)));
      };

      const loadCoachPlan = (force) => {
        setCoachPlanLoading(true);
        setCoachPlanError("");
        apiPost("/coach/plan", { subject: "cuda", force: Boolean(force) })
          .then(setCoachPlan)
          .catch((error) => setCoachPlanError(error.message || String(error)))
          .finally(() => setCoachPlanLoading(false));
      };

      useEffect(() => {
        loadOverview();
        loadPlan();
        loadCoachPlan(false);
      }, [refreshTick]);

      useEffect(() => {
        if (!selected) return;
        const params = new URLSearchParams({ bank: selected.bank, id: selected.id });
        apiGet(`/cuda/problem?${params}`)
          .then((data) => setSelected(data))
          .catch(() => {});
      }, [refreshTick]);

      useEffect(() => {
        const controller = new AbortController();
        setPageLoading(true);
        setPageError("");
        const params = new URLSearchParams({
          bank,
          status,
          query: debouncedQuery,
          offset: String(offset),
          limit: "30",
        });
        apiGet(`/cuda/problems?${params}`, controller.signal)
          .then((data) => {
            setPage(data);
            setPageLoading(false);
          })
          .catch((error) => {
            if (error.name === "AbortError") return;
            setPageError(error.message || String(error));
            setPageLoading(false);
          });
        return () => controller.abort();
      }, [bank, status, debouncedQuery, offset, refreshTick]);

      const openProblem = (item) => {
        setEditorOpen(true);
        setPlanDrawerOpen(false);
        setDetailError("");
        setDetailLoading(true);
        setSelected({ ...item, text: null });
        const params = new URLSearchParams({ bank: item.bank, id: item.id });
        apiGet(`/cuda/problem?${params}`)
          .then((data) => {
            setSelected(data);
            setDetailLoading(false);
          })
          .catch((error) => {
            setDetailError(error.message || String(error));
            setDetailLoading(false);
          });
      };

      const total = page?.total ?? 0;
      const pageStart = total === 0 ? 0 : offset + 1;
      const pageEnd = Math.min(total, offset + (page?.items?.length || 0));

      return h(
        "div",
        {
          className: `dph-grid${editorOpen && selected ? " has-editor" : ""}${
            editorOpen && selected && planDrawerOpen ? " drawer-open" : ""
          }`,
        },
        h(
          "div",
          { className: "dph-pane dph-listPane" },
          overviewError ? h("div", { className: "dph-error" }, overviewError) : null,
          h(
            "div",
            { className: "dph-summary" },
            h("h2", null, "CUDA Operator Lab"),
            h(
              "p",
              null,
              overview
                ? `${formatNumber(overview.total)} 道练习 · ${overview.banks.length} 个题库 · 已完成 ${formatNumber(overview.done)}`
                : overviewLoading
                  ? "连接 pro5000 读取题库中…"
                  : "尚未读取远程题库",
            ),
            overview?.stages?.length
              ? h(
                  "div",
                  { className: "dph-stageList", style: { marginTop: "10px" } },
                  ...overview.stages.map((stage) =>
                    h(
                      "span",
                      { key: stage.num, className: "dph-stageChip" },
                      h("b", null, String(stage.num).padStart(2, "0")),
                      stage.title,
                    ),
                  ),
                )
              : null,
            h(
              "div",
              { className: "dph-detailActions" },
              h(
                "button",
                {
                  type: "button",
                  className: "dph-btn",
                  onClick: loadOverview,
                  disabled: overviewLoading,
                },
                overviewLoading ? "刷新中…" : "刷新远程数据",
              ),
              h(CopyButton, {
                text: "cd /root/cuda-operator-lab && ./practice.sh roadmap",
                label: "复制路线命令",
              }),
            ),
          ),
          h(SubjectPlanView, {
            plan,
            planError,
            coachPlan,
            coachPlanLoading,
            coachPlanError,
            onCoach: loadCoachPlan,
            onOpenItem: (item) =>
              openProblem({ bank: item.bank, id: item.id, title: item.title }),
          }),
          h(
            "div",
            { className: "dph-sectionTitle" },
            h("span", null, "题目列表"),
            h("span", null, page ? `${formatNumber(total)} 题` : ""),
          ),
          h(
            "div",
            { className: "dph-toolbar" },
            h("input", {
              className: "dph-input",
              value: query,
              placeholder: "搜索题库 / 题号 / 标题",
              "aria-label": "搜索 CUDA 题",
              onChange: (event) => {
                setQuery(event.target.value);
                setOffset(0);
              },
            }),
            h(
              "select",
              {
                className: "dph-select",
                value: bank,
                "aria-label": "CUDA 题库",
                onChange: (event) => {
                  setBank(event.target.value);
                  setOffset(0);
                },
              },
              h("option", { value: "all" }, "全部题库"),
              ...(overview?.banks || []).map((item) =>
                h(
                  "option",
                  { key: item.bank, value: item.bank },
                  `${item.bank} (${item.total})`,
                ),
              ),
            ),
            h(
              "select",
              {
                className: "dph-select",
                value: status,
                "aria-label": "完成状态",
                onChange: (event) => {
                  setStatus(event.target.value);
                  setOffset(0);
                },
              },
              h("option", { value: "all" }, "全部状态"),
              h("option", { value: "todo" }, "待做"),
              h("option", { value: "done" }, "已完成"),
            ),
          ),
          pageError ? h("div", { className: "dph-error" }, pageError) : null,
          pageLoading
            ? h("div", { className: "dph-empty" }, "读取远程题目中…")
            : page?.items?.length
              ? h(
                  "div",
                  { className: "dph-today" },
                  ...page.items.map((item) =>
                    h(
                      "button",
                      {
                        key: `${item.bank}:${item.id}`,
                        type: "button",
                        className: `dph-problemButton${
                          selected && selected.bank === item.bank && selected.id === item.id
                            ? " is-selected"
                            : ""
                        }`,
                        onClick: () => openProblem(item),
                      },
                      h("span", {
                        className: `dph-dot${item.done ? " is-done" : ""}`,
                      }),
                      h(
                        "span",
                        { className: "dph-problemMain" },
                        h(
                          "span",
                          { className: "dph-problemTitle" },
                          `${item.bank} #${item.id} ${item.title}`,
                        ),
                        h(
                          "span",
                          { className: "dph-problemMeta" },
                          h("span", null, item.done ? "已完成" : "待做"),
                        ),
                      ),
                    ),
                  ),
                )
              : h("div", { className: "dph-empty" }, "没有匹配的题目"),
          h(
            "div",
            { className: "dph-pager" },
            h(
              "span",
              null,
              total > 0 ? `${formatNumber(pageStart)}–${formatNumber(pageEnd)} / ${formatNumber(total)}` : "",
            ),
            h(
              "span",
              { style: { display: "flex", gap: "6px" } },
              h(
                "button",
                {
                  type: "button",
                  className: "dph-btn",
                  disabled: offset <= 0,
                  onClick: () => setOffset(Math.max(0, offset - 30)),
                },
                "上一页",
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "dph-btn",
                  disabled: offset + 30 >= total,
                  onClick: () => setOffset(offset + 30),
                },
                "下一页",
              ),
            ),
          ),
        ),
        editorOpen && selected
          ? h(
              "div",
              { className: "dph-rail" },
              h(
                "button",
                {
                  type: "button",
                  className: "dph-railBtn",
                  title: "展开计划与题目",
                  onClick: () => setPlanDrawerOpen(true),
                },
                "计划",
              ),
            )
          : null,
        planDrawerOpen && editorOpen && selected
          ? h("div", {
              className: "dph-drawerBackdrop",
              onClick: () => setPlanDrawerOpen(false),
            })
          : null,
        h(
          "div",
          { className: "dph-pane dph-detailPane" },
          detailError ? h("div", { className: "dph-error" }, detailError) : null,
          selected
            ? h(
                "div",
                { className: "dph-detailSplit" },
                h(
                  "div",
                  { className: "dph-detailMain" },
                h(
                  "div",
                  { className: "dph-detailHead" },
                  h(
                    "div",
                    null,
                    h("h2", null, `${selected.bank} #${selected.id}`),
                    h(
                      "div",
                      { className: "dph-detailMeta" },
                      h("span", null, selected.done ? "已完成" : "待做"),
                      h("span", null, "远程 pro5000 · /root/cuda-operator-lab"),
                    ),
                    h(
                      "div",
                      { className: "dph-detailActions" },
                      h(
                        "button",
                        {
                          type: "button",
                          className: "dph-btn primary",
                          onClick: () => setEditorOpen(true),
                        },
                        editorOpen ? "编辑中…" : "写代码",
                      ),
                      h(CopyButton, {
                        text: `cd /root/cuda-operator-lab && ./practice.sh show ${selected.bank} ${selected.id}`,
                        label: "复制查看命令",
                      }),
                      h(CopyButton, {
                        text: `cd /root/cuda-operator-lab && ./practice.sh edit ${selected.bank} ${selected.id}`,
                        label: "复制编辑命令",
                      }),
                    ),
                  ),
                ),
                detailLoading
                  ? h("div", { className: "dph-detailHint" }, "从 pro5000 读取题面中…")
                  : selected.text
                    ? h(RichText, { text: selected.text })
                    : h("div", { className: "dph-detailHint" }, "没有返回题面"),
                ),
                h("div", { className: "dph-detailStudy" },
                h(StudyCoachPanel, {
                  key: `cuda:${selected.bank}:${selected.id}`,
                  subject: "cuda",
                  itemId: `${selected.bank}:${selected.id}`,
                  studyKey: `cuda:${selected.bank}:${selected.id}`,
                  title: `${selected.bank} #${selected.id} ${selected.title || ""}`.trim(),
                  context: [
                    `CUDA 算子题：${selected.bank} #${selected.id} ${selected.title || ""}`.trim(),
                    selected.text || "",
                  ]
                    .filter(Boolean)
                    .join("\n"),
                  refreshTick,
                  onChanged: () => {
                    loadOverview();
                    loadPlan();
                    loadCoachPlan(false);
                  },
                }),
                ),
              )
            : h(
                "div",
                { className: "dph-detailHint" },
                "点左侧题目查看远程题面；点「写代码」在内置编辑器里写 CUDA、远程编译测试，并可用「AI 评代码」评估代码质量。",
              ),
        ),
        editorOpen && selected
          ? h(ProblemEditor, {
              problem: selected,
              kind: "cuda",
              onClose: () => {
                setEditorOpen(false);
                setPlanDrawerOpen(false);
              },
              onProgress: () => {
                loadOverview();
              },
            })
          : null,
      );
    }

    async function fetchLearningOverview() {
      const response = await fetch("/dsh-learning-coach/api/overview", {
        credentials: "same-origin",
        headers: { accept: "application/json" },
      });
      let data = null;
      try {
        data = await response.json();
      } catch {
        /* non-json error body */
      }
      if (!response.ok || !data || data.ok === false) {
        throw new Error(data?.error || `请求失败（HTTP ${response.status}）`);
      }
      return data;
    }

    function SystemDesignView({ onOpenLearning, refreshTick }) {
      const [system, setSystem] = useState(null);
      const [error, setError] = useState("");
      const [selectedTrackId, setSelectedTrackId] = useState("sd-foundations");
      const [selectedLessonId, setSelectedLessonId] = useState("");
      const [selectedQuestion, setSelectedQuestion] = useState(null);
      const [studyPlan, setStudyPlan] = useState(null);
      const [planError, setPlanError] = useState("");
      const [coachPlan, setCoachPlan] = useState(null);
      const [coachPlanLoading, setCoachPlanLoading] = useState(false);
      const [coachPlanError, setCoachPlanError] = useState("");
      const [tick, setTick] = useState(0);
      const [pendingPoint, setPendingPoint] = useState(null);

      const loadPlan = () => {
        setPlanError("");
        apiGet("/system-design/plan")
          .then(setStudyPlan)
          .catch((err) => setPlanError(err.message || String(err)));
      };

      const loadCoachPlan = (force) => {
        setCoachPlanLoading(true);
        setCoachPlanError("");
        apiPost("/coach/plan", { subject: "system", force: Boolean(force) })
          .then(setCoachPlan)
          .catch((err) => setCoachPlanError(err.message || String(err)))
          .finally(() => setCoachPlanLoading(false));
      };

      useEffect(() => {
        loadPlan();
        loadCoachPlan(false);
      }, [refreshTick, tick]);

      useEffect(() => {
        let cancelled = false;
        setError("");
        apiGet("/system-design")
          .then((systemData) => {
            if (cancelled) return;
            setSystem(systemData);
            const firstTrack = (systemData.tracks || [])[0];
            const firstLesson = firstTrack?.lessons?.[0];
            setSelectedTrackId((value) =>
              (systemData.tracks || []).some((track) => track.id === value)
                ? value
                : firstTrack?.id || "",
            );
            setSelectedLessonId((value) => {
              const allLessons = (systemData.tracks || []).flatMap(
                (track) => track.lessons || [],
              );
              return value && allLessons.some((lesson) => lesson.id === value)
                ? value
                : firstLesson?.id || "";
            });
          })
          .catch((err) => {
            if (!cancelled) setError(err.message || String(err));
          });
        return () => {
          cancelled = true;
        };
      }, [refreshTick, tick]);

      if (error && !system) {
        return h(
          "div",
          { className: "dph-grid" },
          h(
            "div",
            { className: "dph-pane dph-detailPane" },
            h("div", { className: "dph-error" }, error),
          ),
        );
      }
      if (!system) {
        return h(
          "div",
          { className: "dph-grid" },
          h(
            "div",
            { className: "dph-pane dph-detailPane" },
            h("div", { className: "dph-detailHint" }, "读取系统设计路线…"),
          ),
        );
      }

      const progress = system.progress || {};
      const tracks = system.tracks || [];
      const activeCount = tracks.filter((track) => track.active).length;
      const graphNodeById = new Map(
        (system.graph?.nodes || []).map((node) => [node.id, node]),
      );
      const selectedTrack =
        tracks.find((track) => track.id === selectedTrackId) ||
        tracks[0] ||
        null;
      const lessons = (selectedTrack?.lessons || []).map((lesson) => ({
        ...lesson,
        stageTitle: selectedTrack?.title || "",
      }));
      const selectedLesson =
        lessons.find((lesson) => lesson.id === selectedLessonId) || lessons[0] || null;
      const learnedIndices = new Set(
        (selectedLesson?.learnedPoints || []).map((value) => Number(value)),
      );
      const lessonQuestions = selectedLesson?.questions || [];
      const togglePoint = (pointIndex) => {
        if (!selectedLesson || pendingPoint !== null) return;
        setPendingPoint(pointIndex);
        setError("");
        apiPost("/system-design/toggle", {
          lessonId: selectedLesson.id,
          pointIndex,
        })
          .then(() => {
            setPendingPoint(null);
            setTick((value) => value + 1);
          })
          .catch((err) => {
            setError(err.message || String(err));
            setPendingPoint(null);
          });
      };

      return h(
        "div",
        { className: "dph-grid" },
        h(
          "div",
          { className: "dph-pane dph-listPane" },
          h(
            "div",
            { className: "dph-summary" },
            h("h2", null, system.title || "系统设计"),
            h("p", null, system.subtitle || system.goal || ""),
            h(
              "div",
              { className: "dph-stats" },
              h(
                "span",
                { className: "dph-stat" },
                "模块 ",
                h("b", null, `${activeCount}/${tracks.length}`),
              ),
              h(
                "span",
                { className: "dph-stat" },
                "学习点 ",
                h("b", null, `${progress.pointsLearned ?? 0}/${progress.pointsTotal ?? 0}`),
              ),
              h(
                "span",
                { className: "dph-stat" },
                "章节 ",
                h("b", null, `${progress.lessonsDone ?? 0}/${progress.lessonsTotal ?? 0}`),
              ),
            ),
            h(
              "div",
              { className: "dph-bar" },
              h("div", {
                className: "dph-barFill is-learn",
                style: { width: `${progress.percent ?? 0}%` },
              }),
            ),
            h(
              "div",
              { className: "dph-refLinks" },
              h(MaterialManager, { subject: "system", label: "本地资料库 · 在线阅读" }),
            ),
          ),
          h(SubjectPlanView, {
            plan: studyPlan,
            planError,
            coachPlan,
            coachPlanLoading,
            coachPlanError,
            onCoach: loadCoachPlan,
            onOpenItem: (item) => {
              const allLessons = tracks.flatMap((track) =>
                (track.lessons || []).map((lesson) => ({
                  ...lesson,
                  trackId: track.id,
                })),
              );
              const lesson = allLessons.find((entry) => entry.id === item.lessonId);
              if (!lesson) return;
              setSelectedTrackId(lesson.trackId);
              setSelectedLessonId(lesson.id);
              const question = item.questionId
                ? (lesson.questions || []).find((entry) => entry.id === item.questionId)
                : null;
              setSelectedQuestion(question || null);
            },
          }),
          h(
            "div",
            { className: "dph-sectionTitle" },
            h("span", null, "系统设计路线"),
            h("span", null, `${tracks.length} 个方向`),
          ),
          h(
            "div",
            { className: "dph-trackList" },
            ...tracks.map((track) =>
              h(
                "button",
                {
                  key: track.id,
                  type: "button",
                  className: `dph-trackBtn${
                    selectedTrack?.id === track.id ? " is-active" : ""
                  }${graphNodeById.get(track.id)?.unlocked === false ? " is-muted" : ""}`,
                  onClick: () => {
                    setSelectedTrackId(track.id);
                    setSelectedLessonId(track.lessons?.[0]?.id || "");
                    setSelectedQuestion(null);
                  },
                },
                h(
                  "span",
                  { className: "dph-trackTop" },
                  h(
                    "span",
                    null,
                    `${graphNodeById.get(track.id)?.unlocked === false ? "🔒 " : ""}${track.title}`,
                  ),
                  h(
                    "span",
                    { className: "dph-trackStatus is-active" },
                    `${track.percent}% · ${track.lessonsDone}/${track.lessonsTotal} 节`,
                  ),
                ),
                h("span", { className: "dph-trackSummary" }, track.summary),
                track.requiresNames?.length
                  ? h(
                      "span",
                      { className: "dph-detailHint" },
                      `先修：${track.requiresNames.join(" / ")}`,
                    )
                  : null,
                h(
                  "span",
                  { className: "dph-bar" },
                  h("span", {
                    className: "dph-barFill is-learn",
                    style: { width: `${track.percent}%` },
                  }),
                ),
              ),
            ),
          ),
          selectedTrack
            ? h(
                React.Fragment,
                null,
                h(
                  "div",
                  { className: "dph-sectionTitle" },
                  h("span", null, `${selectedTrack.shortTitle || selectedTrack.title} · 章节`),
                  h("span", null, `${lessons.length} 节 · ${selectedTrack.percent ?? 0}%`),
                ),
                h(
                  "div",
                  { className: "dph-lessons" },
                  ...lessons.map((lesson) => {
                    const learnedCount = (
                      lesson.learnedPoints ||
                      lesson.progress?.learnedPoints ||
                      []
                    ).length;
                    const totalPoints = (lesson.points || []).length;
                    const done = learnedCount >= totalPoints && totalPoints > 0;
                    return h(
                      "button",
                      {
                        key: lesson.id,
                        type: "button",
                        className: `dph-problemButton${
                          selectedLesson?.id === lesson.id ? " is-selected" : ""
                        }`,
                        onClick: () => {
                          setSelectedLessonId(lesson.id);
                          setSelectedQuestion(null);
                        },
                      },
                      h("span", { className: `dph-dot${done ? " is-done" : ""}` }),
                      h(
                        "span",
                        { className: "dph-problemMain" },
                        h("span", { className: "dph-problemTitle" }, lesson.title),
                        h(
                          "span",
                          { className: "dph-problemMeta" },
                          h("span", null, `学习点 ${learnedCount}/${totalPoints}`),
                          h("span", null, done ? "已完成" : learnedCount > 0 ? "进行中" : "待学"),
                          lesson.stageTitle ? h("span", null, lesson.stageTitle) : null,
                        ),
                      ),
                    );
                  }),
                ),
              )
            : null,
        ),
        h(
          "div",
          { className: "dph-pane dph-detailPane" },
          selectedTrack && !selectedTrack.active
            ? h(
                "div",
                { className: "dph-detailSplit" },
                h(
                  "div",
                  { className: "dph-detailMain" },
                h(
                  "div",
                  { className: "dph-detailHead" },
                  h(
                    "div",
                    null,
                    h("h2", null, selectedTrack.title),
                    h(
                      "div",
                      { className: "dph-detailMeta" },
                      h("span", null, "系统设计 · 路线规划"),
                      h("span", null, "待开"),
                      h("span", null, `${(selectedTrack.topics || []).length} 个学习点`),
                    ),
                  ),
                ),
                h(
                  "p",
                  { className: "dph-actionText", style: { marginBottom: 12 } },
                  selectedTrack.summary,
                ),
                h(
                  "div",
                  { className: "dph-sectionTitle" },
                  h("span", null, "计划学习点"),
                  h("span", null, `${(selectedTrack.topics || []).length} 项`),
                ),
                h(
                  "div",
                  { className: "dph-lessons" },
                  ...(selectedTrack.topics || []).map((topic, index) =>
                    h(
                      "div",
                      { key: index, className: "dph-lesson" },
                      h(
                        "div",
                        {
                          style: {
                            display: "flex",
                            justifyContent: "space-between",
                            gap: "10px",
                            alignItems: "flex-start",
                          },
                        },
                        h("h3", null, `${String(index + 1).padStart(2, "0")} · ${topic}`),
                        h("span", { className: "dph-badge" }, "待开"),
                      ),
                    ),
                  ),
                ),
                selectedTrack.references?.length
                  ? h(
                      "div",
                      { className: "dph-detailsBox" },
                      h("h4", null, "参考资料"),
                      h(
                        "div",
                        { className: "dph-detailHint" },
                        `本模块的 ${selectedTrack.references.length} 份资料已整理进「本地资料库」，点击上方按钮直接在线阅读。`,
                      ),
                    )
                  : null,
                h(
                  "div",
                  { className: "dph-detailHint" },
                  "这个方向已列入系统设计路线，讲义与验收题暂未生成；先按上面的学习点自学，或继续 AI Infra · 推理系统。",
                ),
                ),
                h("div", { className: "dph-detailStudy" },
                h(StudyCoachPanel, {
                  key: `system:track:${selectedTrack.id}`,
                  subject: "system",
                  itemId: `track:${selectedTrack.id}`,
                  studyKey: `system:track:${selectedTrack.id}`,
                  title: selectedTrack.title,
                  context: [
                    `系统设计方向：${selectedTrack.title}`,
                    selectedTrack.summary || "",
                    `计划学习点：${(selectedTrack.topics || []).join("；")}`,
                  ]
                    .filter(Boolean)
                    .join("\n"),
                  refreshTick,
                  onChanged: () => {
                    loadPlan();
                    loadCoachPlan(false);
                  },
                }),
                ),
              )
            : selectedLesson
              ? h(
                "div",
                { className: "dph-detailSplit" },
                h(
                  "div",
                  { className: "dph-detailMain" },
                h(
                  "div",
                  { className: "dph-detailHead" },
                  h(
                    "div",
                    null,
                    h("h2", null, selectedLesson.title),
                    h(
                      "div",
                      { className: "dph-detailMeta" },
                      selectedLesson.stageTitle
                        ? h("span", null, selectedLesson.stageTitle)
                        : null,
                      h(
                        "span",
                        null,
                        selectedLesson.status === "done" ? "已完成" : "学习进行中",
                      ),
                      h(
                        "span",
                        null,
                        `学习点 ${learnedIndices.size}/${(selectedLesson.points || []).length}`,
                      ),
                      selectedLesson.requiresNames?.length
                        ? h(
                            "span",
                            null,
                            `先修：${selectedLesson.requiresNames.join(" / ")}`,
                          )
                        : null,
                    ),
                  ),
                ),
                selectedLesson.outline
                  ? h(
                      "p",
                      { className: "dph-actionText", style: { marginBottom: 12 } },
                      selectedLesson.outline,
                    )
                  : null,
                h(
                  "div",
                  { className: "dph-sectionTitle" },
                  h("span", null, "学习点"),
                  h("span", null, `${learnedIndices.size} 已学`),
                ),
                h(
                  "div",
                  { className: "dph-lessons" },
                  ...(selectedLesson.points || []).map((point, index) =>
                    h(
                      "div",
                      { key: index, className: "dph-lesson" },
                      h(
                        "div",
                        {
                          style: {
                            display: "flex",
                            justifyContent: "space-between",
                            gap: "10px",
                            alignItems: "flex-start",
                          },
                        },
                        h("h3", null, `${String(index + 1).padStart(2, "0")} · ${point}`),
                        h(
                          "button",
                          {
                            type: "button",
                            className: `dph-badge dph-pointBtn${
                              learnedIndices.has(index + 1) ? " is-done" : ""
                            }`,
                            disabled: pendingPoint !== null,
                            onClick: () => togglePoint(index + 1),
                          },
                          pendingPoint === index + 1
                            ? "保存中…"
                            : learnedIndices.has(index + 1)
                              ? "已学"
                              : "待学",
                        ),
                      ),
                    ),
                  ),
                ),
                selectedLesson.sources?.length
                  ? h(
                      "div",
                      { className: "dph-detailsBox" },
                      h("h4", null, "材料来源"),
                      ...selectedLesson.sources.map((source, index) =>
                        h("p", { key: index }, source),
                      ),
                    )
                  : null,
                h(
                  "div",
                  { className: "dph-sectionTitle", style: { marginTop: 16 } },
                  h("span", null, "本章练习"),
                  h("span", null, `${lessonQuestions.length} 题`),
                ),
                lessonQuestions.length
                  ? h(
                      "div",
                      { className: "dph-lessonQuestions" },
                      ...lessonQuestions.map((question) =>
                        h(
                          "button",
                          {
                            key: question.id,
                            type: "button",
                            className: "dph-miniQuestion",
                            onClick: () => setSelectedQuestion(question),
                          },
                          `${question.id} · ${question.title}`,
                        ),
                      ),
                    )
                  : h("div", { className: "dph-detailHint" }, "这一章还没有缓存练习题"),
                selectedQuestion
                  ? h(
                      "div",
                      { style: { marginTop: 16 } },
                      h(
                        "div",
                        { className: "dph-detailHead" },
                        h(
                          "div",
                          null,
                          h("h2", null, `${selectedQuestion.id} ${selectedQuestion.title}`),
                          h(
                            "div",
                            { className: "dph-detailMeta" },
                            h("span", null, selectedQuestion.lessonTitle || selectedLesson.title),
                          ),
                        ),
                      ),
                      h(RichText, { text: selectedQuestion.prompt }),
                      selectedQuestion.rubric?.length
                        ? h(
                            "div",
                            { className: "dph-detailsBox" },
                            h("h4", null, "评分要点"),
                            h(
                              "ul",
                              { className: "dph-rubric" },
                              ...selectedQuestion.rubric.map((item, idx) =>
                                h("li", { key: idx }, item),
                              ),
                            ),
                          )
                        : null,
                      selectedQuestion.answer
                        ? h(
                            "details",
                            { className: "dph-detailsBox" },
                            h("summary", null, "显示参考答案"),
                            h(RichText, {
                              text: selectedQuestion.answer,
                              variant: "compact",
                              className: "dph-markdown",
                            }),
                          )
                        : null,
                    )
                  : null,
                ),
                h("div", { className: "dph-detailStudy" },
                h(StudyCoachPanel, {
                  key: `system:${selectedLesson.id}`,
                  subject: "system",
                  itemId: selectedLesson.id,
                  studyKey: `system:${selectedLesson.id}`,
                  title: selectedLesson.title,
                  context: [
                    `系统设计 · ${selectedLesson.stageTitle || ""}`,
                    selectedLesson.outline || "",
                    `学习点：${(selectedLesson.points || []).join("；")}`,
                    selectedQuestion
                      ? `当前练习：${selectedQuestion.id} ${selectedQuestion.title}\n${selectedQuestion.prompt || ""}\n参考答案：${selectedQuestion.answer || ""}`
                      : "",
                  ]
                    .filter(Boolean)
                    .join("\n"),
                  refreshTick,
                  onChanged: () => {
                    loadPlan();
                    loadCoachPlan(false);
                  },
                }),
                ),
              )
            : h("div", { className: "dph-detailHint" }, "选择左侧方向或章节查看内容"),
        ),
      );
    }

    function percentOf(done, total) {
      if (!total) return 0;
      return Math.max(0, Math.min(100, Math.round((done / total) * 100)));
    }

    function ProgressView({ refreshTick, onOpenLearning, onOpenTab }) {
      const [days, setDays] = useState(30);
      const [data, setData] = useState(null);
      const [error, setError] = useState("");
      const [loading, setLoading] = useState(false);
      const [localTick, setLocalTick] = useState(0);
      const [coach, setCoach] = useState(null);
      const [coachLoading, setCoachLoading] = useState(false);
      const [coachError, setCoachError] = useState("");
      const [study, setStudy] = useState(null);

      const loadCoach = (force) => {
        setCoachLoading(true);
        setCoachError("");
        apiPost("/coach", { force: Boolean(force) })
          .then((payload) => {
            setCoach(payload);
            setCoachLoading(false);
          })
          .catch((err) => {
            setCoachError(err.message || String(err));
            setCoachLoading(false);
          });
      };

      useEffect(() => {
        let cancelled = false;
        setCoachLoading(true);
        apiPost("/coach", { force: false })
          .then((payload) => {
            if (cancelled) return;
            setCoach(payload);
            setCoachLoading(false);
          })
          .catch((err) => {
            if (cancelled) return;
            setCoachError(err.message || String(err));
            setCoachLoading(false);
          });
        return () => {
          cancelled = true;
        };
      }, [localTick, refreshTick]);

      useEffect(() => {
        let cancelled = false;
        apiGet("/study/overview")
          .then((payload) => {
            if (!cancelled) setStudy(payload);
          })
          .catch(() => {});
        return () => {
          cancelled = true;
        };
      }, [refreshTick, localTick]);

      useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError("");
        apiGet(`/progress?days=${days}`)
          .then((payload) => {
            if (cancelled) return;
            setData(payload);
            setLoading(false);
          })
          .catch((err) => {
            if (cancelled) return;
            setError(err.message || String(err));
            setLoading(false);
          });
        return () => {
          cancelled = true;
        };
      }, [days, refreshTick, localTick]);

      if (error && !data) {
        return h(
          "div",
          { className: "dph-pane dph-progress" },
          h("div", { className: "dph-error" }, error),
        );
      }
      if (!data) {
        return h(
          "div",
          { className: "dph-pane dph-progress" },
          h("div", { className: "dph-detailHint" }, loading ? "读取进度中…" : "暂无进度数据"),
        );
      }

      const summary = data.summary || {};
      const algo = summary.algo || null;
      const cuda = summary.cuda || null;
      const learn = summary.learning || null;
      const proof = summary.mathProof || null;
      const studyDue = study?.due || [];
      const studyStats = study?.stats?.bySubject || {};
      const daily = data.daily || [];
      const maxTotal = Math.max(
        1,
        ...daily.map((item) => item.algo + item.learning + (item.proof || 0)),
      );
      const chartHeight = 120;
      const labelEvery = data.days === 7 ? 1 : data.days === 30 ? 6 : 18;
      const kpis = [
        {
          label: "算法已做",
          value: algo ? formatNumber(algo.done) : "—",
          sub: algo
            ? `路线 ${algo.route?.done ?? 0}/${algo.route?.total ?? 0}`
            : "",
        },
        {
          label: "CUDA 算子",
          value: cuda ? formatNumber(cuda.done) : "—",
          sub: cuda
            ? `共 ${formatNumber(cuda.total)} 题 · ${cuda.banks.length} 个题库`
            : "pro5000 暂不可达",
        },
        {
          label: "系统设计学习点",
          value: learn ? `${learn.pointsLearned}/${learn.pointsTotal}` : "—",
          sub: learn ? `10 模块 · ${learn.percent}% 覆盖` : "",
        },
        {
          label: "系统设计章节",
          value: learn ? `${learn.lessonsDone}/${learn.lessonsTotal}` : "—",
          sub: learn ? "设计基础 → AI Infra" : "",
        },
        {
          label: "活跃天数",
          value: String(summary.activeInRange ?? 0),
          sub: `近 ${data.days} 天`,
        },
        {
          label: "连续打卡",
          value: `${summary.streakDays ?? 0} 天`,
          sub: `累计 ${summary.activeDays ?? 0} 天`,
        },
      ];

      const recentAlgo = (data.recent?.algo || []).map((item) => ({
        day: item.day,
        text: `${item.kind === "pass" ? "通过" : item.kind === "fail" ? "未通过" : item.kind === "open" ? "打开" : item.kind} ${platformLabel(item.platform)} ${item.pid}${item.detail ? ` · ${item.detail}` : ""}`,
      }));
      const recentLearn = (data.recent?.learning || []).map((item) => ({
        day: item.day,
        text: `${item.lessonId || "学习"} · ${item.covered || item.event}`,
      }));
      const recentProof = (data.recent?.proof || []).map((item) => ({
        day: item.day,
        text: `数学 · ${item.covered || item.event}`,
      }));
      const recent = [...recentAlgo, ...recentLearn, ...recentProof]
        .sort((left, right) => (left.day < right.day ? 1 : left.day > right.day ? -1 : 0))
        .slice(0, 10);

      return h(
        "div",
        { className: "dph-pane dph-progress" },
        h(
          "div",
          { className: "dph-progressHead" },
          h("h2", { className: "dph-progressTitle" }, "学习进度"),
          h(
            "span",
            { className: "dph-progressMeta" },
            loading ? "刷新中…" : `更新于 ${new Date(data.generatedAt).toLocaleTimeString("zh-CN", { hour12: false })}`,
          ),
          h(
            "div",
            { className: "dph-seg", role: "group", "aria-label": "时间范围" },
            ...[7, 30, 90].map((value) =>
              h(
                "button",
                {
                  key: value,
                  type: "button",
                  className: `dph-segBtn${days === value ? " is-on" : ""}`,
                  onClick: () => setDays(value),
                },
                `近 ${value} 天`,
              ),
            ),
          ),
          h(
            "button",
            {
              type: "button",
              className: "dph-btn ghost",
              style: { marginLeft: "auto" },
              onClick: () => setLocalTick((value) => value + 1),
            },
            "刷新",
          ),
        ),
        h(
          "div",
          { className: "dph-kpis" },
          ...kpis.map((item) =>
            h(
              "div",
              { key: item.label, className: "dph-kpi" },
              h("span", { className: "dph-kpiLabel" }, item.label),
              h("span", { className: "dph-kpiValue" }, item.value),
              h("span", { className: "dph-kpiSub" }, item.sub),
            ),
          ),
        ),
        h(
          "div",
          { className: "dph-card dph-coach" },
          h(
            "div",
            { className: "dph-cardHead" },
            h(
              "div",
              { style: { display: "flex", alignItems: "baseline", gap: "8px", flexWrap: "wrap" } },
              h("span", { className: "dph-cardTitle" }, "AI 学习教练"),
              h(
                "span",
                { className: "dph-cardSub" },
                coach?.generatedAt
                  ? `${coach.cached ? "今日已生成" : "刚刚生成"} · ${new Date(coach.generatedAt).toLocaleTimeString("zh-CN", { hour12: false })}`
                  : "根据今日进度给出建议",
              ),
            ),
            h(
              "button",
              {
                type: "button",
                className: "dph-btn",
                disabled: coachLoading,
                onClick: () => loadCoach(true),
              },
              coachLoading ? "生成中…" : "重新生成",
            ),
          ),
          coachError
            ? h("div", { className: "dph-error" }, coachError)
            : coach
              ? h(
                  "div",
                  { className: "dph-coachBody" },
                  h(RichText, { text: coach.text }),
                )
              : h(
                  "div",
                  { className: "dph-detailHint", style: { padding: "14px 0" } },
                  coachLoading ? "AI 教练正在看你的进度…" : "还没有建议",
                ),
        ),
        h(
          "div",
          { className: "dph-card" },
          h(
            "div",
            { className: "dph-cardHead" },
            h("span", { className: "dph-cardTitle" }, "待复习与学习记录"),
            h(
              "span",
              { className: "dph-cardSub" },
              `累计用时 ${formatDuration(
                Object.values(studyStats).reduce(
                  (sum, item) => sum + (Number(item.timeSec) || 0),
                  0,
                ),
              )} · 提问 ${
                Object.values(studyStats).reduce(
                  (sum, item) => sum + (Number(item.asks) || 0),
                  0,
                )
              } 次`,
            ),
          ),
          studyDue.length
            ? h(
                "div",
                { className: "dph-lessonRows" },
                ...studyDue.slice(0, 12).map((item) =>
                  h(
                    "div",
                    { key: item.key, className: "dph-lessonRow" },
                    h(
                      "div",
                      { className: "dph-lessonTop" },
                      h("span", null, `${STUDY_SUBJECT_LABELS[item.subject] || item.subject} · ${item.title || item.id}`),
                      h(
                        "span",
                        { className: "dph-lessonMeta" },
                        `复习日期 ${item.review?.nextAt || "—"} · 掌握 ${item.mastery || 0}/5 · 提问 ${item.askCount || 0}`,
                      ),
                    ),
                  ),
                ),
              )
            : h(
                "div",
                { className: "dph-detailHint" },
                "暂无到期复习。做题或问 AI 教练后，系统会根据掌握度自动安排下次复习。",
              ),
        ),
        h(
          "div",
          { className: "dph-card" },
          h(
            "div",
            { className: "dph-cardHead" },
            h("span", { className: "dph-cardTitle" }, "学习趋势"),
            h(
              "div",
              { className: "dph-legend" },
              h(
                "span",
                null,
                h("i", {
                  className: "dph-legendDot",
                  style: { background: "var(--dph-accent)" },
                }),
                "算法练习",
              ),
              h(
                "span",
                null,
                h("i", { className: "dph-legendDot", style: { background: "var(--dph-accent-learn)" } }),
                "学习记录",
              ),
              h(
                "span",
                null,
                h("i", { className: "dph-legendDot", style: { background: "var(--dph-accent-proof)" } }),
                "数学",
              ),
            ),
          ),
          h(
            "div",
            { className: "dph-chart" },
            ...daily.map((item) => {
              const proofCount = item.proof || 0;
              const total = item.algo + item.learning + proofCount;
              const algoHeight = total
                ? Math.max(2, Math.round((item.algo / maxTotal) * chartHeight))
                : 0;
              const learnHeight = total
                ? Math.max(2, Math.round((item.learning / maxTotal) * chartHeight))
                : 0;
              const proofHeight = total
                ? Math.max(2, Math.round((proofCount / maxTotal) * chartHeight))
                : 0;
              return h(
                "div",
                {
                  key: item.day,
                  className: "dph-chartCol",
                  title: `${item.day}：算法 ${item.algo} · 系统设计 ${item.learning} · 数学 ${proofCount}`,
                },
                h(
                  "div",
                  { className: "dph-chartStack" },
                  total === 0
                    ? h("div", { className: "dph-chartBar is-empty" })
                    : [
                        item.algo
                          ? h("div", {
                              key: "algo",
                              className: "dph-chartBar",
                              style: { height: `${algoHeight}px` },
                            })
                          : null,
                        item.learning
                          ? h("div", {
                              key: "learn",
                              className: "dph-chartBar is-learn",
                              style: { height: `${learnHeight}px` },
                            })
                          : null,
                        proofCount
                          ? h("div", {
                              key: "proof",
                              className: "dph-chartBar is-proof",
                              style: { height: `${proofHeight}px` },
                            })
                          : null,
                      ],
                ),
              );
            }),
          ),
          h(
            "div",
            { className: "dph-chartLabels" },
            ...daily.map((item, index) =>
              h(
                "div",
                { key: item.day, className: "dph-chartLabel" },
                index % labelEvery === 0 || index === daily.length - 1
                  ? String(item.day).slice(5)
                  : "",
              ),
            ),
          ),
        ),
        h(
          "div",
          { className: "dph-card" },
          h(
            "div",
            { className: "dph-cardHead" },
            h("span", { className: "dph-cardTitle" }, "科目进度"),
            h("span", { className: "dph-cardSub" }, "按已完成的题目与学习点统计"),
          ),
          h(
            "div",
            { className: "dph-subjectGrid" },
            h(
              "div",
              { className: "dph-subjectCard" },
              h(
                "div",
                { className: "dph-subjectTop" },
                h("span", { className: "dph-subjectName" }, "洛谷算法"),
                h(
                  "span",
                  { className: "dph-subjectValue" },
                  `${percentOf(algo?.done || 0, algo?.total || 0)}%`,
                ),
              ),
              h(
                "div",
                { className: "dph-subjectSub" },
                `已做 ${formatNumber(algo?.done || 0)} / ${formatNumber(algo?.total || 0)}`,
              ),
              h(
                "div",
                { className: "dph-bar" },
                h("div", {
                  className: "dph-barFill",
                  style: { width: `${percentOf(algo?.done || 0, algo?.total || 0)}%` },
                }),
              ),
              h(
                "div",
                { className: "dph-subjectSub" },
                (algo?.platforms || [])
                  .map((item) => `${platformLabel(item.platform)} ${item.done}/${item.total}`)
                  .join(" · "),
              ),
            ),
            h(
              "div",
              { className: "dph-subjectCard" },
              h(
                "div",
                { className: "dph-subjectTop" },
                h("span", { className: "dph-subjectName" }, "CUDA 算子"),
                h(
                  "span",
                  { className: "dph-subjectValue" },
                  `${percentOf(cuda?.done || 0, cuda?.total || 0)}%`,
                ),
              ),
              h(
                "div",
                { className: "dph-subjectSub" },
                `已做 ${formatNumber(cuda?.done || 0)} / ${formatNumber(cuda?.total || 0)}`,
              ),
              h(
                "div",
                { className: "dph-bar" },
                h("div", {
                  className: "dph-barFill is-cuda",
                  style: { width: `${percentOf(cuda?.done || 0, cuda?.total || 0)}%` },
                }),
              ),
              h(
                "div",
                { className: "dph-subjectSub" },
                cuda
                  ? `${cuda.banks.length} 个题库 · ${cuda.stages.length} 个阶段`
                  : "pro5000 暂不可达",
              ),
            ),
            h(
              "div",
              { className: "dph-subjectCard" },
              h(
                "div",
                { className: "dph-subjectTop" },
                h("span", { className: "dph-subjectName" }, "系统设计"),
                h(
                  "span",
                  { className: "dph-subjectValue" },
                  `${learn?.percent ?? 0}%`,
                ),
              ),
              h(
                "div",
                { className: "dph-subjectSub" },
                `10 个模块 · 学习点 ${learn?.pointsLearned ?? 0} / ${learn?.pointsTotal ?? 0} · 章节 ${learn?.lessonsDone ?? 0} / ${learn?.lessonsTotal ?? 0}`,
              ),
              h(
                "div",
                { className: "dph-bar" },
                h("div", {
                  className: "dph-barFill is-learn",
                  style: { width: `${learn?.percent ?? 0}%` },
                }),
              ),
              h(
                "div",
                { className: "dph-subjectSub" },
                h(
                  "button",
                  {
                    type: "button",
                    className: "dph-btn ghost",
                    style: { padding: "4px 8px", fontSize: 11 },
                    onClick: () => onOpenTab("system"),
                  },
                  "打开系统设计",
                ),
              ),
            ),
            h(
              "div",
              { className: "dph-subjectCard" },
              h(
                "div",
                { className: "dph-subjectTop" },
                h("span", { className: "dph-subjectName" }, "数学"),
                h(
                  "span",
                  { className: "dph-subjectValue" },
                  `${proof?.percent ?? 0}%`,
                ),
              ),
              h(
                "div",
                { className: "dph-subjectSub" },
                `已学 ${proof?.pointsLearned ?? 0} / ${proof?.pointsTotal ?? 0} 学习点`,
              ),
              h(
                "div",
                { className: "dph-bar" },
                h("div", {
                  className: "dph-barFill is-proof",
                  style: { width: `${proof?.percent ?? 0}%` },
                }),
              ),
              h(
                "div",
                { className: "dph-subjectSub" },
                `章节 ${proof?.lessonsDone ?? 0} / ${proof?.lessonsTotal ?? 0} · 证明 / 微积分 / 线代 / 概率 / 进阶`,
              ),
            ),
          ),
        ),
        h(
          "div",
          { className: "dph-card" },
          h(
            "div",
            { className: "dph-cardHead" },
            h("span", { className: "dph-cardTitle" }, "分类进度"),
            h(
              "span",
              { className: "dph-cardSub" },
              `洛谷官方算法分类${algo?.topicCoverage ? `（已分类 ${formatNumber(algo.topicCoverage.classified)} / ${formatNumber(algo.topicCoverage.total)}，未分类 ${formatNumber(algo.topicCoverage.unclassified)}）` : ""} · 算子方向 · 系统设计模块 · 数学`,
            ),
          ),
          h(
            "div",
            { className: "dph-topicCols" },
            h(
              "div",
              { className: "dph-topicBlock" },
              h("div", { className: "dph-topicBlockTitle" }, "算法主题"),
              h(
                "div",
                { className: "dph-topicGrid" },
                ...(algo?.topics || []).map((topic) => {
                  const ratio = percentOf(topic.done, topic.total);
                  return h(
                    "div",
                    { key: topic.name, className: "dph-topicItem" },
                    h(
                      "div",
                      { className: "dph-topicTop" },
                      h("span", { className: "dph-topicName" }, topic.name),
                      h(
                        "span",
                        { className: "dph-topicValue" },
                        `${topic.done}/${topic.total}`,
                      ),
                    ),
                    h(
                      "div",
                      { className: "dph-bar" },
                      h("div", {
                        className: "dph-barFill",
                        style: { width: `${ratio}%` },
                      }),
                    ),
                  );
                }),
              ),
            ),
            h(
              "div",
              { className: "dph-topicBlock" },
              h("div", { className: "dph-topicBlockTitle" }, "算子方向"),
              cuda?.groups?.length
                ? h(
                    "div",
                    { className: "dph-topicGrid" },
                    ...cuda.groups.map((group) => {
                      const ratio = percentOf(group.done, group.total);
                      return h(
                        "div",
                        { key: group.name, className: "dph-topicItem" },
                        h(
                          "div",
                          { className: "dph-topicTop" },
                          h("span", { className: "dph-topicName" }, group.name),
                          h(
                            "span",
                            { className: "dph-topicValue" },
                            `${group.done}/${group.total}`,
                          ),
                        ),
                        h(
                          "div",
                          { className: "dph-bar" },
                          h("div", {
                            className: "dph-barFill is-cuda",
                            style: { width: `${ratio}%` },
                          }),
                        ),
                      );
                    }),
                  )
                : h("div", { className: "dph-cardSub" }, "pro5000 暂不可达"),
            ),
            h(
              "div",
              { className: "dph-topicBlock" },
              h("div", { className: "dph-topicBlockTitle" }, "系统设计方向"),
              ...(learn?.categories || []).map((category) =>
                h(
                  "div",
                  {
                    key: category.id,
                    className: `dph-topicItem${category.active ? "" : " is-muted"}`,
                  },
                  h(
                    "div",
                    { className: "dph-topicTop" },
                    h("span", { className: "dph-topicName" }, category.name),
                    h(
                      "span",
                      { className: "dph-topicValue" },
                      category.active
                        ? `${category.percent}% · ${category.pointsLearned}/${category.pointsTotal}`
                        : "待开",
                    ),
                  ),
                  category.active
                    ? h(
                        "div",
                        { className: "dph-bar" },
                        h("div", {
                          className: "dph-barFill is-learn",
                          style: { width: `${category.percent}%` },
                        }),
                      )
                    : null,
                ),
              ),
            ),
            h(
              "div",
              { className: "dph-topicBlock" },
              h("div", { className: "dph-topicBlockTitle" }, "数学"),
              ...(proof?.stages || []).map((stage) => {
                const stageLessons = stage.lessons || [];
                const total = stageLessons.reduce(
                  (sum, lesson) => sum + (lesson.pointsTotal || 0),
                  0,
                );
                const learned = stageLessons.reduce(
                  (sum, lesson) => sum + (lesson.pointsLearned || 0),
                  0,
                );
                const ratio = percentOf(learned, total);
                return h(
                  "div",
                  { key: stage.id, className: "dph-topicItem" },
                  h(
                    "div",
                    { className: "dph-topicTop" },
                    h(
                      "span",
                      { className: "dph-topicName", title: stage.title },
                      stage.title,
                    ),
                    h(
                      "span",
                      { className: "dph-topicValue" },
                      `${learned}/${total}`,
                    ),
                  ),
                  h(
                    "div",
                    { className: "dph-bar" },
                    h("div", {
                      className: "dph-barFill is-proof",
                      style: { width: `${ratio}%` },
                    }),
                  ),
                );
              }),
            ),
          ),
        ),
        h(
          "div",
          { className: "dph-progressCols" },
          h(
            "div",
            { className: "dph-progressStack" },
            h(
              "div",
              { className: "dph-card" },
              h(
                "div",
                { className: "dph-cardHead" },
                h("span", { className: "dph-cardTitle" }, "算法学习路线"),
                h(
                  "button",
                  {
                    type: "button",
                    className: "dph-btn ghost",
                    onClick: () => onOpenTab("algo"),
                  },
                  "打开路线",
                ),
              ),
              h(
                "div",
                { className: "dph-lessonRows" },
                ...(algo?.route?.stages || []).map((stage) => {
                  const ratio = percentOf(stage.done, stage.total);
                  const isCurrent = stage.id === algo?.route?.activeStageId;
                  return h(
                    "div",
                    { key: stage.id, className: "dph-lessonRow" },
                    h(
                      "div",
                      { className: "dph-lessonTop" },
                      h("span", null, isCurrent ? `● ${stage.title}` : stage.title),
                      h(
                        "span",
                        { className: "dph-lessonMeta" },
                        `${stage.done}/${stage.total} · ${stage.percent}%`,
                      ),
                    ),
                    h(
                      "div",
                      { className: "dph-bar" },
                      h("div", {
                        className: "dph-barFill",
                        style: { width: `${ratio}%` },
                      }),
                    ),
                  );
                }),
              ),
              algo?.route?.next
                ? h(
                    "div",
                    {
                      className: "dph-detailHint",
                      style: { padding: "10px 0 0", textAlign: "left" },
                    },
                    `下一题：${algo.route.next.groupTitle} · ${algo.route.next.pid} ${algo.route.next.title}`,
                  )
                : null,
            ),
            h(
              "div",
              { className: "dph-card" },
              h(
                "div",
                { className: "dph-cardHead" },
                h("span", { className: "dph-cardTitle" }, "推理系统章节进度"),
                h(
                  "button",
                  {
                    type: "button",
                    className: "dph-btn ghost",
                    onClick: () => onOpenTab("system"),
                  },
                  "进入系统设计",
                ),
              ),
              h(
                "div",
                { className: "dph-lessonRows" },
                ...(learn?.stages || []).flatMap((stage) =>
                  stage.lessons.map((lesson) => {
                    const ratio = percentOf(lesson.pointsLearned, lesson.pointsTotal);
                    return h(
                      "div",
                      { key: lesson.id, className: "dph-lessonRow" },
                      h(
                        "div",
                        { className: "dph-lessonTop" },
                        h("span", null, lesson.title),
                        h(
                          "span",
                          { className: "dph-lessonMeta" },
                          `${lesson.pointsLearned}/${lesson.pointsTotal} 学习点 · ${lesson.status === "done" ? "已完成" : lesson.status === "skipped" ? "已跳过" : "进行中"}`,
                        ),
                      ),
                      h(
                        "div",
                        { className: "dph-bar" },
                        h("div", {
                          className: "dph-barFill is-learn",
                          style: { width: `${ratio}%` },
                        }),
                      ),
                    );
                  }),
                ),
              ),
            ),
          ),
          h(
            "div",
            { className: "dph-card" },
            h(
              "div",
              { className: "dph-cardHead" },
              h("span", { className: "dph-cardTitle" }, "最近动态"),
            ),
            recent.length
              ? h(
                  "div",
                  { className: "dph-recentRows" },
                  ...recent.map((item, index) =>
                    h(
                      "div",
                      { key: `${item.day}-${index}`, className: "dph-recentRow" },
                      h("span", { className: "dph-recentText" }, item.text),
                      h("span", { className: "dph-recentDay" }, item.day),
                    ),
                  ),
                )
              : h("div", { className: "dph-detailHint" }, "暂无最近动态"),
          ),
        ),
      );
    }

    function MaterialLibrary({ subject, onClose }) {
      const [list, setList] = useState(null);
      const [listError, setListError] = useState("");
      const [selectedId, setSelectedId] = useState("");
      const [doc, setDoc] = useState(null);
      const [docError, setDocError] = useState("");
      const [tab, setTab] = useState("");
      const [query, setQuery] = useState("");
      const [translating, setTranslating] = useState(false);
      const [translateError, setTranslateError] = useState("");

      useEffect(() => {
        let cancelled = false;
        setListError("");
        apiGet(`/materials?subject=${encodeURIComponent(subject)}`)
          .then((payload) => {
            if (cancelled) return;
            setList(payload);
            const first = (payload.docs || [])[0];
            setSelectedId((value) => value || first?.id || "");
          })
          .catch((err) => {
            if (!cancelled) setListError(err.message || String(err));
          });
        return () => {
          cancelled = true;
        };
      }, [subject]);

      useEffect(() => {
        if (!selectedId) return;
        let cancelled = false;
        setDoc(null);
        setDocError("");
        setTranslateError("");
        apiGet(`/materials/doc?subject=${encodeURIComponent(subject)}&id=${encodeURIComponent(selectedId)}`)
          .then((payload) => {
            if (cancelled) return;
            setDoc(payload);
            if (payload.zh) setTab("zh");
            else setTab(payload.doc?.kind === "pdf" ? "pdf" : "source");
          })
          .catch((err) => {
            if (!cancelled) setDocError(err.message || String(err));
          });
        return () => {
          cancelled = true;
        };
      }, [subject, selectedId]);

      useEffect(() => {
        const onKey = (event) => {
          if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
      }, [onClose]);

      const docs = list?.docs || [];
      const keyword = query.trim().toLowerCase();
      const filtered = keyword
        ? docs.filter((item) =>
            `${item.title} ${item.category} ${item.author} ${(item.tags || []).join(" ")}`
              .toLowerCase()
              .includes(keyword),
          )
        : docs;
      const grouped = [];
      const groupMap = new Map();
      for (const item of filtered) {
        const key = item.category || "其他";
        if (!groupMap.has(key)) {
          const group = { category: key, docs: [] };
          groupMap.set(key, group);
          grouped.push(group);
        }
        groupMap.get(key).docs.push(item);
      }
      const active = doc?.doc || null;
      const translate = () => {
        if (!selectedId || translating) return;
        setTranslating(true);
        setTranslateError("");
        apiPost("/materials/translate", { subject, id: selectedId })
          .then((payload) => {
            setDoc(payload);
            setTab("zh");
          })
          .catch((err) => setTranslateError(err.message || String(err)))
          .finally(() => setTranslating(false));
      };
      const isPdf = active?.kind === "pdf";
      const contentView = tab || (doc?.zh ? "zh" : isPdf ? "pdf" : "source");
      const canTranslate = active && !doc?.zh;
      const hasZh = Boolean(doc?.zh);

      return h(
        "div",
        {
          className: "dph-materialBackdrop",
          onClick: (event) => {
            if (event.target === event.currentTarget) onClose();
          },
        },
        h(
          "div",
          { className: "dph-materialModal", role: "dialog", "aria-label": list?.title || "资料库" },
          h(
            "div",
            { className: "dph-materialHead" },
            h(
              "div",
              null,
              h("h3", null, list?.title || (subject === "math" ? "数学资料库" : "系统设计资料库")),
              list
                ? h(
                    "div",
                    { className: "dph-materialReaderMeta" },
                    `已收录 ${docs.length} 份本地资料 · 点击右侧直接阅读`,
                  )
                : null,
            ),
            h("button", { type: "button", className: "dph-btn", onClick: onClose }, "关闭"),
          ),
          h(
            "div",
            { className: "dph-materialBody" },
            h(
              "div",
              { className: "dph-materialSide" },
              h("input", {
                className: "dph-materialSearch",
                placeholder: "搜索书名 / 主题…",
                value: query,
                onChange: (event) => setQuery(event.target.value),
              }),
              h(
                "div",
                { className: "dph-materialList" },
                listError ? h("div", { className: "dph-error" }, listError) : null,
                !list && !listError
                  ? h("div", { className: "dph-materialEmpty" }, "读取资料库…")
                  : null,
                grouped.map((group) =>
                  h(
                    React.Fragment,
                    { key: group.category },
                    h("div", { className: "dph-materialGroup" }, group.category),
                    ...group.docs.map((item) =>
                      h(
                        "button",
                        {
                          key: item.id,
                          type: "button",
                          className: `dph-materialItem${selectedId === item.id ? " is-active" : ""}`,
                          onClick: () => setSelectedId(item.id),
                        },
                        h("span", null, item.title),
                        h(
                          "span",
                          { className: "dph-materialItemMeta" },
                          `${item.kind === "pdf" ? "PDF" : "Markdown"}${item.hasZh ? " · 中文" : ""}${
                            item.language === "zh" ? " · 中文原文" : ""
                          }`,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
            h(
              "div",
              { className: "dph-materialReader" },
              docError ? h("div", { className: "dph-error" }, docError) : null,
              !active && !docError
                ? h("div", { className: "dph-materialEmpty" }, "选择左侧资料开始阅读")
                : null,
              active
                ? h(
                    React.Fragment,
                    null,
                    h(
                      "div",
                      { className: "dph-materialReaderHead" },
                      h(
                        "div",
                        null,
                        h("div", { className: "dph-materialReaderTitle" }, active.title),
                        h(
                          "div",
                          { className: "dph-materialReaderMeta" },
                          [active.author, active.category, active.license].filter(Boolean).join(" · "),
                        ),
                      ),
                      h(
                        "div",
                        { className: "dph-materialTabs" },
                        isPdf
                          ? hasZh
                            ? [
                                h(
                                  "button",
                                  {
                                    key: "zh",
                                    type: "button",
                                    className: `dph-materialTab${contentView === "zh" ? " is-active" : ""}`,
                                    onClick: () => setTab("zh"),
                                  },
                                  "中文导读",
                                ),
                                h(
                                  "button",
                                  {
                                    key: "pdf",
                                    type: "button",
                                    className: `dph-materialTab${contentView === "pdf" ? " is-active" : ""}`,
                                    onClick: () => setTab("pdf"),
                                  },
                                  "原书 PDF",
                                ),
                              ]
                            : null
                          : hasZh
                            ? [
                                h(
                                  "button",
                                  {
                                    key: "zh",
                                    type: "button",
                                    className: `dph-materialTab${contentView === "zh" ? " is-active" : ""}`,
                                    onClick: () => setTab("zh"),
                                  },
                                  "中文翻译",
                                ),
                                h(
                                  "button",
                                  {
                                    key: "source",
                                    type: "button",
                                    className: `dph-materialTab${contentView === "source" ? " is-active" : ""}`,
                                    onClick: () => setTab("source"),
                                  },
                                  "原文",
                                ),
                              ]
                            : null,
                        canTranslate
                          ? h(
                              "button",
                              {
                                type: "button",
                                className: "dph-btn primary",
                                disabled: translating,
                                onClick: translate,
                              },
                              translating ? "翻译中…" : isPdf ? "生成中文导读" : "生成中文翻译",
                            )
                          : null,
                      ),
                    ),
                    translateError ? h("div", { className: "dph-error" }, translateError) : null,
                    h(
                      "div",
                      { className: "dph-materialContent" },
                      translating
                        ? h("div", { className: "dph-materialEmpty" }, "正在调用模型翻译 / 生成导读，请稍候…")
                        : isPdf && contentView === "pdf"
                          ? h("iframe", {
                              className: "dph-materialPdf",
                              title: active.title,
                              src: `${doc.fileUrl}${doc.fileUrl.includes("?") ? "&" : "?"}v=${encodeURIComponent(selectedId)}`,
                            })
                          : isPdf && contentView === "zh"
                            ? h(RichText, { text: doc.zh })
                            : contentView === "zh"
                              ? h(RichText, { text: doc.zh || doc.source || "" })
                              : h(RichText, { text: doc.source || doc.zh || "" }),
                    ),
                  )
                : null,
            ),
          ),
        ),
      );
    }

    function MaterialManager({ subject, label = "本地资料库" }) {
      const [open, setOpen] = useState(false);
      return h(
        React.Fragment,
        null,
        h(
          "button",
          { type: "button", className: "dph-btn primary", onClick: () => setOpen(true) },
          label,
        ),
        open ? h(MaterialLibrary, { subject, onClose: () => setOpen(false) }) : null,
      );
    }

    function ProofView({ refreshTick }) {
      const [data, setData] = useState(null);
      const [error, setError] = useState("");
      const [selectedLessonId, setSelectedLessonId] = useState("");
      const [selectedQuestion, setSelectedQuestion] = useState(null);
      const [tick, setTick] = useState(0);
      const [pendingPoint, setPendingPoint] = useState(null);
      const [plan, setPlan] = useState(null);
      const [planError, setPlanError] = useState("");
      const [coachPlan, setCoachPlan] = useState(null);
      const [coachPlanLoading, setCoachPlanLoading] = useState(false);
      const [coachPlanError, setCoachPlanError] = useState("");

      const loadPlan = () => {
        setPlanError("");
        apiGet("/math-proof/plan")
          .then(setPlan)
          .catch((err) => setPlanError(err.message || String(err)));
      };

      const loadCoachPlan = (force) => {
        setCoachPlanLoading(true);
        setCoachPlanError("");
        apiPost("/coach/plan", { subject: "proof", force: Boolean(force) })
          .then(setCoachPlan)
          .catch((err) => setCoachPlanError(err.message || String(err)))
          .finally(() => setCoachPlanLoading(false));
      };

      useEffect(() => {
        loadPlan();
        loadCoachPlan(false);
      }, [refreshTick, tick]);

      useEffect(() => {
        let cancelled = false;
        setError("");
        apiGet("/math-proof")
          .then((payload) => {
            if (cancelled) return;
            setData(payload);
            const stageLessons = (payload.stages || []).flatMap(
              (stage) => stage.lessons || [],
            );
            setSelectedLessonId((value) => {
              if (value && stageLessons.some((lesson) => lesson.id === value)) {
                return value;
              }
              return payload.currentLessonId || stageLessons[0]?.id || "";
            });
          })
          .catch((err) => {
            if (!cancelled) setError(err.message || String(err));
          });
        return () => {
          cancelled = true;
        };
      }, [refreshTick, tick]);

      if (error && !data) {
        return h(
          "div",
          { className: "dph-grid" },
          h(
            "div",
            { className: "dph-pane dph-detailPane" },
            h("div", { className: "dph-error" }, error),
          ),
        );
      }
      if (!data) {
        return h(
          "div",
          { className: "dph-grid" },
          h(
            "div",
            { className: "dph-pane dph-detailPane" },
            h("div", { className: "dph-detailHint" }, "读取数学路线…"),
          ),
        );
      }

      const stages = data.stages || [];
      const lessons = stages.flatMap((stage) =>
        (stage.lessons || []).map((lesson) => ({
          ...lesson,
          stageTitle: stage.title || "",
          questions: (lesson.questions || []).map((question) => ({
            ...question,
            lessonId: lesson.id,
            lessonTitle: lesson.title,
          })),
        })),
      );
      const selectedLesson =
        lessons.find((lesson) => lesson.id === selectedLessonId) || lessons[0] || null;
      const progress = data.progress || {};
      const learnedIndices = new Set(
        (selectedLesson?.learnedPoints || []).map((value) => Number(value)),
      );
      const lessonQuestions = selectedLesson?.questions || [];

      const togglePoint = (pointIndex) => {
        if (!selectedLesson || pendingPoint !== null) return;
        setPendingPoint(pointIndex);
        setError("");
        apiPost("/math-proof/toggle", {
          lessonId: selectedLesson.id,
          pointIndex,
        })
          .then(() => {
            setPendingPoint(null);
            setTick((value) => value + 1);
          })
          .catch((err) => {
            setError(err.message || String(err));
            setPendingPoint(null);
          });
      };

      return h(
        "div",
        { className: "dph-grid" },
        h(
          "div",
          { className: "dph-pane dph-listPane" },
          h(
            "div",
            { className: "dph-summary" },
            h("h2", null, data.title || "数学"),
            h("p", null, data.goal || ""),
            h(
              "div",
              { className: "dph-stats" },
              h("span", { className: "dph-stat" }, "模块 ", h("b", null, `${stages.length}`)),
              h(
                "span",
                { className: "dph-stat" },
                "学习点 ",
                h("b", null, `${progress.pointsLearned ?? 0}/${progress.pointsTotal ?? 0}`),
              ),
              h("span", { className: "dph-stat" }, "练习 ", h("b", null, `${data.total ?? 0} 题`)),
            ),
            h(
              "div",
              { className: "dph-bar" },
              h("div", {
                className: "dph-barFill is-learn",
                style: { width: `${progress.percent ?? 0}%` },
              }),
            ),
            h(
              "details",
              { className: "dph-detailsBox" },
              h("summary", null, "先记住：证明五步法"),
              h(
                "p",
                null,
                "① 翻译：圈出假设、目标与量词；② 拆定义：把关键概念展开成可操作的条件；③ 选策略：看目标形式，选直接、逆否、反证、构造、归纳或分类；④ 写草稿：从条件正推、从结论倒推，在中间接上；⑤ 成文与自检：每步写依据，查边界、量词与循环论证，最后回扣原命题。",
              ),
            ),
            data.goalDetail?.success?.length
              ? h(
                  "details",
                  { className: "dph-detailsBox" },
                  h("summary", null, "学完能做到什么"),
                  h(
                    "ul",
                    { className: "dph-rubric" },
                    ...data.goalDetail.success.map((item, index) =>
                      h("li", { key: index }, item),
                    ),
                  ),
                )
              : null,
            h(
              "div",
              { className: "dph-refLinks" },
              h(MaterialManager, { subject: "math", label: "本地资料库 · 在线阅读" }),
            ),
          ),
          h(SubjectPlanView, {
            plan,
            planError,
            coachPlan,
            coachPlanLoading,
            coachPlanError,
            onCoach: loadCoachPlan,
            onOpenItem: (item) => {
              const lesson = lessons.find((entry) => entry.id === item.lessonId);
              if (!lesson) return;
              setSelectedLessonId(lesson.id);
              const question = item.questionId
                ? (lesson.questions || []).find((entry) => entry.id === item.questionId)
                : null;
              setSelectedQuestion(question || null);
            },
          }),
          h(
            "div",
            { className: "dph-sectionTitle" },
            h("span", null, "章节列表"),
            h("span", null, `${stages.length} 个模块`),
          ),
          h(
            "div",
            { className: "dph-trackList" },
            ...stages.map((stage) =>
              h(
                "div",
                { key: stage.id, className: "dph-courseStage" },
                h("div", { className: "dph-courseStageTitle" }, stage.title),
                h(
                  "div",
                  { className: "dph-lessons" },
                  ...(stage.lessons || []).map((lesson) => {
                    const learnedCount = (lesson.learnedPoints || []).length;
                    const totalPoints = (lesson.points || []).length;
                    const done = lesson.status === "done";
                    return h(
                      "button",
                      {
                        key: lesson.id,
                        type: "button",
                        className: `dph-problemButton${
                          selectedLesson?.id === lesson.id ? " is-selected" : ""
                        }`,
                        onClick: () => {
                          setSelectedLessonId(lesson.id);
                          setSelectedQuestion(null);
                        },
                      },
                      h("span", { className: `dph-dot${done ? " is-done" : ""}` }),
                      h(
                        "span",
                        { className: "dph-problemMain" },
                        h("span", { className: "dph-problemTitle" }, lesson.title),
                        h(
                          "span",
                          { className: "dph-problemMeta" },
                          h("span", null, `学习点 ${learnedCount}/${totalPoints}`),
                          h("span", null, `${lesson.questions?.length || 0} 题`),
                          h("span", null, done ? "已完成" : learnedCount > 0 ? "进行中" : "待学"),
                        ),
                      ),
                    );
                  }),
                ),
              ),
            ),
          ),
        ),
        h(
          "div",
          { className: "dph-pane dph-detailPane" },
          error
            ? h("div", { className: "dph-error", style: { marginBottom: 12 } }, error)
            : null,
          selectedLesson
            ? h(
                "div",
                { className: "dph-detailSplit" },
                h(
                  "div",
                  { className: "dph-detailMain" },
                h(
                  "div",
                  { className: "dph-detailHead" },
                  h(
                    "div",
                    null,
                    h("h2", null, selectedLesson.title),
                    h(
                      "div",
                      { className: "dph-detailMeta" },
                      selectedLesson.stageTitle
                        ? h("span", null, selectedLesson.stageTitle)
                        : null,
                      h(
                        "span",
                        null,
                        selectedLesson.status === "done"
                          ? "已完成"
                          : selectedLesson.status === "in_progress"
                            ? "进行中"
                            : "待学",
                      ),
                      h(
                        "span",
                        null,
                        `学习点 ${learnedIndices.size}/${(selectedLesson.points || []).length}`,
                      ),
                      selectedLesson.requiresNames?.length
                        ? h(
                            "span",
                            null,
                            `先修：${selectedLesson.requiresNames.join(" / ")}`,
                          )
                        : null,
                    ),
                  ),
                ),
                selectedLesson.outline
                  ? h(
                      "p",
                      { className: "dph-actionText", style: { marginBottom: 12 } },
                      selectedLesson.outline,
                    )
                  : null,
                h(
                  "div",
                  { className: "dph-sectionTitle" },
                  h("span", null, "学习点"),
                  h("span", null, `${learnedIndices.size} 已学`),
                ),
                h(
                  "div",
                  { className: "dph-lessons" },
                  ...(selectedLesson.points || []).map((point, index) =>
                    h(
                      "div",
                      { key: index, className: "dph-lesson" },
                      h(
                        "div",
                        {
                          style: {
                            display: "flex",
                            justifyContent: "space-between",
                            gap: "10px",
                            alignItems: "flex-start",
                          },
                        },
                        h("h3", null, `${String(index + 1).padStart(2, "0")} · ${point}`),
                        h(
                          "button",
                          {
                            type: "button",
                            className: `dph-badge dph-pointToggle${
                              learnedIndices.has(index + 1) ? " is-done" : ""
                            }`,
                            disabled: pendingPoint !== null,
                            title: learnedIndices.has(index + 1)
                              ? "点击标回待学"
                              : "点击标记已学",
                            onClick: () => togglePoint(index + 1),
                          },
                          pendingPoint === index + 1
                            ? "保存中…"
                            : learnedIndices.has(index + 1)
                              ? "已学"
                              : "待学",
                        ),
                      ),
                    ),
                  ),
                ),
                selectedLesson.sources?.length
                  ? h(
                      "div",
                      { className: "dph-detailsBox" },
                      h("h4", null, "材料来源"),
                      ...selectedLesson.sources.map((source, index) =>
                        h("p", { key: index }, source),
                      ),
                    )
                  : null,
                h(
                  "div",
                  { className: "dph-sectionTitle", style: { marginTop: 16 } },
                  h("span", null, "本节练习"),
                  h("span", null, `${lessonQuestions.length} 题`),
                ),
                lessonQuestions.length
                  ? h(
                      "div",
                      { className: "dph-lessonQuestions" },
                      ...lessonQuestions.map((question) =>
                        h(
                          "button",
                          {
                            key: question.id,
                            type: "button",
                            className: "dph-miniQuestion",
                            onClick: () => setSelectedQuestion(question),
                          },
                          `${question.id} · ${question.title}`,
                        ),
                      ),
                    )
                  : h("div", { className: "dph-detailHint" }, "这一节还没有练习题"),
                selectedQuestion
                  ? h(
                      "div",
                      { style: { marginTop: 16 } },
                      h(
                        "div",
                        { className: "dph-detailHead" },
                        h(
                          "div",
                          null,
                          h("h2", null, `${selectedQuestion.id} ${selectedQuestion.title}`),
                          h(
                            "div",
                            { className: "dph-detailMeta" },
                            h("span", null, selectedQuestion.lessonTitle || selectedLesson.title),
                            selectedQuestion.pointIndex
                              ? h("span", null, `对应学习点 ${selectedQuestion.pointIndex}`)
                              : null,
                          ),
                        ),
                      ),
                      h(RichText, { text: selectedQuestion.prompt }),
                      selectedQuestion.hints?.length
                        ? h(
                            "details",
                            { className: "dph-detailsBox" },
                            h("summary", null, "提示（先自己试，再看）"),
                            h(
                              "ul",
                              { className: "dph-rubric" },
                              ...selectedQuestion.hints.map((item, idx) =>
                                h("li", { key: idx }, item),
                              ),
                            ),
                          )
                        : null,
                      selectedQuestion.rubric?.length
                        ? h(
                            "div",
                            { className: "dph-detailsBox" },
                            h("h4", null, "评分要点"),
                            h(
                              "ul",
                              { className: "dph-rubric" },
                              ...selectedQuestion.rubric.map((item, idx) =>
                                h("li", { key: idx }, item),
                              ),
                            ),
                          )
                        : null,
                      selectedQuestion.answer
                        ? h(
                            "details",
                            { className: "dph-detailsBox" },
                            h("summary", null, "显示参考答案"),
                            h(RichText, {
                              text: selectedQuestion.answer,
                              variant: "compact",
                              className: "dph-markdown",
                            }),
                          )
                        : null,
                    )
                  : null,
                ),
                h("div", { className: "dph-detailStudy" },
                h(StudyCoachPanel, {
                  key: `proof:${selectedLesson.id}`,
                  subject: "proof",
                  itemId: selectedLesson.id,
                  studyKey: `proof:${selectedLesson.id}`,
                  title: selectedLesson.title,
                  context: [
                    `数学 · ${selectedLesson.stageTitle || ""}`,
                    selectedLesson.outline || "",
                    `学习点：${(selectedLesson.points || []).join("；")}`,
                    selectedQuestion
                      ? `当前练习：${selectedQuestion.id} ${selectedQuestion.title}\n${selectedQuestion.prompt || ""}\n参考答案：${selectedQuestion.answer || ""}`
                      : "",
                  ]
                    .filter(Boolean)
                    .join("\n"),
                  refreshTick,
                  onChanged: () => setTick((value) => value + 1),
                }),
                ),
              )
            : h("div", { className: "dph-detailHint" }, "选择左侧阶段或小节查看内容"),
        ),
      );
    }

    function normalizeHeadingText(value) {
      return String(value || "")
        .replace(/[`*_#>\[\]()]/g, "")
        .replace(/\s+/g, "")
        .toLowerCase();
    }

    function StageMaterials({ subject, docs, focus }) {
      const docList = docs || [];
      const [selectedId, setSelectedId] = useState("");
      const [current, setCurrent] = useState(null);
      const [tab, setTab] = useState("");
      const [error, setError] = useState("");
      const [translating, setTranslating] = useState(false);
      const contentRef = React.useRef(null);
      const docKey = docList.map((item) => item.id).join(",");

      useEffect(() => {
        if (!docList.length) {
          setSelectedId("");
          setCurrent(null);
          return;
        }
        if (focus?.docId && docList.some((item) => item.id === focus.docId)) {
          setSelectedId(focus.docId);
          setTab("");
          return;
        }
        setSelectedId((prev) => (docList.some((item) => item.id === prev) ? prev : docList[0].id));
      }, [docKey, focus?.nonce]);

      useEffect(() => {
        if (!selectedId) return;
        let cancelled = false;
        setError("");
        setCurrent(null);
        apiGet(`/materials/doc?subject=${encodeURIComponent(subject)}&id=${encodeURIComponent(selectedId)}`)
          .then((payload) => {
            if (cancelled) return;
            setCurrent(payload);
            const isPdfDoc = payload.doc?.kind === "pdf";
            if (isPdfDoc && focus?.docId === selectedId) setTab("pdf");
            else if (payload.zh) setTab("zh");
            else setTab(isPdfDoc ? "pdf" : "source");
          })
          .catch((err) => {
            if (!cancelled) setError(err.message || String(err));
          });
        return () => {
          cancelled = true;
        };
      }, [subject, selectedId, focus?.nonce]);

      const translate = () => {
        if (!selectedId || translating) return;
        setTranslating(true);
        setError("");
        apiPost("/materials/translate", { subject, id: selectedId })
          .then((payload) => {
            setCurrent(payload);
            setTab("zh");
          })
          .catch((err) => setError(err.message || String(err)))
          .finally(() => setTranslating(false));
      };

      if (!docList.length) {
        return h("div", { className: "dph-detailHint" }, "本模块暂无收录资料");
      }
      const active = current?.doc || null;
      const isPdf = active?.kind === "pdf";
      const hasZh = Boolean(current?.zh);
      const contentView = tab || (hasZh ? "zh" : isPdf ? "pdf" : "source");
      const canTranslate = active && !hasZh && active.language !== "zh";
      const focusHere = Boolean(focus?.docId && active?.id === focus.docId);

      useEffect(() => {
        if (!focusHere || !focus?.section || isPdf || !contentRef.current) return;
        if (contentView !== "source" && contentView !== "zh") return;
        const timer = window.setTimeout(() => {
          const root = contentRef.current;
          if (!root) return;
          const target = normalizeHeadingText(focus.section);
          if (!target) return;
          const heads = Array.from(root.querySelectorAll("h1,h2,h3,h4,h5,h6"));
          const hit =
            heads.find((el) => normalizeHeadingText(el.textContent) === target) ||
            heads.find((el) => {
              const text = normalizeHeadingText(el.textContent);
              return text && (text.includes(target) || target.includes(text));
            });
          if (!hit) return;
          hit.scrollIntoView({ block: "start", behavior: "smooth" });
          hit.classList.add("dph-headFlash");
          window.setTimeout(() => hit.classList.remove("dph-headFlash"), 2200);
        }, 180);
        return () => window.clearTimeout(timer);
      }, [focusHere, focus?.nonce, focus?.section, isPdf, contentView, current]);

      return h(
        "div",
        { className: "dph-stageMaterials" },
        h(
          "div",
          { className: "dph-stageMaterialList" },
          ...docList.map((item) =>
            h(
              "button",
              {
                key: item.id,
                type: "button",
                className: `dph-stageMatBtn${selectedId === item.id ? " is-active" : ""}`,
                onClick: () => setSelectedId(item.id),
              },
              `${item.kind === "pdf" ? "PDF" : "MD"} · ${item.title}`,
            ),
          ),
        ),
        error ? h("div", { className: "dph-error" }, error) : null,
        focusHere && focus?.section
          ? h(
              "div",
              { className: "dph-stageMatFocus" },
              `已定位：${active?.title || focus.docId} · ${focus.section}${focus.page ? ` · p.${focus.page}` : ""}`,
            )
          : null,
        active
          ? h(
              "div",
              { className: "dph-stageMatReader" },
              h(
                "div",
                { className: "dph-stageMatHead" },
                h(
                  "div",
                  null,
                  h("div", { className: "dph-stageMatTitle" }, active.title),
                  h(
                    "div",
                    { className: "dph-detailHint" },
                    [active.author, active.license].filter(Boolean).join(" · "),
                  ),
                ),
                h(
                  "div",
                  { className: "dph-materialTabs" },
                  hasZh
                    ? [
                        h(
                          "button",
                          {
                            key: "zh",
                            type: "button",
                            className: `dph-materialTab${contentView === "zh" ? " is-active" : ""}`,
                            onClick: () => setTab("zh"),
                          },
                          isPdf ? "中文导读" : "中文翻译",
                        ),
                        h(
                          "button",
                          {
                            key: isPdf ? "pdf" : "source",
                            type: "button",
                            className: `dph-materialTab${contentView === (isPdf ? "pdf" : "source") ? " is-active" : ""}`,
                            onClick: () => setTab(isPdf ? "pdf" : "source"),
                          },
                          isPdf ? "原书 PDF" : "原文",
                        ),
                      ]
                    : null,
                  canTranslate
                    ? h(
                        "button",
                        {
                          type: "button",
                          className: "dph-btn",
                          disabled: translating,
                          onClick: translate,
                        },
                        translating ? "生成中…" : isPdf ? "中文导读" : "中文翻译",
                      )
                    : null,
                ),
              ),
              h(
                "div",
                { className: "dph-stageMatContent", ref: contentRef },
                translating
                  ? h("div", { className: "dph-detailHint" }, "正在生成中文内容，请稍候…")
                  : isPdf && contentView === "pdf"
                    ? h("iframe", {
                        key: `${active.id}-${focusHere ? focus.page || 0 : 0}-${focusHere ? focus.nonce || 0 : 0}`,
                        className: "dph-stageMatPdf",
                        title: active.title,
                        src: `${current.fileUrl}${focusHere && focus?.page ? `#page=${focus.page}` : ""}`,
                      })
                    : h(RichText, {
                        text:
                          contentView === "zh"
                            ? current.zh
                            : isPdf
                              ? current.source || ""
                              : current.source || current.zh || "",
                      }),
              ),
            )
          : h("div", { className: "dph-detailHint" }, "读取资料…"),
      );
    }

    function GraphSubjectView({ subject, refreshTick }) {
      const isMath = subject === "math";
      const overviewPath = isMath ? "/math-proof" : "/system-design";
      const planPath = isMath ? "/math-proof/plan" : "/system-design/plan";
      const togglePath = isMath ? "/math-proof/toggle" : "/system-design/toggle";
      const coachSubject = isMath ? "proof" : "system";
      const [data, setData] = useState(null);
      const [studyPlan, setStudyPlan] = useState(null);
      const [materials, setMaterials] = useState(null);
      const [coachPlan, setCoachPlan] = useState(null);
      const [coachLoading, setCoachLoading] = useState(false);
      const [coachError, setCoachError] = useState("");
      const [selectedNodeId, setSelectedNodeId] = useState("");
      const [selectedLessonId, setSelectedLessonId] = useState("");
      const [selectedQuestion, setSelectedQuestion] = useState(null);
      const [materialFocus, setMaterialFocus] = useState(null);
      const [activePoint, setActivePoint] = useState(null);
      const [tick, setTick] = useState(0);
      const [pendingPoint, setPendingPoint] = useState(null);
      const [error, setError] = useState("");

      const loadCoach = (force) => {
        setCoachLoading(true);
        setCoachError("");
        apiPost("/coach/plan", { subject: coachSubject, force: Boolean(force) })
          .then(setCoachPlan)
          .catch((err) => setCoachError(err.message || String(err)))
          .finally(() => setCoachLoading(false));
      };

      useEffect(() => {
        let cancelled = false;
        setError("");
        Promise.all([apiGet(overviewPath), apiGet(planPath), apiGet(`/materials?subject=${encodeURIComponent(subject)}`)])
          .then(([overview, planData, materialData]) => {
            if (cancelled) return;
            setData(overview);
            setStudyPlan(planData);
            setMaterials(materialData);
          })
          .catch((err) => {
            if (!cancelled) setError(err.message || String(err));
          });
        loadCoach(false);
        return () => {
          cancelled = true;
        };
      }, [overviewPath, planPath, subject, refreshTick, tick]);

      const nodes = useMemo(() => {
        if (!data) return [];
        const raw = isMath ? data.stages || [] : data.tracks || [];
        const base = raw.map((stage) => {
          const lessons = (stage.lessons || []).map((lesson) => {
            const points = Array.isArray(lesson.points) ? lesson.points : [];
            const learned = (lesson.learnedPoints || lesson.progress?.learnedPoints || [])
              .map(Number)
              .filter((value) => value >= 1 && value <= points.length);
            const done = points.length > 0 && learned.length >= points.length;
            return { ...lesson, points, learnedPoints: learned, done };
          });
          const totalPoints = lessons.reduce((sum, lesson) => sum + lesson.points.length, 0);
          const learnedPoints = lessons.reduce(
            (sum, lesson) => sum + Math.min(lesson.learnedPoints.length, lesson.points.length),
            0,
          );
          return {
            ...stage,
            lessons,
            requires: Array.isArray(stage.requires) ? stage.requires : [],
            requiresNames: Array.isArray(stage.requiresNames) ? stage.requiresNames : [],
            totalPoints,
            learnedPoints,
            percent: totalPoints > 0 ? Math.round((learnedPoints / totalPoints) * 100) : 0,
          };
        });
        const byId = new Map(base.map((node) => [node.id, node]));
        return base.map((node) => ({
          ...node,
          unlocked: (node.requires || []).every((id) => (byId.get(id)?.percent || 0) >= 100),
        }));
      }, [data, isMath]);

      const levels = useMemo(() => {
        const byId = new Map(nodes.map((node) => [node.id, node]));
        const memo = new Map();
        const levelOf = (id, seen = new Set()) => {
          if (memo.has(id)) return memo.get(id);
          if (seen.has(id)) return 0;
          seen.add(id);
          const node = byId.get(id);
          if (!node) return 0;
          const parents = (node.requires || []).filter((req) => byId.has(req));
          const level = parents.length
            ? Math.max(...parents.map((req) => levelOf(req, new Set(seen)) + 1))
            : 0;
          memo.set(id, level);
          return level;
        };
        const cols = [];
        for (const node of nodes) {
          const level = levelOf(node.id);
          if (!cols[level]) cols[level] = [];
          cols[level].push(node);
        }
        return cols.filter(Boolean);
      }, [nodes]);

      useEffect(() => {
        if (!nodes.length) return;
        setSelectedNodeId((prev) => {
          if (prev && nodes.some((node) => node.id === prev)) return prev;
          if (isMath && data?.currentLessonId) {
            const current = nodes.find((node) =>
              node.lessons.some((lesson) => lesson.id === data.currentLessonId),
            );
            if (current) return current.id;
          }
          return (nodes.find((node) => node.percent < 100) || nodes[0]).id;
        });
      }, [nodes, isMath, data]);

      const selectedNode = nodes.find((node) => node.id === selectedNodeId) || nodes[0] || null;
      const nodeLessons = selectedNode?.lessons || [];
      const selectedLesson =
        nodeLessons.find((lesson) => lesson.id === selectedLessonId) || nodeLessons[0] || null;
      const learnedIndices = new Set((selectedLesson?.learnedPoints || []).map(Number));
      const stageMaterials = useMemo(() => {
        if (!materials || !selectedNode) return [];
        return (materials.docs || []).filter((doc) =>
          (doc.stageIds || []).includes(selectedNode.id),
        );
      }, [materials, selectedNode?.id]);
      const materialDocsById = useMemo(
        () => new Map((materials?.docs || []).map((doc) => [doc.id, doc])),
        [materials],
      );

      useEffect(() => {
        setMaterialFocus(null);
        setActivePoint(null);
      }, [selectedLesson?.id, selectedNode?.id]);

      const openPointRef = (pointIndex) => {
        const ref = selectedLesson?.pointRefs?.[pointIndex - 1];
        if (!ref) return;
        setActivePoint(pointIndex);
        setMaterialFocus({ ...ref, nonce: Date.now() });
      };

      useEffect(() => {
        if (!selectedNode) return;
        setSelectedLessonId((prev) =>
          selectedNode.lessons?.some((lesson) => lesson.id === prev)
            ? prev
            : selectedNode.lessons?.[0]?.id || "",
        );
        setSelectedQuestion(null);
      }, [selectedNodeId]);

      const togglePoint = (pointIndex) => {
        if (!selectedLesson || pendingPoint !== null) return;
        setPendingPoint(pointIndex);
        setError("");
        apiPost(togglePath, { lessonId: selectedLesson.id, pointIndex })
          .then(() => {
            setPendingPoint(null);
            setTick((value) => value + 1);
          })
          .catch((err) => {
            setError(err.message || String(err));
            setPendingPoint(null);
          });
      };

      if (error && !data) {
        return h("div", { className: "dph-graphPage" }, h("div", { className: "dph-error" }, error));
      }
      if (!data) {
        return h("div", { className: "dph-graphPage" }, h("div", { className: "dph-detailHint" }, "读取学习图谱…"));
      }
      const progress = data.progress || {};

      return h(
        "div",
        { className: "dph-graphPage" },
        h(
          "div",
          { className: "dph-graphTop" },
          h("h2", null, data.title || (isMath ? "数学" : "系统设计")),
          h("p", null, data.goal || ""),
          h(
            "div",
            { className: "dph-stats" },
            h("span", { className: "dph-stat" }, "模块 ", h("b", null, `${nodes.length}`)),
            h(
              "span",
              { className: "dph-stat" },
              "学习点 ",
              h("b", null, `${progress.pointsLearned ?? 0}/${progress.pointsTotal ?? 0}`),
            ),
            h(
              "span",
              { className: "dph-stat" },
              "已完成 ",
              h("b", null, `${progress.percent ?? 0}%`),
            ),
          ),
          h(
            "div",
            { className: "dph-bar" },
            h("div", { className: "dph-barFill is-learn", style: { width: `${progress.percent ?? 0}%` } }),
          ),
        ),
        h(
          "div",
          { className: "dph-graphBoard" },
          ...levels.map((column, columnIndex) =>
            h(
              "div",
              { key: `level-${columnIndex}`, className: "dph-graphCol" },
              h("div", { className: "dph-graphColLabel" }, columnIndex === 0 ? "起点" : `前置链 · 第 ${columnIndex + 1} 层`),
              ...column.map((node) => {
                const materialsCount = (materials?.docs || []).filter((doc) =>
                  (doc.stageIds || []).includes(node.id),
                ).length;
                return h(
                  "button",
                  {
                    key: node.id,
                    type: "button",
                    className: `dph-graphCard${selectedNode?.id === node.id ? " is-selected" : ""}${
                      node.unlocked ? "" : " is-locked"
                    }`,
                    onClick: () => setSelectedNodeId(node.id),
                  },
                  h(
                    "span",
                    { className: "dph-graphCardTop" },
                    h(
                      "span",
                      { className: "dph-graphCardTitle" },
                      `${node.unlocked ? "" : "🔒 "}${node.shortTitle || node.title || node.id}`,
                    ),
                    h("span", { className: "dph-graphCardPct" }, `${node.percent}%`),
                  ),
                );
              }),
            ),
          ),
        ),
        selectedNode
          ? h(
              "div",
              { className: "dph-graphNodeDetail" },
              h(
                "div",
                { className: "dph-graphNodeHead" },
                h(
                  "div",
                  null,
                  h("h3", null, `${selectedNode.unlocked ? "" : "🔒 "}${selectedNode.title || selectedNode.shortTitle}`),
                  selectedNode.summary ? h("p", null, selectedNode.summary) : null,
                  selectedNode.requiresNames?.length
                    ? h("p", null, `先修：${selectedNode.requiresNames.join(" / ")}`)
                    : null,
                ),
                h(
                  "div",
                  { className: "dph-stats" },
                  h(
                    "span",
                    { className: "dph-stat" },
                    "学习点 ",
                    h("b", null, `${selectedNode.learnedPoints}/${selectedNode.totalPoints}`),
                  ),
                  h(
                    "span",
                    { className: "dph-stat" },
                    "完成 ",
                    h("b", null, `${selectedNode.percent}%`),
                  ),
                ),
              ),
              h(
                "div",
                { className: "dph-graphNodeSplit" },
                h(
                  "div",
                  { className: "dph-graphNodeLearn" },
                  error ? h("div", { className: "dph-error" }, error) : null,
                  nodeLessons.length > 1
                    ? h(
                        "div",
                        { className: "dph-lessonChips" },
                        ...nodeLessons.map((lesson) =>
                          h(
                            "button",
                            {
                              key: lesson.id,
                              type: "button",
                              className: `dph-lessonChip${selectedLesson?.id === lesson.id ? " is-active" : ""}`,
                              onClick: () => {
                                setSelectedLessonId(lesson.id);
                                setSelectedQuestion(null);
                              },
                            },
                            `${lesson.title} · ${lesson.learnedPoints?.length || 0}/${lesson.points?.length || 0}`,
                          ),
                        ),
                      )
                    : null,
                  selectedLesson
                    ? h(
                        React.Fragment,
                        null,
                        h(
                          "div",
                          { className: "dph-detailHead" },
                          h(
                            "div",
                            null,
                            h("h4", { style: { margin: "0 0 4px" } }, selectedLesson.title),
                            selectedLesson.outline
                              ? h("p", { className: "dph-actionText", style: { margin: 0 } }, selectedLesson.outline)
                              : null,
                            selectedLesson.requiresNames?.length
                              ? h("div", { className: "dph-detailHint" }, `先修：${selectedLesson.requiresNames.join(" / ")}`)
                              : null,
                          ),
                          h(
                            "div",
                            { className: "dph-detailMeta" },
                            h("span", null, `学习点 ${learnedIndices.size}/${selectedLesson.points.length}`),
                          ),
                        ),
                        h(
                          "div",
                          { className: "dph-sectionTitle" },
                          h("span", null, "学习点"),
                          h("span", null, `${learnedIndices.size} 已学`),
                        ),
                        ...selectedLesson.points.map((point, index) => {
                          const pointRef = selectedLesson.pointRefs?.[index] || null;
                          const refDoc = pointRef ? materialDocsById.get(pointRef.docId) : null;
                          const isActivePoint = activePoint === index + 1;
                          return h(
                            "div",
                            {
                              key: index,
                              className: `dph-rubricItem${isActivePoint ? " is-active" : ""}`,
                            },
                            h(
                              "div",
                              { className: "dph-pointMain" },
                              pointRef
                                ? h(
                                    "button",
                                    {
                                      type: "button",
                                      className: "dph-pointLink",
                                      title: "打开资料中的对应章节",
                                      onClick: () => openPointRef(index + 1),
                                    },
                                    h(
                                      "h3",
                                      { className: "dph-pointTitle" },
                                      `${String(index + 1).padStart(2, "0")} · ${point}`,
                                    ),
                                    h(
                                      "span",
                                      { className: "dph-pointRef" },
                                      `📖 ${refDoc?.title || pointRef.docId}${
                                        pointRef.section ? ` · ${pointRef.section}` : ""
                                      }${pointRef.page ? ` · p.${pointRef.page}` : ""}`,
                                    ),
                                  )
                                : h(
                                    "h3",
                                    null,
                                    `${String(index + 1).padStart(2, "0")} · ${point}`,
                                  ),
                            ),
                            h(
                              "button",
                              {
                                type: "button",
                                className: `dph-badge dph-pointBtn${learnedIndices.has(index + 1) ? " is-done" : ""}`,
                                disabled: pendingPoint !== null,
                                onClick: () => togglePoint(index + 1),
                              },
                              pendingPoint === index + 1
                                ? "保存中…"
                                : learnedIndices.has(index + 1)
                                  ? "已学"
                                  : "待学",
                            ),
                          );
                        }),
                        (selectedLesson.questions || []).length
                          ? h(
                              React.Fragment,
                              null,
                              h(
                                "div",
                                { className: "dph-sectionTitle", style: { marginTop: 14 } },
                                h("span", null, "练习"),
                                h("span", null, `${selectedLesson.questions.length} 题`),
                              ),
                              ...(selectedLesson.questions || []).map((question) =>
                                h(
                                  "div",
                                  { key: question.id, className: "dph-question" },
                                  h(
                                    "div",
                                    { className: "dph-questionHead" },
                                    h("h4", null, question.title || question.id),
                                    question.level
                                      ? h("span", { className: "dph-badge" }, question.level)
                                      : null,
                                  ),
                                  h(RichText, { text: question.prompt }),
                                  question.answer
                                    ? h(
                                        "details",
                                        { className: "dph-detailsBox" },
                                        h("summary", null, "显示参考答案"),
                                        h(RichText, { text: question.answer, variant: "compact" }),
                                      )
                                    : null,
                                ),
                              ),
                            )
                          : null,
                      )
                    : h("div", { className: "dph-detailHint" }, "本模块暂无小节"),
                ),
                h(
                  "div",
                  { className: "dph-graphNodeSide" },
                  h(
                    "div",
                    { className: "dph-sectionTitle" },
                    h("span", null, "本章资料"),
                    h("span", null, `${stageMaterials.length} 份`),
                  ),
                  h(StageMaterials, {
                    key: selectedNode.id,
                    subject,
                    docs: stageMaterials,
                    focus: materialFocus,
                  }),
                ),
              ),
              studyPlan
                ? h(
                    "details",
                    { className: "dph-detailsBox" },
                    h("summary", null, "今日计划与 AI 教练"),
                    studyPlan.todayPlan?.topics?.length
                      ? h(
                          "div",
                          { className: "dph-detailHint", style: { marginBottom: 8 } },
                          `今日：${studyPlan.todayPlan.topics
                            .map((topic) => `${topic.topic} × ${topic.count}`)
                            .join("，")}`,
                        )
                      : null,
                    studyPlan.adjustments?.length
                      ? h(
                          "ul",
                          { className: "dph-rubric" },
                          ...studyPlan.adjustments.slice(0, 4).map((line, index) =>
                            h("li", { key: index }, line),
                          ),
                        )
                      : null,
                    coachError ? h("div", { className: "dph-error" }, coachError) : null,
                    coachPlan?.plan?.summary
                      ? h("div", { style: { marginTop: 8 } }, h(RichText, { text: coachPlan.plan.summary }))
                      : null,
                    h(
                      "button",
                      {
                        type: "button",
                        className: "dph-btn",
                        disabled: coachLoading,
                        onClick: () => loadCoach(true),
                      },
                      coachLoading ? "评估中…" : "让 AI 教练重新评估",
                    ),
                  )
                : null,
            )
          : null,
      );
    }

    function PracticeHub({ onBack, onOpenLearning }) {
      const [tab, setTab] = useState("algo");
      const [refreshTick, setRefreshTick] = useState(0);
      const [refreshing, setRefreshing] = useState(false);
      const [lastRefresh, setLastRefresh] = useState("");
      const triggerRefresh = () => {
        if (refreshing) return;
        clearApiCache();
        setRefreshing(true);
        setRefreshTick((n) => n + 1);
        window.setTimeout(() => {
          setRefreshing(false);
          setLastRefresh(
            new Date().toLocaleTimeString("zh-CN", { hour12: false }),
          );
        }, 600);
      };
      const tabs = [
        { id: "algo", label: "算法训练", count: "18,352" },
        { id: "cuda", label: "CUDA 算子", count: "519" },
        { id: "proof", label: "数学", count: "5 模块" },
        { id: "system", label: "系统设计", count: "10 模块" },
        { id: "progress", label: "进度" },
      ];
      return h(
        "div",
        { className: "dph-panel", "data-panel": PANEL_ID },
        h(
          "header",
          { className: "dph-top" },
          h(
            "div",
            { className: "dph-title" },
            h("div", { className: "dph-kicker" }, "LEARNING HUB"),
            h("h1", null, "学习中心"),
          ),
          h(
            "div",
            { className: "dph-topActions" },
            lastRefresh
              ? h(
                  "span",
                  { className: "dph-detailHint" },
                  `已刷新 ${lastRefresh}`,
                )
              : null,
            h(
              "button",
              {
                type: "button",
                className: "dph-btn",
                disabled: refreshing,
                onClick: triggerRefresh,
              },
              refreshing ? "刷新中…" : "刷新",
            ),
            h(
              "button",
              {
                type: "button",
                className: "dph-btn",
                onClick: onOpenLearning,
              },
              "讲义 / 验收室",
            ),
            h(
              "button",
              { type: "button", className: "dph-btn ghost", onClick: onBack },
              "返回对话",
            ),
          ),
        ),
        h(
          "nav",
          { className: "dph-tabs", role: "tablist" },
          ...tabs.map((item) =>
            h(
              "button",
              {
                key: item.id,
                type: "button",
                role: "tab",
                "aria-selected": tab === item.id ? "true" : "false",
                className: `dph-tab${tab === item.id ? " is-active" : ""}`,
                onClick: () => setTab(item.id),
              },
              item.label,
              item.count ? h("span", { className: "dph-tabCount" }, item.count) : null,
            ),
          ),
        ),
        h(
          "main",
          { className: "dph-body" },
          tab === "algo"
            ? h(AlgoView, { refreshTick })
            : tab === "cuda"
              ? h(CudaView, { refreshTick })
              : tab === "proof"
                ? h(GraphSubjectView, { subject: "math", refreshTick })
                : tab === "system"
                  ? h(GraphSubjectView, { subject: "system", refreshTick })
                  : h(ProgressView, {
                      refreshTick,
                      onOpenLearning,
                      onOpenTab: setTab,
                    }),
        ),
      );
    }

    function pluginFace() {
      return {
        inject: ["slots", "layout"],
        apply(ctx) {
          ctx.effect(() => injectStyles(), "dsh-practice-hub: styles");
          ctx.slots.inject("main", () =>
            ctx.slots.register(
              {
                name: "main",
                key: PANEL_ID,
                inject: () => ({
                  onBack: () => {
                    try {
                      ctx.layout.selectPanel(null);
                    } catch {
                      /* layout may already be on conversation */
                    }
                  },
                  onOpenLearning: () => {
                    try {
                      ctx.layout.selectPanel("dsh-learning-coach");
                    } catch {
                      /* fallback: sidebar remains available */
                    }
                  },
                }),
              },
              PracticeHub,
            ),
          );
          ctx.slots.inject("sidebar.panellist", () =>
            ctx.slots.register(
              {
                name: "sidebar.panellist",
                id: PANEL_ID,
                order: 1,
                label: () => "学习中心",
              },
              PracticeIcon,
            ),
          );
        },
      };
    }

    return pluginFace();
  },
});
