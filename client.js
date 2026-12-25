/**
 * Practice Hub client panel.
 *
 * A practice hub for the algorithm roadmap, the configured CUDA lab,
 * and the system design learning tracks (including AI Infra).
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
@font-face{font-family:"JetBrains Mono";src:url("/dsh-practice-hub/fonts/jetbrains-mono-400.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"Fira Code";src:url("/dsh-practice-hub/fonts/fira-code-400.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"Cascadia Code";src:url("/dsh-practice-hub/fonts/cascadia-code-400.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"Source Code Pro";src:url("/dsh-practice-hub/fonts/source-code-pro-400.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"IBM Plex Mono";src:url("/dsh-practice-hub/fonts/ibm-plex-mono-400.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"Roboto Mono";src:url("/dsh-practice-hub/fonts/roboto-mono-400.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"Inconsolata";src:url("/dsh-practice-hub/fonts/inconsolata-400.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"Ubuntu Mono";src:url("/dsh-practice-hub/fonts/ubuntu-mono-400.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}
.dph-panel{
  height:100%;min-height:0;display:flex;flex-direction:column;
  --dph-accent:var(--dsw-alias-brand-primary);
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
.dph-title h1{margin:2px 0 0;font-size:20px;font-weight:500;line-height:28px}
.dph-sub{margin:4px 0 0;font-size:12px;color:var(--dsw-alias-label-secondary)}
.dph-topActions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dph-login{box-sizing:border-box;width:min(420px,94vw);max-height:90vh;padding:22px;border-radius:16px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:inherit;box-shadow:var(--dph-shadow);margin:auto}
.dph-login::backdrop{background:#0006}
.dph-login h2{margin:0;font-size:17px;font-weight:600}
.dph-login p{line-height:1.65;margin:10px 0;color:var(--dsw-alias-label-secondary)}
.dph-login form,.dph-login label{display:flex;flex-direction:column;gap:9px}
.dph-login label{gap:4px}
.dph-login input,.dph-login code{display:block;box-sizing:border-box;width:100%;min-width:0;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:inherit;padding:8px 10px;border-radius:8px;font-size:13px}
.dph-login code{overflow-wrap:anywhere;user-select:all;margin-bottom:10px}
.dph-login .dph-captcha{flex-wrap:nowrap}
.dph-login .dph-captcha img{max-width:126px;max-height:46px}
.dph-login footer{display:flex;justify-content:flex-end;gap:8px;margin-top:16px;flex-wrap:wrap}
.dph-verify{width:min(390px,94vw);padding:22px 22px 18px}
.dph-verify h2{font-size:16px}
.dph-verifyLead{font-size:13px;margin:8px 0 14px}
.dph-captchaBox{min-height:240px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:12px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-base)}
.dph-captchaMount{display:flex;justify-content:center;width:100%}
.dph-verifyState{font-size:12px;color:var(--dsw-alias-label-secondary)}
.dph-verifyError{display:flex;flex-direction:column;align-items:center;gap:10px;font-size:12.5px;color:var(--dsw-alias-label-secondary);text-align:center}
.dph-verify footer{margin-top:12px}
.dph-btn{appearance:none;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border-radius:8px;padding:5px 10px;font:inherit;font-size:12px;line-height:18px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.dph-btn:hover{border-color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dph-btn:disabled{opacity:.55;cursor:default}
.dph-btn.primary{border-color:transparent;background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-inverted)}
.dph-btn.primary:hover{border-color:transparent;background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-inverted);opacity:.86}
.dph-btn.ghost{background:transparent;border-color:transparent}
.dph-btn.ghost:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dph-tabs{flex:none;display:flex;container-type:inline-size;overflow-x:auto;gap:2px;padding:0 24px;border-bottom:1px solid var(--dsw-alias-border-l2);background:transparent}
@container(max-width:590px){.dph-tabs .dph-tabCount{display:none}.dph-tabs .dph-tab{padding-inline:clamp(5px,2cqi,10px)}}
.dph-tab{white-space:nowrap;flex:none;appearance:none;border:0;border-bottom:2px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);padding:9px 12px 10px;font:inherit;font-size:13px;font-weight:500;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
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
.dph-editorPane{padding:0;display:flex;flex-direction:column;overflow:hidden;position:relative;--dph-ed-font:ui-monospace,SFMono-Regular,Consolas,"SF Mono",monospace;--dph-ed-size:13px}
.dph-editorTop{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:10px 13px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.dph-editorTitle{font-size:12.5px;font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dph-editorSub{font-size:11px;color:var(--dsw-alias-label-tertiary);margin-top:2px}
.dph-editorActs{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.dph-editorHost{flex:1;min-height:0;overflow:hidden;background:var(--dph-ed-bg,var(--dsw-alias-bg-layer-1))}
.dph-editorWrap{flex:1;min-height:0;position:relative;display:flex;flex-direction:column}
.dph-editorOverlay{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:20px;background:var(--dph-ed-bg,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-secondary);font-size:12.5px;text-align:center;z-index:2}
.dph-editorHost .cm-editor{height:100%;font-size:var(--dph-ed-size,13px);background:var(--dph-ed-bg,var(--dsw-alias-bg-layer-1));color:var(--dph-ed-text,var(--dsw-alias-label-primary))}
.dph-editorHost .cm-scroller{overflow:auto;font-family:var(--dph-ed-font,ui-monospace,SFMono-Regular,Consolas,"SF Mono",monospace);line-height:1.55}
.dph-editorHost .cm-gutters{background:var(--dph-ed-gutter-bg,var(--dsw-alias-bg-layer-2));color:var(--dph-ed-gutter-text,var(--dsw-alias-label-tertiary));border-right:1px solid var(--dph-ed-border,var(--dsw-alias-border-l1))}
.dph-editorHost .cm-activeLine{background:var(--dph-ed-active,color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent))}
.dph-editorHost .cm-activeLineGutter{background:var(--dph-ed-active-gutter,color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent))}
.dph-editorHost .cm-selectionBackground,.dph-editorHost .cm-focused .cm-selectionBackground{background:var(--dph-ed-selection,color-mix(in srgb,var(--dsw-alias-brand-primary) 28%,transparent))!important}
.dph-editorHost .cm-cursor{border-left-color:var(--dph-ed-cursor,var(--dsw-alias-label-primary))}
.dph-editorHost .cm-tooltip{background:var(--dph-ed-bg,var(--dsw-alias-bg-layer-1));color:var(--dph-ed-text,var(--dsw-alias-label-primary));border:1px solid var(--dph-ed-border,var(--dsw-alias-border-l2))}
.dph-editorHost .cm-tooltip-autocomplete>ul>li[aria-selected]{background:var(--dph-ed-selection,var(--dsw-alias-interactive-bg-hover));color:var(--dph-ed-text,var(--dsw-alias-label-primary))}
.dph-editorStatus{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 12px;border-top:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);font-size:11px;color:var(--dsw-alias-label-secondary)}
.dph-editorPane[data-scheme="one-dark"]{--dph-ed-bg:#282c34;--dph-ed-text:#abb2bf;--dph-ed-gutter-bg:#21252b;--dph-ed-gutter-text:#636d83;--dph-ed-active:#323842;--dph-ed-active-gutter:#2c313a;--dph-ed-selection:#3e4451;--dph-ed-border:#181a1f;--dph-ed-cursor:#61afef;--dph-code-keyword:#c678dd;--dph-code-type:#e5c07b;--dph-code-string:#98c379;--dph-code-number:#d19a66;--dph-code-comment:#5c6370;--dph-code-func:#61afef;--dph-code-var:#abb2bf;--dph-code-op:#56b6c2}
.dph-editorPane[data-scheme="github-dark"]{--dph-ed-bg:#0d1117;--dph-ed-text:#c9d1d9;--dph-ed-gutter-bg:#161b22;--dph-ed-gutter-text:#8b949e;--dph-ed-active:#161b22;--dph-ed-active-gutter:#161b22;--dph-ed-selection:#264f78;--dph-ed-border:#30363d;--dph-ed-cursor:#c9d1d9;--dph-code-keyword:#ff7b72;--dph-code-type:#79c0ff;--dph-code-string:#a5d6ff;--dph-code-number:#79c0ff;--dph-code-comment:#8b949e;--dph-code-func:#d2a8ff;--dph-code-var:#c9d1d9;--dph-code-op:#c9d1d9}
.dph-editorPane[data-scheme="monokai"]{--dph-ed-bg:#272822;--dph-ed-text:#f8f8f2;--dph-ed-gutter-bg:#1e1f1c;--dph-ed-gutter-text:#75715e;--dph-ed-active:#3e3d32;--dph-ed-active-gutter:#35362e;--dph-ed-selection:#49483e;--dph-ed-border:#1e1f1c;--dph-ed-cursor:#f8f8f2;--dph-code-keyword:#f92672;--dph-code-type:#66d9ef;--dph-code-string:#e6db74;--dph-code-number:#ae81ff;--dph-code-comment:#75715e;--dph-code-func:#a6e22e;--dph-code-var:#f8f8f2;--dph-code-op:#f92672}
.dph-editorPane[data-scheme="github-light"]{--dph-ed-bg:#ffffff;--dph-ed-text:#24292f;--dph-ed-gutter-bg:#f6f8fa;--dph-ed-gutter-text:#8c959f;--dph-ed-active:#f6f8fa;--dph-ed-active-gutter:#eaeef2;--dph-ed-selection:#b6d7ff;--dph-ed-border:#d0d7de;--dph-ed-cursor:#0969da;--dph-code-keyword:#cf222e;--dph-code-type:#0550ae;--dph-code-string:#0a3069;--dph-code-number:#0550ae;--dph-code-comment:#6e7781;--dph-code-func:#8250df;--dph-code-var:#24292f;--dph-code-op:#24292f}
.dph-editorPane[data-scheme="solarized-light"]{--dph-ed-bg:#fdf6e3;--dph-ed-text:#657b83;--dph-ed-gutter-bg:#eee8d5;--dph-ed-gutter-text:#93a1a1;--dph-ed-active:#eee8d5;--dph-ed-active-gutter:#e7e1ce;--dph-ed-selection:#d3cbb7;--dph-ed-border:#ded8c4;--dph-ed-cursor:#586e75;--dph-code-keyword:#859900;--dph-code-type:#b58900;--dph-code-string:#2aa198;--dph-code-number:#d33682;--dph-code-comment:#93a1a1;--dph-code-func:#268bd2;--dph-code-var:#657b83;--dph-code-op:#586e75}
.dph-editorAppearanceWrap{position:relative}
.dph-editorAppearance{position:absolute;top:calc(100% + 8px);right:0;z-index:8;width:250px;padding:12px;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-1);box-shadow:var(--dph-shadow);display:flex;flex-direction:column;gap:10px;color:var(--dsw-alias-label-primary)}
.dph-editorAppearance label{display:flex;flex-direction:column;gap:5px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.dph-editorAppearance select,.dph-editorAppearance input[type="range"]{width:100%}
.dph-editorAppearance select{box-sizing:border-box;padding:5px 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:7px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit}
.dph-editorAppearance input[type="range"]{accent-color:var(--dsw-alias-brand-primary);margin:4px 0}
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
button.dph-graphNode{color:inherit;font:inherit;cursor:pointer;text-align:left}
button.dph-graphNode:hover{border-color:var(--dph-accent)}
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
.dph-editorOutput.is-review{max-height:340px;gap:10px}
.dph-reviewSummary{margin:0;font-size:13px;line-height:1.65;color:var(--dsw-alias-label-primary);font-weight:600}
.dph-reviewSection{margin:2px 0 0;font-size:11px;font-weight:600;letter-spacing:.05em;color:var(--dsw-alias-label-tertiary)}
.dph-editorOutput .dph-markdown.dph-reviewText{flex:none;padding:0;border:0;border-radius:0;background:transparent;overflow:visible;font-size:12.5px;line-height:1.7}
.dph-reviewText>:first-child{margin-top:0}
.dph-reviewText>:last-child{margin-bottom:0}
.dph-editorOutput .dph-reviewText h1,.dph-editorOutput .dph-reviewText h2,.dph-editorOutput .dph-reviewText h3{font-size:13px!important;font-weight:600;margin:12px 0 6px;line-height:1.5;letter-spacing:0}
.dph-editorOutput .dph-reviewText p{margin:0 0 8px}
.dph-editorOutput .dph-reviewText ul,.dph-editorOutput .dph-reviewText ol{margin:4px 0 8px;padding-left:20px}
.dph-editorOutput .dph-reviewText code,.dph-reviewIssues code{font:12px/1.5 ui-monospace,SFMono-Regular,Consolas,"SF Mono",monospace;padding:1px 4px;border-radius:4px;background:var(--dsw-alias-bg-layer-1)}
.dph-editorOutput .dph-reviewText pre{margin:8px 0;padding:10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);overflow:auto;font-size:12px;line-height:1.55}
.dph-reviewIssues{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;font-size:12px;line-height:1.65;color:var(--dsw-alias-label-secondary)}
.dph-reviewIssues li{position:relative;padding-left:16px}
.dph-reviewIssues li::before{content:"";position:absolute;left:2px;top:.65em;width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-brand-primary)}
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
.dph-body:has(>.dph-course){padding:0;overflow:hidden}
.dph-course{container-type:inline-size;height:100%;min-width:0;--line:var(--dsw-alias-border-l1);--muted:var(--dsw-alias-label-secondary);--tint:var(--dsw-alias-interactive-bg-active)}
.dph-course *{box-sizing:border-box}
.dph-workbook{display:grid;grid-template-columns:clamp(268px,25%,354px) minmax(0,1fr);height:100%;overflow:hidden}
.dph-outline,.dph-page{min-width:0;overflow:auto;overscroll-behavior:contain}
.dph-outline{border-right:1px solid var(--line);background:var(--dsw-alias-bg-layer-1);padding:0 12px 16px;scroll-padding-top:114px}
.dph-outlineTop{position:sticky;top:0;padding:16px 6px 12px;background:var(--dsw-alias-bg-layer-1);border-bottom:1px solid var(--line);z-index:1}
.dph-search{width:100%;margin-top:10px;padding:7px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-base);font:inherit;color:inherit}
.dph-course :focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color);outline-offset:1px}
.dph-outline .dph-hit{display:block;width:100%;padding:10px 8px;border-bottom:1px solid var(--line)}
.dph-hit small,.dph-groupLabel{display:block;color:var(--muted);font-weight:400}
.dph-groupLabel{padding:10px 8px 4px;font-size:12px}
.dph-catalog{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.dph-catalog select{flex:1 1 260px;min-width:0;text-overflow:ellipsis}
.dph-course .dph-bar{height:3px;background:var(--dsw-alias-border-l1)}
.dph-course .dph-barFill{background:var(--dsw-alias-brand-primary)}
.dph-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.dph-between{justify-content:space-between}
.dph-course small{color:var(--muted);font:inherit;font-size:11.5px;line-height:1.55}
.dph-course button{overflow-wrap:anywhere}
.dph-course summary{cursor:pointer}
.dph-outline summary{padding:12px 6px 8px;font-weight:600}
.dph-outline summary small{float:right;font-weight:400}
.dph-choice{appearance:none;border:none;border-radius:7px;color:inherit;background:none;font:inherit;font-size:12.5px;padding:8px 10px;line-height:1.55;text-align:left;cursor:pointer}
.dph-choice:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dph-choice[aria-current=true]{background:var(--tint);color:var(--dsw-alias-label-primary);font-weight:600}
.dph-steps .dph-choice[aria-current=true] small{color:var(--dsw-alias-brand-primary)}
.dph-outline .dph-choice{width:100%;display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.dph-outline small{flex:none;font-variant-numeric:tabular-nums}
.dph-steps{border-left:1px solid var(--line);margin:4px 0 6px 12px;padding-left:7px}
.dph-steps .dph-choice{justify-content:flex-start;font-size:12px;padding:6px 8px}
.dph-steps .dph-choice small{min-width:17px}
.dph-page{display:flex;flex-direction:column;overflow:hidden}
.dph-readerTop{flex:none;padding:12px 20px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.dph-readerTop .dph-choice{padding:5px 9px;color:var(--muted)}
.dph-readerTop .dph-choice[aria-current=true]{color:var(--dsw-alias-label-primary)}
.dph-readerTop .dph-row{gap:2px}
.dph-read{min-height:0;overflow:auto;padding:clamp(16px,3cqw,40px);overflow-wrap:anywhere;flex:1}
.dph-sheet{max-width:800px;margin:0 auto;line-height:1.8;font-size:15px}
.dph-sheet h2{font-size:clamp(18px,1.8cqw,22px);font-weight:600;margin:6px 0 18px;line-height:1.45}
.dph-sheet .katex-display{overflow-x:auto;overflow-y:hidden;padding:4px 0}
.dph-sheet h3{font-size:16px;margin:0 0 9px}
.dph-sheet .dph-markdown{font-size:inherit;line-height:inherit;padding:0;border:0;background:none;overflow-x:auto}
.dph-sheet .dph-markdown p{line-height:inherit}
.dph-check .dph-write{display:block;margin:12px 0}
.dph-sheet img,.dph-sheet select{max-width:100%}
.dph-sheet pre,.dph-sheet table{display:block;overflow:auto;max-width:100%}
.dph-sheet .dph-study{font-size:13px;margin:0}
.dph-sheet .dph-studyRow .dph-btn{white-space:normal}
.dph-check{border-top:1px solid var(--line);margin:24px 0 12px;padding:18px 0 0;font-size:14px}
.dph-check summary{font-size:13px;font-weight:600;color:var(--dph-accent);margin:10px 0 4px}
.dph-write{width:100%;min-height:84px;resize:vertical;padding:10px 12px;color:inherit;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--line);border-radius:8px;font:inherit;line-height:1.6}
.dph-sheet .dph-choice{color:var(--dph-accent);padding:4px 7px;white-space:normal}
.dph-sheet footer{margin-top:24px;padding:16px 0;border-top:1px solid var(--line)}
.dph-source{width:100%;height:max(350px,55vh);border:0;margin-top:10px}
.dph-sheet:has(.dph-source){max-width:none}
.dph-body:has(>.dph-subject){padding:0;overflow:hidden}
.dph-subject{height:100%;display:flex;flex-direction:column}
.dph-subject .dph-course{flex:1;min-height:0}
.dph-mode{display:flex;align-items:center;gap:4px;padding:6px 16px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.dph-mode .dph-choice{padding:5px 12px}
.dph-codeActions{display:flex;align-items:center;flex-wrap:wrap;gap:5px}
.dph-codeActions .dph-btn{font-size:12px;padding:5px 8px}
.dph-studio{display:flex;flex-direction:column;flex:1;min-height:0;min-width:0;container-type:inline-size;--studio-line:var(--dsw-alias-border-l2,#dfe4eb);--studio-blue:#3166ce;--studio-hint:var(--dsw-alias-label-secondary,#5d6a7a)}
.dph-studioNav{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 14px;border-bottom:1px solid var(--studio-line)}
.dph-studioNav select{max-width:min(35%,280px);text-overflow:ellipsis}
.dph-studioNav small{color:var(--studio-hint)}
.dph-studioNav progress{accent-color:var(--studio-blue);height:5px;width:70px}
.dph-designCalc{padding:12px 24px 36px;overflow:auto;font-size:13px}
.dph-studio[data-browse] > :is(.dph-studioNav,.dph-ide,.dph-designCalc){display:none}
.dph-labDirectory{--accent:light-dark(#245bc4,#93baff);--wash:color-mix(in srgb,var(--studio-blue) 9%,transparent);--quiet:color-mix(in srgb,var(--studio-hint) 5%,transparent);flex:1;min-height:0;display:grid;grid-template-rows:auto minmax(0,1fr);grid-template-columns:226px minmax(0,1fr);font-size:13px;line-height:1.5;overflow:hidden}
.dph-dirHead{grid-column:1/-1;display:flex;align-items:center;gap:16px;padding:14px 20px;border-bottom:1px solid var(--studio-line)}
.dph-dirHead strong,.dph-dirTitle{font-size:17px;font-weight:650;line-height:1.4}
.dph-dirHead input{margin-right:auto;width:min(32%,320px);height:32px;flex:none;min-width:0}
.dph-dirHead a{color:var(--studio-hint);font-size:12px;text-decoration:none}
.dph-dirHead a:hover{text-decoration:underline}
.dph-dirHead select{display:none}
.dph-dirNav,.dph-dirBody{overflow:auto;min-width:0;overscroll-behavior:contain}
.dph-dirNav{padding:14px 10px;border-right:1px solid var(--studio-line);background:color-mix(in srgb,var(--studio-hint) 3%,transparent)}
.dph-dirNav button,.dph-dirRow{appearance:none;display:flex;gap:10px;align-items:center;font:inherit;color:inherit;background:transparent;border:0;border-radius:8px;cursor:pointer;width:100%;text-align:left}
.dph-dirNav button{padding:9px 12px;margin-bottom:4px;justify-content:space-between}
.dph-dirNav strong,.dph-dirNav small{display:block}
.dph-dirNav strong{font-weight:600}
.dph-dirNav button:hover,.dph-dirRow:hover{background:var(--quiet)}
.dph-dirNav button[aria-pressed=true],.dph-dirRow[aria-current=true]{background:var(--wash);color:var(--accent)}
.dph-dirNav button[aria-pressed=true] small{color:inherit}
.dph-dirBody{padding:20px 24px 40px}
.dph-dirBody>section+section{margin-top:24px}
.dph-dirIntro{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:6px}
.dph-dirIntro span,.dph-dirSummary{color:var(--studio-hint);font-size:12px}
.dph-dirIntro progress{width:80px;height:6px;accent-color:var(--studio-blue);margin-left:10px;vertical-align:middle}
.dph-dirStage{display:flex;align-items:center;gap:10px;margin:20px 0 6px;font-size:12px;font-weight:600;color:var(--studio-hint)}
.dph-dirStage:after{content:"";flex:1;border-bottom:1px solid var(--studio-line)}
.dph-dirRow{min-height:39px;padding:8px 12px;font-variant-numeric:tabular-nums}
.dph-dirRow .dph-dirNumber{width:36px;flex:none;color:var(--studio-hint);font-size:12px}
.dph-dirRow .dph-dirName{flex:1;min-width:0}
.dph-dirRow[aria-current=true] .dph-dirName{font-weight:600}
.dph-dirRow[data-review=true]{color:var(--studio-hint);font-size:12px}
.dph-dirRow em{font-style:normal;color:var(--accent);font-size:12px}
.dph-dirRow::after{content:"›";font-size:16px;line-height:16px;color:var(--studio-hint)}
.dph-dirRow:hover::after{color:var(--accent)}
.dph-dirRow[data-passed=true] small{color:light-dark(#147452,#67d6b0)}
.dph-dirRow[data-due=true] small{color:light-dark(#985207,#ffc26b)}
.dph-dirEmpty{margin:42px auto;text-align:center}
@container(max-width:700px){
 .dph-labDirectory{grid-template-columns:minmax(0,1fr)}
 .dph-dirHead{flex-wrap:wrap;gap:10px;padding:10px 12px}
 .dph-dirHead strong{font-size:15px;margin-right:auto}
 .dph-dirHead input{order:2;width:100%;flex:1 1 100%}
 .dph-dirHead select{display:block;order:3;max-width:100%;width:100%}
 .dph-dirNav,.dph-dirIntro progress{display:none}
 .dph-dirBody{padding:14px 12px 32px}
 .dph-dirIntro{gap:4px 12px}
 .dph-dirTitle{font-size:15px}
 .dph-dirRow{padding:9px 6px;gap:6px}
 .dph-dirRow .dph-dirNumber{width:30px}
}
.dph-ide.dph-editorPane{--idebg:var(--dsw-alias-bg-layer-1,#fff);--idefg:var(--dsw-alias-label-primary,#1e2531);--soft:var(--dsw-alias-bg-layer-2,#f5f7fa);--edge:var(--studio-line);--hint:var(--studio-hint);--blue:var(--studio-blue);flex:1;min-height:0;min-width:0;background:var(--idebg);color:var(--idefg);display:grid;grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden;line-height:1.55;font-size:13px}
.dph-ide[data-scheme="theme"]{--dph-code-keyword:#8650bd;--dph-code-type:#177975;--dph-code-string:#11855a;--dph-code-number:#b4511d;--dph-code-comment:#737f94;--dph-code-func:#3166ce;--dph-code-var:var(--idefg);--dph-code-op:var(--idefg)}
.dph-ide .dph-ideFiles{padding:8px;background:color-mix(in srgb,var(--blue) 3%,var(--idebg))}
.dph-ideSide .dph-btn.primary,.dph-ideBar .dph-btn.primary{background:var(--blue);color:white}
.dph-ide .dph-ideTabs{background:var(--dph-ed-gutter-bg,var(--soft));color:var(--dph-ed-gutter-text,var(--hint))}
.dph-ide .dph-ideTabs button[aria-current=true]{background:var(--dph-ed-bg,var(--idebg));color:var(--dph-ed-text,var(--idefg));border-top-color:var(--dph-code-func,var(--blue))}
.dph-ide .dph-editorHost .cm-editor{font-size:var(--dph-ed-size)}
.dph-ide .dph-editorAppearance{max-width:70vw;right:0;z-index:15}
.dph-ide .dph-ideTools .dph-btn.primary{background:var(--blue);color:white}
.dph-ide .dph-ideSide h4{margin:2px 0 8px;font-size:13px}
.dph-ideIntro{background:color-mix(in srgb,var(--blue) 5%,var(--idebg));padding:12px;border-radius:9px}
.dph-ide .dph-ideSide a{color:var(--blue);font-size:12px}
.dph-ide .dph-ideSide .dph-codeActions{margin:10px 0}
.dph-ide .dph-ideSide .dph-codeActions button{padding:5px 7px;flex:1}
.dph-ide .dph-ideMain .dph-ideBlank{position:absolute;inset:12% 8%;line-height:1.9;overflow:auto}
.dph-ide .dph-ideBlank pre{white-space:pre-wrap;overflow-wrap:anywhere}
.dph-ide .dph-ideFiles button{font:12px/1.55 var(--dph-ed-font)}
.dph-ide .dph-ideFiles button[aria-current=true]{font-weight:600}
@container(max-width:800px){.dph-studioNav progress,.dph-studioNav small{display:none}.dph-studioNav select{max-width:45%}}
.dph-ideBar,.dph-ideTools,.dph-ideStatus{display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 14px;border-bottom:1px solid var(--edge)}
.dph-ideStatus{border:0;border-top:1px solid var(--edge);font-size:12px;color:var(--hint);padding:6px 14px}
.dph-ide .dph-btn{margin:0;white-space:nowrap}
.dph-ideBar strong{font-size:15px}
.dph-ide small,.dph-ideHint{font-size:12px;color:var(--hint);overflow-wrap:anywhere}
.dph-ideBody{display:grid;grid-template-columns:clamp(150px,17%,215px) minmax(0,1fr) minmax(290px,26%);min-height:0}
.dph-ideFiles,.dph-ideSide{overflow:auto;min-width:0;padding:10px;border-right:1px solid var(--edge);background:var(--soft)}
.dph-ideSide{border:0;border-left:1px solid var(--edge);background:var(--idebg);padding:14px;overflow-wrap:anywhere}
.dph-ideFiles small{display:block;padding:9px 7px 5px;font-weight:600}
.dph-ideFiles button,.dph-ideTabs button{border:0;background:none;color:inherit;font:inherit;font-size:12px;text-align:left;cursor:pointer}
.dph-ideFiles button{display:block;width:100%;padding:6px 8px;border-radius:6px;overflow-wrap:anywhere}
.dph-ideFiles button[aria-current=true],.dph-ideFiles button:hover{background:color-mix(in srgb,var(--blue) 11%,transparent);color:var(--blue)}
.dph-ideMain{display:flex;min-height:0;min-width:0;flex-direction:column}
.dph-ideTabs{display:flex;flex-shrink:0;overflow:auto;border-bottom:1px solid var(--edge);background:var(--soft)}
.dph-ideTabs button{padding:9px 12px;white-space:nowrap;border-right:1px solid var(--edge);border-top:2px solid transparent}
.dph-ideTabs button[aria-current=true]{background:var(--idebg);border-top-color:var(--blue)}
.dph-ide .dph-editorHost{display:block;min-height:0;position:relative;flex:1;overflow:hidden}
.dph-ide .cm-editor{position:absolute;inset:0;height:100%;font-size:13px;text-align:left}
.dph-ide .cm-editor .cm-content{padding:10px 0}
.dph-ide .cm-editor .cm-line{padding:0 8px;overflow-wrap:normal}
.dph-ideSide p{margin:8px 0;line-height:1.65}
.dph-ideSide textarea{box-sizing:border-box;display:block;width:100%;margin:10px 0;resize:vertical;padding:9px;font:inherit;border:1px solid var(--edge);border-radius:7px;background:var(--idebg);color:inherit}
.dph-ideSide details{margin:12px 0 0;padding:10px;border:1px solid var(--edge);border-radius:8px}
.dph-ideSide summary{cursor:pointer;font-weight:600}
.dph-ideSide pre{font:12px/1.55 monospace;white-space:pre-wrap;overflow-wrap:anywhere}
.dph-ideTools{border:0;border-top:1px solid var(--edge);font-size:12px}
.dph-ide .dph-ideStatus [role=alert]{color:#c45422}
.dph-ide.focus .dph-ideBody{grid-template-columns:minmax(0,1fr)}
.dph-ide.focus .dph-ideSide,.dph-ide.focus .dph-ideFiles{display:none}
@container(max-width:850px){
 .dph-ide{width:100%}
 .dph-ide .dph-ideBody{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) minmax(110px,28%)}
 .dph-ideFiles{display:flex;overflow:auto;white-space:nowrap;padding:2px}
 .dph-ideFiles button{width:auto}
 .dph-ide .dph-ideSide{border-top:1px solid var(--edge)}
 .dph-ide.focus .dph-ideBody{grid-template-rows:1fr}
 .dph-ideBar,.dph-ideTools{padding:6px 9px;gap:5px}
 .dph-ideBar small{display:none}
}
.dph-labs{overflow:auto;line-height:1.65}
.dph-labGrid{display:grid;grid-template-columns:272px minmax(0,1fr);height:100%;--ink:var(--dsw-alias-label-primary);--brand:var(--dph-accent,#2774d6)}
.dph-labGrid nav,.dph-labGrid article{overflow:auto;padding:20px;min-width:0}
.dph-labGrid nav{border-right:1px solid var(--line);padding:18px 12px}
.dph-labGrid progress{display:block;width:100%;height:6px;accent-color:var(--brand);margin:10px 0}
.dph-labGrid nav small{display:block;margin:18px 10px 5px}
.dph-labGrid nav button{display:flex;align-items:center;gap:10px;width:100%;margin:2px 0}
.dph-labGrid nav span,.dph-labGrid small,.dph-labHint,.dph-labRefs{color:var(--muted);font-size:12px;font-weight:400}
.dph-labGrid nav button:is(:hover,[aria-current=true]){background:var(--tint);color:var(--brand)}
.dph-labGrid b{margin-left:auto;color:var(--brand);font-size:11px}
.dph-labGrid article{padding:24px max(22px,calc((100% - 1040px)/2)) 60px;overflow-wrap:anywhere}
.dph-labGrid h2{font-size:23px;letter-spacing:-.5px;margin:10px 0}
.dph-labGrid p{margin:6px 0 14px}
.dph-labGrid h3{font-size:16px;border-top:1px solid var(--line);padding-top:18px;margin:18px 0 4px}
.dph-labGrid h3 small,.dph-labRefs a{margin-left:12px}
.dph-labRefs a{color:var(--brand);display:inline-block}
.dph-labGrid details,.dph-labReview{background:var(--dsw-alias-bg-layer-1);padding:13px 16px;border:1px solid var(--line);border-radius:10px;margin:14px 0}
.dph-labGrid summary{cursor:pointer;font-weight:550}
.dph-labGrid pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.65 "JetBrains Mono",monospace}
.dph-labGrid fieldset{border:0;padding:0;margin:0;min-width:0}
.dph-labGrid label strong{display:block;margin-bottom:4px;color:var(--ink)}
.dph-labGrid label{display:block;color:var(--muted);margin-bottom:16px}
.dph-labGrid textarea{display:block;width:100%;box-sizing:border-box;resize:vertical;font:inherit;color:var(--ink);background:transparent;padding:8px 10px;margin-top:6px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px}
.dph-labLine{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
.dph-labGrid .dph-btn{margin:3px;white-space:normal}
.dph-mode{flex-wrap:wrap}
.dph-labGrid .dph-brief,.dph-terminal,.dph-evidence{border:1px solid var(--line);border-radius:12px;padding:18px;margin:14px 0;background:var(--dsw-alias-bg-layer-1)}
.dph-labGrid .dph-brief{background:linear-gradient(115deg,var(--tint),transparent);border-left:3px solid var(--brand)}
.dph-labGrid .dph-brief b{margin:0;color:var(--ink);font-size:14px;font-variant-numeric:tabular-nums}
.dph-labGrid .dph-brief p{line-height:1.85;margin:10px 0 18px}
.dph-labGrid .dph-sliders,.dph-skills{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(205px,100%),1fr));gap:16px;margin:16px 0}
.dph-sliders input{width:100%;display:block;accent-color:var(--brand)}
.dph-sliders b{float:right}
.dph-budget{height:8px;border-radius:5px;background:var(--line);overflow:hidden;margin:8px 0}
.dph-budget>div{height:100%}
.dph-labGrid .dph-labRefs{margin:14px 0}
.dph-phases{display:flex;flex-wrap:wrap;gap:4px;border-bottom:1px solid var(--line);padding-bottom:8px;margin:10px 0 20px}
.dph-phases [aria-current=true]{background:var(--tint);color:var(--brand);font-weight:600}
.dph-labGrid fieldset{margin-top:14px}
.dph-saveLab{border-top:1px solid var(--line);padding-top:12px;margin-top:18px}
.dph-labGrid button:disabled{opacity:.55;cursor:default}
.dph-check{display:inline-block;margin:4px 12px 4px 0}
@container (max-width:790px){
 .dph-labGrid{display:block;height:auto}
 .dph-labGrid nav{display:flex;overflow-x:auto;align-items:center;border-bottom:1px solid var(--line);padding:6px}
 .dph-labGrid nav button,.dph-labGrid nav .dph-labLine{flex:none;width:auto;white-space:nowrap}
 .dph-labGrid nav small,.dph-labGrid progress{display:none}
 .dph-labGrid article{padding:16px}
}
.dph-mode [aria-current=true]{background:var(--dsw-alias-interactive-bg-active)}
.dph-library .dph-outline{scroll-padding-top:140px}
.dph-library .dph-area{width:100%;margin-top:8px;text-align:left}
.dph-library .dph-outlineTop .dph-choice{width:auto;padding:4px 6px;color:var(--muted)}
.dph-library summary{line-height:1.6}
.dph-library .dph-steps small{min-width:0}
.dph-library .dph-choice.dph-bookSection{padding-left:calc(8px + var(--indent)*10px);justify-content:space-between}
.dph-library .dph-readerTop{padding:9px 16px}
.dph-library .dph-readerTop strong{font-weight:500;overflow-wrap:anywhere}
.dph-library iframe{width:100%;height:100%;border:0;min-height:0;flex:1}
.dph-library .dph-read pre{white-space:pre-wrap;line-height:1.65}
.dph-routeGoal{font-size:12px;line-height:1.65;color:var(--muted);margin:3px 8px 9px}
.dph-library .dph-page>footer{padding:5px 14px;display:flex;align-items:center;gap:10px;justify-content:space-between;border-top:1px solid var(--line)}
.dph-library footer small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dph-library footer button{flex:none}
.dph-library .dph-page>footer a{color:var(--muted)}
.dph-readState{display:inline-flex;gap:1px;padding:2px;border:1px solid var(--line);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.dph-readState .dph-choice{padding:3px 7px;font-size:11.5px;color:var(--muted);border-radius:6px}
.dph-readState .dph-choice[aria-current=true]{background:var(--dsw-alias-interactive-bg-active);color:var(--dsw-alias-label-primary)}
.dph-readState .dph-state-read[aria-current=true]{color:var(--dsw-alias-state-success-primary)}
.dph-readState .dph-state-deep[aria-current=true]{color:var(--dph-accent-proof)}
.dph-readerTop .dph-readState .dph-choice{padding:2px 7px;font-size:11px}
.dph-mobile{display:none}
@container (max-width:760px){
  .dph-workbook{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}
  .dph-outline{padding:0 8px;max-height:46cqh;border:0;border-bottom:1px solid var(--line)}
  .dph-outline:not(.expanded)>details,.dph-outline:not(.expanded) .dph-search,.dph-outline:not(.expanded) .dph-results{display:none}
  .dph-outlineTop{padding:8px 4px}
  .dph-readerTop{padding:7px 10px;gap:3px}
  .dph-readerTop>small{display:none}
  .dph-readerTop .dph-choice{padding:5px 7px}
  .dph-mobile{display:inline-flex}
}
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
  .dph-panel:has(.dph-studio,.dph-realm) .dph-top{flex-direction:row;align-items:center;gap:6px;flex-wrap:wrap}
  .dph-tabs{padding:0 10px;overflow:auto}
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
.dph-body:has(>.dph-realm){padding:0;overflow:hidden}
.dph-realm.dph-progress{--ice:light-dark(#08776b,#67e1c8);--gold:light-dark(#955516,#fac37d);--dim:var(--dsw-alias-label-secondary,#5e6b7b);--wire:var(--dsw-alias-border-l2,#dbe3ec);--paper:var(--dsw-alias-bg-layer-1,#fff);--shade:color-mix(in srgb,var(--dim) 6%,transparent);--num:"DIN Alternate","Arial",sans-serif;container-type:inline-size;display:flex;height:100%;min-width:0;gap:12px;padding:14px 20px 30px;overflow:auto;overscroll-behavior:contain;font-size:13px;font-variant-numeric:tabular-nums}
.dph-realm.dph-progress>*{flex:none}
.dph-realm *{box-sizing:border-box}
.dph-realm button,.dph-realm summary{cursor:pointer}
.dph-realm button:disabled{cursor:default}
.dph-realm button:focus-visible{outline:2px solid #64baff;outline-offset:1px}
.dph-realmGrid{display:grid;grid-template-columns:minmax(0, .95fr) minmax(0,1.2fr);align-items:stretch;gap:12px}
.dph-realmGrid button,.dph-courseTotals button,.dph-stageReport button{font:inherit;color:inherit;border:0;background:none}
.dph-realm svg{flex:none;vertical-align:middle}
.dph-playerStrip,.dph-world,.dph-quest,.dph-courseTotals{border:1px solid var(--wire);border-radius:11px;min-width:0;background:var(--paper)}
.dph-playerStrip{--ice:#65ecd9}
.dph-playerStrip{grid-column:1/-1;display:flex;align-items:center;isolation:isolate;position:relative;overflow:hidden;min-height:94px;color:#ecf3ff;padding:0 16px 0 6px;border-color:#2c495e;background:radial-gradient(ellipse 25% 160% at 10% 45%,#1c6270aa,transparent),linear-gradient(102deg,#133445 0%,#122238 48%,#172741 100%)}
.dph-playerStrip:before,.dph-encounter:before{content:"";position:absolute;inset:0;pointer-events:none;z-index:-1}
.dph-playerStrip:before{background:repeating-radial-gradient(ellipse 320px 200px at 112% -122%,transparent 0 12px,#799de521 13px,transparent 14px 19px),linear-gradient(122deg,transparent 43%,#75d9ff08 43%,transparent 66%);mask-image:linear-gradient(95deg,#000,transparent 35%,#000 100%)}
.dph-playerIdentity{display:flex;align-items:center;flex:1;gap:4px;min-width:0;padding-right:3cqi}
.dph-rankCrest{width:clamp(102px,13cqi,156px);height:90px;filter:drop-shadow(0 5px 10px #03152388)}
.dph-playerRank{flex:1;min-width:0}
.dph-playerRank>div:not(.dph-xp){display:flex;align-items:center;gap:10px}
.dph-playerRank strong{font-size:21px;letter-spacing:1.2px;line-height:1.3}
.dph-playerRank b{border:1px solid #4ec5bb61;padding:2px 7px;color:var(--ice);background:#2ed2c013;font:700 11px var(--num);letter-spacing:1px;border-radius:4px}
.dph-xp{margin:10px 0 7px;height:5px;background:#304359;border-radius:3px}
.dph-xp i{height:100%;display:block;border-radius:3px;background:linear-gradient(90deg,#29baad,#86ffe0);box-shadow:0 0 10px #42f7e766}
.dph-playerRank span{font:700 12px var(--num);letter-spacing:.4px;color:var(--ice)}
.dph-playerRank small{margin-left:auto;color:#afc2d6;font-size:11px}
.dph-statStrip{display:grid;grid-template-columns:repeat(4,1fr);width:51%}
.dph-statStrip>div{text-align:center;border-left:1px solid #acc6e32b}
.dph-statStrip strong{display:block;font:600 25px/1.2 var(--num);color:white}
.dph-statStrip small{font-size:15px;font-weight:400;color:#94a8c1}
.dph-statStrip span{display:block;font-size:12px;color:#b1c2d6;margin-top:5px}

.dph-courseTotals{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));overflow:hidden}
.dph-courseTotals button{text-align:left;position:relative;padding:11px 17px}
.dph-courseTotals button:hover,.dph-stageReport button:hover{background:var(--shade)}
.dph-courseTotals button+button{border-left:1px solid var(--wire)}
.dph-courseTotals button div{display:flex;align-items:center;justify-content:space-between;color:var(--dim);font-size:12px}
.dph-courseTotals button b{font-weight:550}
.dph-courseTotals strong{font-size:19px;font-weight:650;color:var(--dsw-alias-label-primary,#1c2836)}
.dph-courseTotals small{color:var(--dim);font-size:11px}
.dph-world{display:grid;grid-template-rows:auto auto repeat(6,minmax(40px,1fr)) auto;gap:3px;padding:15px 12px 12px}
.dph-statTitle,.dph-questHead,.dph-questRow{display:flex;align-items:center;justify-content:space-between;gap:8px}
.dph-statTitle{margin:0 5px 8px}
.dph-statTitle strong,.dph-questRow strong{font-size:14px;letter-spacing:.3px}
.dph-statTitle>span{font-size:12px;color:var(--dim)}
.dph-statTitle b{color:var(--ice)}
.dph-realmGrid .dph-leaf,.dph-matrixColumns{display:grid;grid-template-columns:minmax(121px,1fr) repeat(4,11%) 14%;padding:0 7px;align-items:center;font-size:12px;text-align:center}
.dph-matrixColumns{color:var(--dim);font-size:11.5px;line-height:2.1}
.dph-matrixColumns>span:first-child{text-align:left}
.dph-realmGrid .dph-leaf{border-radius:6px;color:var(--dim);position:relative}
.dph-realmGrid .dph-leaf:hover{background:var(--shade)}
.dph-realmGrid .dph-leaf[aria-pressed=true]{background:color-mix(in srgb,#1ab29f 11%,var(--paper));box-shadow:inset 3px 0 #16a897}
.dph-leaf b{display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:500;color:var(--dsw-alias-label-primary,#233346)}
.dph-leaf b i{width:5px;height:5px;background:#d78a31;border-radius:50%}
.dph-leaf[aria-pressed=true] b,.dph-leaf [data-lit=true],.dph-statScore strong{color:var(--ice);font-weight:650}
.dph-leaf>span[data-lit=true]{font-size:14px}
.dph-leaf .dph-statScore strong{font-size:14px}
.dph-world>small{margin:6px 5px 0;font-size:11.5px;color:var(--dim)}
.dph-quest{padding:15px 18px 13px;display:flex;flex-direction:column;scroll-margin:10px}
.dph-quest h2{font-size:18px;line-height:1.4;font-weight:650;letter-spacing:.6px;margin:0}
.dph-questHead>span{color:var(--ice);font:600 14px var(--num)}
.dph-quest p{margin:4px 0 0;font-size:12px;color:var(--dim);line-height:1.6}
.dph-tokens{display:flex;justify-content:space-between;gap:6px;margin:11px 0 12px}
.dph-tokens span{display:inline-flex;align-items:center;gap:5px;color:var(--dim);font-size:11.5px;white-space:nowrap}
.dph-tokens i{height:12px;width:12px;border-radius:50%;border:1px solid var(--wire)}
.dph-tokens [data-lit=true]{color:var(--ice)}
.dph-tokens svg{background:var(--ice);color:var(--dsw-alias-bg-layer-1,#fff);stroke-width:3;border-radius:50%}
.dph-questRow{border-top:1px solid var(--wire);padding-top:11px}
.dph-questRow button{color:var(--dim);font-size:11.5px;padding:0}
.dph-questRow button:hover{color:var(--ice)}
.dph-receipts{margin:8px 0;padding:9px 12px;background:var(--shade);border-radius:6px}
.dph-receipts small{color:var(--dim)}
.dph-receipts button{display:block;color:var(--ice);text-align:left;padding:4px 0;font-size:12px}
.dph-trainList{display:grid;grid-template-rows:repeat(4,minmax(36px,1fr));margin:4px 0 9px;flex:1}
.dph-training{display:grid;align-items:center;grid-template-columns:18px 76px 1fr 41px 45px;gap:9px;padding:5px 4px;text-align:left;border-radius:5px}
.dph-training>svg{color:var(--dim)}
.dph-training>span{font-size:12px;color:var(--dim)}
.dph-training b{font-size:12.5px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.dph-training small,.dph-training em{font-size:11.5px;color:var(--dim);text-align:right;font-style:normal}
.dph-training em{display:flex;align-items:center;justify-content:flex-end;color:var(--dim)}
.dph-training[data-pass=true] small,.dph-training[data-next=true] em,.dph-training:hover em{color:var(--ice)}
.dph-training[data-next=true] em{font-weight:600}
.dph-training:hover:not(:disabled){background:var(--shade)}
.dph-encounter{background:color-mix(in srgb,#da8b34 7%,var(--paper));border:1px solid color-mix(in srgb,#c18a47 30%,var(--paper));border-radius:8px;padding:9px 12px}
.dph-foe>svg{width:43px;height:43px}
.dph-foe{display:flex;align-items:center;gap:10px}
.dph-foe>div{flex:1}
.dph-foe small{display:block;color:var(--gold);font-size:11px;letter-spacing:.6px}
.dph-foe strong{display:block;margin-top:2px;font-size:16px;letter-spacing:.5px;color:inherit}
.dph-foe button,.dph-encounter form button{background:#243d50;color:#fff;font-size:12px;font-weight:650;border-radius:5px;padding:8px 13px;display:flex;align-items:center;gap:6px}
.dph-foe button:hover,.dph-encounter form button:hover{filter:brightness(1.1)}
.dph-encounter p{font-size:11.5px;color:var(--dim);margin-top:4px}
.dph-encounter form{font-size:13px;line-height:1.7;padding-top:12px}
.dph-encounter label{display:flex;gap:8px;margin:10px 0 0}
.dph-encounter input{flex:1;min-width:0;font:inherit;border:1px solid var(--wire);border-radius:5px;padding:6px 10px;color:inherit;background:var(--paper)}
.dph-encounter [role=status]{font-size:13px;margin-top:10px;color:var(--gold)}

.dph-how summary{font-size:12px;color:var(--dim);width:fit-content}
.dph-rules{padding:12px 16px;background:var(--shade);border-radius:9px;margin-top:8px}
.dph-rules h3{font-size:13px;margin:8px 0}
.dph-rules p{color:var(--dim);line-height:1.7;margin:6px 0 12px}
.dph-realm .dph-chart{height:92px}
.dph-realm .dph-legend{flex-wrap:wrap}
.dph-realm .dph-topicGrid{grid-template-columns:repeat(auto-fit,minmax(min(169px,100%),1fr))}
.dph-realm .dph-topicName{white-space:normal;overflow-wrap:anywhere}
.dph-realm .dph-detailHint{padding:6px 0}
@container(min-width:820px){
 .dph-realm .dph-topicCols{grid-template-columns:1.8fr 1fr 1fr;grid-template-rows:auto 1fr}
 .dph-realm .dph-topicBlock:first-child{grid-area:1/1/3/2}
 .dph-realm .dph-topicBlock:nth-child(3){grid-area:1/2/3/3}
 .dph-realm .dph-topicBlock:nth-child(2){grid-area:1/3}
 .dph-realm .dph-topicBlock:nth-child(4){grid-area:2/3}
 .dph-realm .dph-topicBlock:not(:first-child) .dph-topicGrid{grid-template-columns:minmax(0,1fr)}
}
.dph-realm .dph-progressTitle{font-size:16px;font-weight:600}
.dph-realm .dph-cardSub,.dph-realm .dph-progressMeta{color:var(--dim)}
.dph-stageReport{border-bottom:1px solid var(--wire);padding:4px 0 10px}
.dph-stageReport button{display:block;width:100%;text-align:left;padding:7px 6px;font-size:12px}
.dph-stageReport span{float:right;color:var(--dim)}
@container(max-width:880px){
 .dph-realmGrid{grid-template-columns:minmax(0,.94fr) minmax(0,1.06fr);gap:9px}
 .dph-quest{padding:12px}
 .dph-world{padding:12px 8px}
 .dph-training{gap:5px;grid-template-columns:18px 69px 1fr 30px 44px}
 .dph-tokens span{font-size:11px;gap:3px}
 .dph-courseTotals button{padding:10px 11px}
}
@container(max-width:780px){
 .dph-realmGrid{grid-template-columns:minmax(0,1fr)}
 .dph-playerStrip{padding:6px 10px 12px;display:block}
 .dph-playerIdentity{justify-content:center;gap:10px}
 .dph-playerRank{max-width:350px}
 .dph-rankCrest{height:76px;width:100px}
 .dph-playerRank strong{font-size:17px}
 .dph-statStrip{width:100%;margin-top:6px}
 .dph-statStrip>div:first-child{border:none}
 .dph-statStrip strong{font-size:20px}
 .dph-courseTotals{grid-template-columns:1fr 1fr}
 .dph-courseTotals button:nth-child(3){border-left:0}
 .dph-courseTotals button:nth-child(n+3){border-top:1px solid var(--wire)}
 .dph-realm .dph-chart,.dph-realm .dph-chartLabels{gap:1px}
 .dph-realm .dph-topicCols,.dph-realm .dph-progressCols{grid-template-columns:minmax(0,1fr)}
}
@container(max-width:460px){
 .dph-tokens{flex-wrap:wrap;gap:6px}
 .dph-tokens span{font-size:10.5px;gap:3px}
 .dph-training{grid-template-columns:65px 1fr 31px 42px}
 .dph-training>svg,.dph-leaf b svg{display:none}
 .dph-foe button{padding:8px}
 .dph-playerRank>div:not(.dph-xp){gap:6px;flex-wrap:wrap}
 .dph-playerRank strong{font-size:16px}
 .dph-rankCrest{width:88px}
 .dph-statStrip span{font-size:11px}
 .dph-realmGrid .dph-leaf,.dph-matrixColumns{grid-template-columns:minmax(89px,1fr) repeat(4,11%) 15%;padding:0 3px}
 .dph-statScore{white-space:nowrap}
 .dph-realm .dph-chartLabel{font-size:9px}
}
@media(max-width:640px){.dph-realm.dph-progress{padding:10px;gap:10px}}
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

    const API_CACHE_PREFIX = "dph:api-cache:v10:";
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
      const cached = path==="/mastery"?undefined:readApiCache(path);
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
      if(path!=="/mastery")writeApiCache(path, data);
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
      } else if (path !== "/coach" && path !== "/materials/pdf" && path !== "/algo/judge" && path !== "/algo/account" && !timeOnlyStudyTick) {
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

    const EDITOR_SCRIPT_URL = "/dsh-practice-hub/editor.js?lang=rust-go-cpp-py-sql";
    const EDITOR_APPEARANCE_KEY = "dph:editor-appearance:v1";
    const EDITOR_FONTS = [
      { id: "system", label: "系统等宽", stack: 'ui-monospace, SFMono-Regular, Consolas, "SF Mono", monospace' },
      { id: "jetbrains", label: "JetBrains Mono（默认）", stack: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' },
      { id: "fira", label: "Fira Code", stack: '"Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' },
      { id: "cascadia", label: "Cascadia Code", stack: '"Cascadia Code", ui-monospace, SFMono-Regular, Consolas, monospace' },
      { id: "source", label: "Source Code Pro", stack: '"Source Code Pro", ui-monospace, Consolas, monospace' },
      { id: "ibm", label: "IBM Plex Mono", stack: '"IBM Plex Mono", ui-monospace, Consolas, monospace' },
      { id: "roboto", label: "Roboto Mono", stack: '"Roboto Mono", ui-monospace, Consolas, monospace' },
      { id: "inconsolata", label: "Inconsolata", stack: 'Inconsolata, ui-monospace, Consolas, monospace' },
      { id: "ubuntu", label: "Ubuntu Mono", stack: '"Ubuntu Mono", ui-monospace, Consolas, monospace' },
      { id: "menlo", label: "Menlo（macOS）", stack: "Menlo, Monaco, Consolas, monospace" },
      { id: "monaco", label: "Monaco（macOS）", stack: "Monaco, Menlo, Consolas, monospace" },
    ];
    const EDITOR_COLOR_SCHEMES = [
      { id: "theme", label: "跟随 DSH" },
      { id: "one-dark", label: "One Dark" },
      { id: "github-dark", label: "GitHub Dark" },
      { id: "monokai", label: "Monokai" },
      { id: "github-light", label: "GitHub Light（默认）" },
      { id: "solarized-light", label: "Solarized Light" },
    ];
    const DEFAULT_EDITOR_APPEARANCE = { font: "jetbrains", fontSize: 14, scheme: "github-light" };
    function loadEditorAppearance() {
      try {
        const raw = JSON.parse(localStorage.getItem(EDITOR_APPEARANCE_KEY) || "null");
        if (!raw || typeof raw !== "object") return DEFAULT_EDITOR_APPEARANCE;
        const font = EDITOR_FONTS.some((f) => f.id === raw.font) ? raw.font : "system";
        const scheme = EDITOR_COLOR_SCHEMES.some((s) => s.id === raw.scheme) ? raw.scheme : "theme";
        const size = Number(raw.fontSize);
        return { font, fontSize: Number.isFinite(size) ? Math.min(24, Math.max(11, Math.round(size))) : 13, scheme };
      } catch {
        return DEFAULT_EDITOR_APPEARANCE;
      }
    }

    function loadCodeMirror() {
      if (window.__DPH_CODEMIRROR__?.acceptCompletion && window.__DPH_CODEMIRROR__?.completionStatus) {
        return Promise.resolve(window.__DPH_CODEMIRROR__);
      }
      if (window.__DPH_CODEMIRROR_PROMISE__) return window.__DPH_CODEMIRROR_PROMISE__;
      const promise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = EDITOR_SCRIPT_URL;
        script.async = true;
        script.onload = () => {
          if (window.__DPH_CODEMIRROR__?.acceptCompletion && window.__DPH_CODEMIRROR__?.completionStatus) {
            resolve(window.__DPH_CODEMIRROR__);
          } else reject(new Error("编辑器脚本已加载，但缺少补全能力"));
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
        acceptCompletion,
        completionStatus,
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

      const highlight = editorHighlight(lib);

      const editorKeymap = Prec.highest(
        keymap.of([
          {
            key: "Tab",
            run: (view) => {
              if (completionStatus?.(view.state) === "active" && acceptCompletion(view)) return true;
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
        remeasure: () => view.requestMeasure(),
        destroy: () => view.destroy(),
      };
    }

    function editorHighlight({HighlightStyle,tags}) {
      return HighlightStyle.define([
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

    }
    const AI_ACTIONS={hint:"给我提示",teach:"讲解代码",review:"评审实现"};
    function CodeActions({run,disabled}){
      return h("div",{className:"dph-codeActions"},Object.entries(AI_ACTIONS).map(([key,label])=>h("button",{
        key,type:"button",disabled,className:"dph-btn"+(key==="review"?" primary":""),onClick:()=>run(key)
      },label)));
    }
    function useEditorAppearance(engineRef){
      const [appearance, setAppearance] = useState(loadEditorAppearance);
      const [appearanceOpen, setAppearanceOpen] = useState(false);
      const appearanceRef = React.useRef(null);
      const activeFont = EDITOR_FONTS.find((f) => f.id === appearance.font) || EDITOR_FONTS[0];
      useEffect(() => {
        try { localStorage.setItem(EDITOR_APPEARANCE_KEY, JSON.stringify(appearance)); } catch { /* storage disabled */ }
        const id = window.requestAnimationFrame?.(() => {engineRef.current?.remeasure?.();engineRef.current?.requestMeasure?.();});
        return () => { if (id && window.cancelAnimationFrame) window.cancelAnimationFrame(id); };
      }, [appearance.font, appearance.fontSize, appearance.scheme]);
      useEffect(() => {
        if (!appearanceOpen) return;
        const close = (event) => { if (!appearanceRef.current?.contains(event.target)) setAppearanceOpen(false); };
        const onKey = (event) => { if (event.key === "Escape") setAppearanceOpen(false); };
        document.addEventListener("mousedown", close);
        document.addEventListener("keydown", onKey);
        return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", onKey); };
      }, [appearanceOpen]);


      const controls=h(
              "span",
              { className: "dph-editorAppearanceWrap", ref: appearanceRef },
              h(
                "button",
                {
                  type: "button",
                  className: "dph-btn",
                  "aria-haspopup": "true",
                  "aria-expanded": appearanceOpen,
                  onClick: () => setAppearanceOpen((open) => !open),
                },
                "外观",
              ),
              appearanceOpen && h(
                "div",
                { className: "dph-editorAppearance", role: "group", "aria-label": "编辑器外观设置" },
                h(
                  "label",
                  null,
                  h("span", null, "字体"),
                  h(
                    "select",
                    {
                      value: appearance.font,
                      onChange: (event) => setAppearance((prev) => ({ ...prev, font: event.target.value })),
                    },
                    ...EDITOR_FONTS.map((font) => h("option", { key: font.id, value: font.id }, font.label)),
                  ),
                ),
                h(
                  "label",
                  null,
                  h("span", null, `字号 · ${appearance.fontSize}px`),
                  h("input", {
                    type: "range",
                    min: 11,
                    max: 24,
                    step: 1,
                    value: appearance.fontSize,
                    "aria-label": "字号",
                    onChange: (event) => setAppearance((prev) => ({ ...prev, fontSize: Number(event.target.value) })),
                  }),
                ),
                h(
                  "label",
                  null,
                  h("span", null, "配色"),
                  h(
                    "select",
                    {
                      value: appearance.scheme,
                      onChange: (event) => setAppearance((prev) => ({ ...prev, scheme: event.target.value })),
                    },
                    ...EDITOR_COLOR_SCHEMES.map((scheme) => h("option", { key: scheme.id, value: scheme.id }, scheme.label)),
                  ),
                ),
                h(
                  "button",
                  {
                    type: "button",
                    className: "dph-btn",
                    onClick: () => setAppearance(DEFAULT_EDITOR_APPEARANCE),
                  },
                  "恢复默认",
                ),
              ),
            );
      return {appearance,activeFont,controls};
    }
    function ProblemEditor({ problem, kind = "algo", onClose, onProgress, onLogin, accountUid }) {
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
            submitBody: (code, uid, captcha, challenge) => ({ platform: problem.platform, pid: problem.pid, confirm: problem.pid, code, uid, captcha, challenge }),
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
      const {appearance,activeFont,controls}=useEditorAppearance(engineRef);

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

      const runCodeReview = async (mode="review") => {
        if (actionRef.current) return;
        const saved = mode!=="review"||await saveCode();
        if (!saved) return;
        actionRef.current = "review";
        setBusy("review");
        try {
          const view=engineRef.current?.view, sel=view?.state.selection.main;
          const code=sel&&!sel.empty?view.state.sliceDoc(sel.from,sel.to):engineRef.current?.getDoc()||"";
          const payload = await apiPost("/coach/code", {
            mode,key: problemKey,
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
          setOutput({ kind: "review", mode, ...payload });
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

      const [judge, setJudge] = useState(null);
      const [captcha, setCaptcha] = useState("");
      const captchaInput = React.useRef(null);
      const dismissedInteractive = React.useRef("");
      useEffect(() => { setCaptcha(""); }, [problemKey, judge?.startedAt]);
      const [account, setAccount] = useState(null);
      useEffect(() => {
        if (isCuda) return;
        let cancelled = false, timer;
        const check = async () => {
          try {
            const { job, uid, authorization } = await apiPost("/algo/judge", { platform: problem.platform, pid: problem.pid });
            if (cancelled) return;
            setAccount({ uid, authorization });
            if (job?.state === "interactive" && job.startedAt === dismissedInteractive.current) {
              setJudge(null);
              return;
            }
            setJudge(job);
            if (!job) return;
            if (job.state === "pending") timer = setTimeout(check, 1500);
            else {
              clearApiCache();
              onProgress?.(job);
            }
          } catch (err) {
            if (!cancelled) setJudge({ state: "attention", message: `读取评测状态失败：${err.message}。请先核对洛谷记录。` });
          }
        };
        void check();
        return () => { cancelled = true; clearTimeout(timer); };
      }, [problemKey, judge?.startedAt, accountUid]);

      const runSubmit = async (answer = "", interactiveCode = "") => {
        if (actionRef.current || judge?.state === "pending") return;
        let uid;
        if (!isCuda) {
          actionRef.current = "submit";
          setBusy("submit");
          try {
            const info = await apiPost("/algo/judge", { platform: problem.platform, pid: problem.pid });
            setAccount({ uid: info.uid, authorization: info.authorization });
            const retry = answer || interactiveCode;
            const retryState = answer && !interactiveCode ? "captcha" : "interactive";
            if (!info.uid || info.job?.state === "pending" ||
                (retry && (!info.job || info.job.state !== retryState || info.job.startedAt !== judge?.startedAt))) {
              setJudge(info.job);
              if (!info.uid) onLogin();
              return;
            }
            uid = info.uid;
          } catch (err) {
            setOutput({ kind: "submit", failed: true, message: err.message });
            return;
          } finally {
            actionRef.current = "";
            setBusy("");
          }
          if (!engineRef.current) {
            setOutput({ kind: "submit", failed: true, message: "编辑器仍在加载，请稍后重新提交。" });
            return;
          }
          if (!answer && !interactiveCode && !window.confirm(`将 ${problem.pid} 的当前代码以 C++17（O2）提交到洛谷 UID ${uid}？\n不会先运行本地测试。`)) return;
        }
        const code = engineRef.current?.getDoc() || "";
        const saved = await saveCode();
        if (!saved) return;
        const action = editorApi.submitPath ? "submit" : "toggle";
        actionRef.current = action;
        setBusy(action);
        try {
          if (editorApi.submitPath) {
            const { job } = await apiPost(editorApi.submitPath, editorApi.submitBody(code, uid, answer || interactiveCode, judge?.startedAt));
            setCaptcha("");
            setJudge(job);
            setOutput(null);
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
            { className: "dph-editorOutput is-review", role: "status" },
            h(
              "div",
              { className: "dph-actionTitle" },
              output.failed
                ? "AI 辅导失败"
                : output.mode&&output.mode!=="review"?AI_ACTIONS[output.mode]: `AI 代码评审 · 质量 ${output.quality || "—"}/5${output.mastery ? ` · 掌握度 ${output.mastery}/5` : ""}`,
            ),
            output.failed
              ? h("pre", { className: "dph-actionCode" }, output.message || "")
              : h(
                  React.Fragment,
                  null,
                  output.summary
                    ? h("p", { className: "dph-reviewSummary" }, output.summary)
                    : null,
                  output.review
                    ? h(RichText, {
                        text: output.review,
                        className: "dph-markdown dph-reviewText",
                      })
                    : null,
                  output.issues?.length
                    ? h(
                        React.Fragment,
                        null,
                        h("div", { className: "dph-reviewSection" }, "需要改进"),
                        h(
                          "ul",
                          { className: "dph-reviewIssues" },
                          output.issues.map((item, index) =>
                            h(
                              "li",
                              { key: index },
                              ...String(item).split(/(`[^`]+`)/g).filter(Boolean).map((part, partIndex) =>
                                part.startsWith("`") && part.endsWith("`") && part.length > 2
                                  ? h("code", { key: partIndex }, part.slice(1, -1))
                                  : part,
                              ),
                            ),
                          ),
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
        return h("div", { className: "dph-editorOutput" },
          h("div", { className: "dph-actionTitle" }, "提交失败"),
          h("pre", { className: "dph-actionCode" }, output.message)
        );
      };

      return h(
        "div",
        { className: "dph-pane dph-editorPane", "data-scheme": appearance.scheme, style: { "--dph-ed-font": activeFont.stack, "--dph-ed-size": `${appearance.fontSize}px` } },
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
                disabled: loading || Boolean(busy) || judge?.state === "pending",
                onClick: () => {
                  if (judge?.state === "captcha" && !captcha.trim()) return captchaInput.current?.focus();
                  void runSubmit(judge?.state === "captcha" ? captcha.trim() : "");
                },
              },
              isCuda
                ? busy === "toggle"
                  ? "切换中…"
                  : "标记完成"
                : busy === "submit" || judge?.state === "pending"
                  ? "评测中…"
                  : judge?.state === "captcha" ? "确认提交" : "提交评测",
            ),
            h(CodeActions,{disabled:loading||Boolean(busy),run:runCodeReview}),
            controls,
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
          h("span", null, "Tab 补全 / 缩进 · Ctrl-Space 基础代码补全"),
        ),
        !isCuda && account?.authorization && h("div", { className: "dph-editorOutput" },
          h("div", { className: "dph-row" },
            h("span", { className: "dph-actionText" }, "登录后可提交评测，本地测试不受影响。"),
            h("button", { type: "button", className: "dph-btn", onClick: onLogin }, "登录洛谷"))),
        judge && h("div", { className: "dph-editorOutput", role: "status" },
          h("div", { className: "dph-actionTitle" },
            `洛谷 · ${problem.pid} · C++17（O2） `,
            judge.verdict ? `${judge.verdict} ${judge.score ? `· ${judge.score} 分` : ""}` : "",
            judge.rid && h("a", { href: `https://www.luogu.com.cn/record/${judge.rid}`, target: "_blank", rel: "noreferrer" }, ` #${judge.rid}`)),
          judge.message && h("p", { className: "dph-actionText" }, judge.message),
          judge.state === "interactive" && h(LuoguInteractiveDialog, {
            interactive: judge.interactive,
            onClose: () => { dismissedInteractive.current = judge.startedAt; setJudge(null); },
            onRetry: (validate) => {
              dismissedInteractive.current = judge.startedAt;
              setJudge(null);
              void runSubmit("", validate);
            },
          }),
          judge.state === "captcha" && h("form", { className: "dph-row", onSubmit: e => {
            e.preventDefault();
            if (captcha.trim()) void runSubmit(captcha.trim());
          } },
            h("img", { src: judge.image, alt: "洛谷验证码" }),
            h("input", { ref: captchaInput, value: captcha, maxLength: 32, autoComplete: "off", placeholder: "输入验证码",
              "aria-label": "洛谷验证码", onChange: e => setCaptcha(e.target.value) }),
            h("button", { className: "dph-btn primary", disabled: Boolean(busy) || !captcha.trim() }, "确认提交")),
          judge.cases?.length > 0 && h("details", null, h("summary", null, "测试点（最多 50 个）"),
            h("pre", { className: "dph-actionCode" }, judge.cases.map(s => s.replaceAll("\n", " · ")).join("\n")))),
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
        rec.submissions?.length > 0 && h("details", { className: "dph-detailsBox" },
          h("summary", null, `洛谷提交 ${rec.submissions.length} 次 · 最近 ${rec.submissions[0].verdict}`),
          rec.submissions.map(s => h("div", { className: "dph-studyRow", key: s.rid },
            h("a", { href: `https://www.luogu.com.cn/record/${s.rid}`, target: "_blank", rel: "noreferrer" }, `${s.verdict} · #${s.rid}`),
            h("small", null, `${new Date(s.startedAt).toLocaleString()} · 累计学习 ${formatDuration(s.timeSec)} · 评测等待 ${Math.ceil((Date.parse(s.finishedAt) - Date.parse(s.startedAt)) / 1000)} 秒`)))),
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
          ...(subject === "proof"
            ? ["先给一个提示，不给答案", "用反例解释条件", "换一道题检验我的理解"]
            : subject === "system"
              ? ["追问我的设计假设", "给一个故障场景让我推演", "如何验证这个方案？"]
              : COACH_PRESETS).map((preset) =>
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
          placeholder: "写下你的思路、尝试过的方法或卡住的步骤…",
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
            "笔记同时写入本实例的 practice-notes 目录",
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

    function PlanGraph({ graph, onOpenStage }) {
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
                  onOpenStage ? "button" : "div",
                  {
                    key: node.id,
                    onClick: onOpenStage && (() => onOpenStage(node.id)),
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
      onOpenStage,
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
        h(PlanGraph, { graph: plan.graph, onOpenStage }),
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
      const roadmap = plan.roadmap || [];
      const todayPlan = plan.todayPlan || null;
      const topics = plan.topics || overview?.topics || [];
      const coverage = plan.topicCoverage || overview?.topicCoverage || null;
      const cp = coachPlan?.plan || null;
      const focusTopics = plan.focusTopics || [];
      const goal = plan.goal || { title: "Codeforces 红名", targetRating: 2400 };
      return h(
        React.Fragment,
        null,
        h(
          "div",
          { className: "dph-summary" },
          h("h2", null, "每日训练"),
          h(
            "p",
            null,
            `目标：${goal.title}（rating ≥ ${goal.targetRating}） · 每日目标 ${plan.dailyCount} 题 / 约 ${plan.dailyMinutes} 分钟 · 计划随做题、提问与复习记录自动调整`,
          ),
          h(
            "div",
            { className: "dph-stats" },
            h("span", { className: "dph-stat" }, "已做 ", h("b", null, `${formatNumber(plan.done)} / ${formatNumber(plan.total)}`)),
            h("span", { className: "dph-stat" }, "完成度 ", h("b", null, `${plan.percent}%`)),
            h(
              "span",
              { className: "dph-stat" },
              "今日重点 ",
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
              `今日训练${todayPlan ? ` · ${todayPlan.day} ${todayPlan.weekday}` : ""}`,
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
              `AI 教练评估与每日调整${coachPlan?.stale ? "（数据已更新，建议重新评估）" : ""}`,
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
                  : "点击「让 AI 重新评估」，根据真实做题与提问记录判断基础并调整每日训练。",
              ),
        ),
        h(
          "details",
          { className: "dph-detailsBox" },
          h("summary", null, "主题先修路线（参考） · 按 topic 先修关系逐步解锁"),
          h(
            "div",
            { className: "dph-today", style: { marginTop: 10 } },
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
        ),
        h(
          "details",
          { className: "dph-detailsBox" },
          h("summary", null, `洛谷题目分类总览${coverage ? ` · 已分类 ${formatNumber(coverage.classified)} / ${formatNumber(coverage.total)} · 未分类 ${formatNumber(coverage.unclassified)}` : ` · ${topics.length} 个分类`}`),
          h(
            "div",
            { className: "dph-topicGrid", style: { marginTop: 10 } },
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
        ),
      );
    }

    let yidunLoader;
    function loadYidun() {
      if (window.initNECaptcha) return Promise.resolve(window.initNECaptcha);
      if (!yidunLoader) {
        yidunLoader = new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.defer = true;
          script.src = "https://cstaticdun.126.net/load.min.js?t=" + (Math.floor(Date.now() / 1000) % 60) + "m";
          script.onload = () => window.initNECaptcha
            ? resolve(window.initNECaptcha)
            : reject(new Error("验证组件初始化失败，请重试。"));
          script.onerror = () => {
            yidunLoader = null;
            script.remove();
            reject(new Error("验证组件加载失败，请检查网络后重试。"));
          };
          document.head.appendChild(script);
        });
      }
      return yidunLoader;
    }

    function LuoguInteractiveDialog({ interactive, onClose, onRetry }) {
      const dialog = React.useRef(null);
      const captcha = React.useRef(null);
      const instance = React.useRef(null);
      const done = React.useRef(false);
      const [attempt, setAttempt] = useState(0);
      const [status, setStatus] = useState("loading");
      const [error, setError] = useState("");
      useEffect(() => {
        const el = dialog.current;
        el.showModal();
        return () => el.close();
      }, []);
      useEffect(() => {
        if (!interactive?.extraData || interactive.type !== "YIDUN") {
          setStatus("error");
          setError("当前验证方式暂不支持内嵌完成，请重新提交或前往洛谷题目页处理。");
          return;
        }
        let cancelled = false;
        done.current = false;
        setStatus("loading");
        setError("");
        loadYidun().then((init) => {
          if (cancelled) return;
          init({
            captchaId: interactive.captchaId || "54b8e9e1557a423b8c73e7f80294dbe3",
            mode: "embed",
            element: captcha.current,
            extraData: interactive.extraData,
            lang: "zh-CN",
            width: "300px",
            timeout: 10000,
            closeEnable: false,
            feedbackEnable: false,
            defaultFallback: false,
            ipv6: true,
            apiVersion: 2,
            onVerify: (err, data) => {
              if (cancelled) return;
              if (err) {
                setStatus("error");
                setError((err && (err.message || err.msg)) || "验证失败，请重试。");
                return;
              }
              if (data?.validate) {
                if (done.current) return;
                done.current = true;
                setStatus("done");
                onRetry(data.validate);
              } else {
                setStatus("error");
                setError("验证未通过，请重试。");
              }
            },
          }, (inst) => {
            if (cancelled) { try { inst?.destroy?.(); } catch {} return; }
            instance.current = inst;
            setStatus("ready");
          }, (err) => {
            if (cancelled) return;
            setStatus("error");
            setError((err && (err.message || err.msg)) || "验证组件初始化失败，请重试。");
          });
        }).catch((err) => {
          if (cancelled) return;
          setStatus("error");
          setError(err.message || "验证组件加载失败，请重试。");
        });
        return () => {
          cancelled = true;
          try { instance.current?.destroy?.(); } catch {}
          instance.current = null;
        };
      }, [interactive?.extraData, attempt]);
      return h("dialog", {
        className: "dph-login dph-verify", ref: dialog, "aria-label": "洛谷人机验证",
        onCancel: (e) => { e.preventDefault(); if (status !== "done") onClose(); },
      },
        h("h2", null, "洛谷安全验证"),
        h("p", { className: "dph-verifyLead" }, status === "done"
          ? "验证通过，正在重新提交…"
          : "洛谷要求完成一次人机验证。验证完成后会自动重新提交，无需刷新页面。"),
        h("div", { className: "dph-captchaBox" },
          status === "loading" && h("span", { className: "dph-verifyState" }, "正在加载验证组件…"),
          h("div", { ref: captcha, className: "dph-captchaMount", hidden: status === "error" || status === "done" }),
          status === "error" && h("div", { className: "dph-verifyError" },
            h("span", { role: "alert" }, error),
            h("button", { type: "button", className: "dph-btn", onClick: () => setAttempt(n => n + 1) }, "重新验证"))),
        h("footer", null,
          h("button", { type: "button", className: "dph-btn", onClick: onClose, disabled: status === "done" }, "取消")),
      );
    }

    function AlgoView({ refreshTick, onLogin, accountUid, target }) {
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
      const [judgedAt, setJudgedAt] = useState("");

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

      useEffect(()=>{if(target)openProblem(target);},[target]);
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
          if (kind === "test") loadOverview();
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
              "今日训练",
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
                  "details",
                  { className: "dph-detailsBox" },
                  h(
                    "summary",
                    null,
                    `核心题单路线（8 阶段，参考）${route ? ` · ${route.done}/${route.total} 核心题` : ""}`,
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
                ),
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
                              "点「写代码」编辑源文件。运行测试与提交评测相互独立。",
                            ),
                            h(CopyButton, {
                              text: actionResult.path || actionResult.workRelativePath || "",
                              label: "复制文件路径",
                            }),
                          )
                        : h(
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
                  refreshTick: `${refreshTick}:${judgedAt}`,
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
                "点左侧题目打开编辑器，可独立运行本地测试或提交洛谷评测。",
              ),
        ),
        editorOpen && selected
          ? h(ProblemEditor, {
              key: selected.pid,
              problem: selected,
              kind: "algo",
              onLogin,
              accountUid,
              onClose: () => {
                setEditorOpen(false);
                setPlanDrawerOpen(false);
              },
              onProgress: job => {
                loadOverview();
                if (job?.state !== "done" || job.startedAt === judgedAt) return;
                setJudgedAt(job.startedAt);
                apiGet(`/algo/problem?platform=luogu&pid=${selected.pid}`).then(data => {
                  setSelected(current => current?.pid === data.pid ? data : current);
                }).catch(err => setDetailError(err.message));
                loadRoute();
                if (selectedGroupId) loadGroup(selectedGroupId);
                apiGet("/algo/plan").then(setPlan).catch(err => setDetailError(err.message));
                if (viewMode === "route") loadCoachPlan(false);
              },
            })
          : null,
      );
    }

    function CudaView({ refreshTick, target }) {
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

      useEffect(()=>{if(target)openProblem(target);},[target]);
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
                  ? "连接 CUDA 实验机 读取题库中…"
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
                text: (overview?.cd||"cd ~/cuda-operator-lab")+" && ./practice.sh roadmap",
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
                      h("span", null, "远程 CUDA 实验机"),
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
                        text: `${overview?.cd||"cd ~/cuda-operator-lab"} && ./practice.sh show ${selected.bank} ${selected.id}`,
                        label: "复制查看命令",
                      }),
                      h(CopyButton, {
                        text: `${overview?.cd||"cd ~/cuda-operator-lab"} && ./practice.sh edit ${selected.bank} ${selected.id}`,
                        label: "复制编辑命令",
                      }),
                    ),
                  ),
                ),
                detailLoading
                  ? h("div", { className: "dph-detailHint" }, "从 CUDA 实验机 读取题面中…")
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
                "点左侧题目查看远程题面；点「写代码」在内置编辑器里写 CUDA、远程编译测试，并可请求提示、讲解或实现评审。",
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

    function percentOf(done, total) {
      if (!total) return 0;
      return Math.max(0, Math.min(100, Math.round((done / total) * 100)));
    }

    const pathNames={algo:"算法训练",cuda:"CUDA 算子",proof:"数学",system:"系统设计"};
    const checkpoints=["完成训练","代码验证","跨方向","首领通关","复测内化"];
    const palette=["#56e4d0","#81adff","#c39aff","#f9bf76","#fc93ab","#92d8ff"];
    const skillPaths=[
      "M9 3 4 5v14l5 2M15 3l5 2v14l-5 2M8 12l4-4 4 4-4 4z",
      "M5 3v4l7 7v7m7-18v4l-7 7m-4 3 4 4 4-4",
      "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
      "M3 3h6v6H3zM15 3h6v6h-6zM9 16h6v6H9zM6 9v3h12V9m-6 3v4",
      "M2 19h20M2 15c6 0 5-12 10-12s4 12 10 12m-10-5v2m0 3v.5",
      "M3 17a10 10 0 1 1 18 0M12 14l6-7M5 14h1m12 0h1M8 20h8"
    ];
    const glyph=(d,size=18)=>h("svg",{viewBox:"0 0 24 24",width:size,height:size,fill:"none",stroke:"currentColor",strokeWidth:1.7,strokeLinejoin:"round",strokeLinecap:"round","aria-hidden":true},h("path",{d}));
    const chevron=()=>glyph("M9 6l6 6-6 6",15);

    // Faceted insignia drawn at the current rank, independent of external assets.
    function RankCrest({tier}){
      const path=(d,fill)=>h("path",{d,fill});
      const tone=["#4feadd","#77bbff","#c792ff","#ffad78","#fbd978"][tier];
      return h("svg",{className:"dph-rankCrest",viewBox:"0 0 180 126","aria-hidden":true},
        h("g",{fill:"none",stroke:tone,opacity:.38,strokeWidth:.6},
          h("circle",{cx:90,cy:63,r:53,strokeDasharray:"32 3 1 3"}),
          h("circle",{cx:90,cy:63,r:58,strokeDasharray:".9 4.2"}),
          h("path",{d:"M0 63H180M90 0V126M28 1l124 124M28 125 152 1",opacity:.55})),
        ...[1,-1].map(side=>h("g",{key:side,transform:side===1?"":"translate(180 0) scale(-1 1)"},
          path("M9 29 63 46 73 92 28 63Z","#1c4773"),
          path("M9 29 61 44 66 58 20 45Z","#bce8ff"),
          path("M9 29 64 52 66 58 20 45Z","#4887ae"),
          path("M24 51 63 63 69 77 34 64Z",tone),
          path("M24 51 67 71 69 77 34 64Z","#26728d"),
          path("M38 71 69 83 76 94 49 83Z","#75a6bf"),
          path("M90 9 131 44 119 87 90 113Z","#8bd2eb"),
          path("M90 13 128 44 116 86 90 108Z","#132a40"),
          path("M90 19 121 45 112 81 90 101Z","#386682"),
          path("M90 19 121 45 101 48Z","#b6fff7"),
          path("M90 19 101 48 90 79Z",side===1?tone:"#ddfffc"),
          path("M101 48 121 45 90 79Z",side===1?"#24779e":"#32adbc"),
          path("M121 45 112 81 90 101 90 88Z","#0e314e"),
          path("M116 61 111 80 90 97 90 90Z",tone),
          path("M90 104 109 93 90 117Z","#cee5f5"),
          ...Array.from({length:tier},(_,i)=>h("circle",{key:i,cx:22+i*8,cy:91+i*4,r:2,fill:tone})))));
    }

    function PlayerStrip({data}){
      const {xp,nodes,stats}=data,level=Math.min(15,1+Math.floor(xp/50));
      const tier=Math.floor((level-1)/3),max=level===15;
      const summary=[
        ["完成训练",stats.completed,null,"四个方向中已完成的不同项目，含自评和标记"],
        ["代码验证",stats.verified,null,"有洛谷 AC、算子测试或系统实验报告的项目"],
        ["首领通关",nodes.filter(n=>n.won).length,nodes.length,"跨方向训练且首领题答对"],
        ["复测内化",nodes.filter(n=>n.retained).length,nodes.length,"通关且有代码验证，并通过间隔复测"]
      ];
      return h("div",{className:"dph-playerStrip"},
        h("div",{className:"dph-playerIdentity"},h(RankCrest,{tier}),
          h("div",{className:"dph-playerRank"},
            h("div",null,h("strong",null,["系统学徒","路径探索者","系统构建者","跨域工程师","系统架构师"][tier]),h("b",null,"LV. "+String(level).padStart(2,"0"))),
            h("div",{className:"dph-xp"},h("i",{style:{width:(max?100:xp%50*2)+"%"}})),
            h("div",null,h("span",null,xp+" XP"),h("small",null,max?"已满级":"距升级 "+(50-xp%50)+" XP")))),
        h("div",{className:"dph-statStrip"},summary.map(([label,value,outOf,hint])=>h("div",{key:label,title:hint},
          h("strong",null,value,outOf&&h("small",null," / "+outOf)),h("span",null,label)))));
    }

    function CourseTotals({summary,onOpenTab}){
      const {algo,cuda,mathProof:math,learning:sys}=summary;
      const rows=[
        ["algo","算法训练",algo?.done,algo?.total,"题",algo?.route?"路线 "+algo.route.done+" / "+algo.route.total:"洛谷题库"],
        ["cuda","CUDA 算子",cuda?.done,cuda?.total,"题",cuda?cuda.banks.length+" 个题库 · "+cuda.stages.length+" 个阶段":"实验机未连接"],
        ["proof","数学",math?.pointsLearned,math?.pointsTotal,"知识点","章节 "+math?.lessonsDone+" / "+math?.lessonsTotal],
        ["system","系统设计",sys?.lessonsDone,sys?.lessonsTotal,"分项",sys?.stages?.length+" 个方向 · 不含回归"]
      ];
      return h("div",{className:"dph-courseTotals","aria-label":"科目进度"},rows.map(([tab,title,done,total,unit,detail])=>
        h("button",{key:tab,onClick:()=>onOpenTab(tab),title:"打开"+title},
          h("div",null,h("b",null,title),chevron()),
          h("div",null,total?h("span",null,h("strong",null,formatNumber(done))," / "+formatNumber(total)+" "+unit):"暂无数据"),
          h("small",null,detail))));
    }

    function SkillWorld({data,current,select}){
      return h("section",{className:"dph-world","aria-label":"能力矩阵"},
        h("div",{className:"dph-statTitle"},h("strong",null,"能力矩阵"),h("span",null,"里程碑 ",h("b",null,data.nodes.reduce((v,n)=>v+n.checks.filter(Boolean).length,0))," / "+data.nodes.length*checkpoints.length)),
        h("div",{className:"dph-matrixColumns"},["已完成项数","算法","算子","数学","系统","达成"].map(t=>h("span",{key:t},t))),
        data.nodes.map((n,i)=>{
          const score=n.checks.filter(Boolean).length;
          const review=n.paths.some(p=>p.focus?.due)||(n.battle.first&&n.battle.ready&&!n.battle.repeat);
          return h("button",{key:n.id,className:"dph-leaf","aria-pressed":n.id===current.id,
            "aria-label":n.name+"，达成 "+score+" / 5 项",onClick:()=>select(n)},
            h("b",null,glyph(skillPaths[i],17),n.name,review&&h("i",{title:"待复习"})),
            n.paths.map(p=>h("span",{key:p.lane,"data-lit":p.count>0,title:pathNames[p.lane]+(p.available?" · 完成 "+p.count+" 项，代码验证 "+p.verifiedCount+" 项":" · 未连接")},p.available?p.count:"—")),
            h("span",{className:"dph-statScore"},h("strong",null,score)," / 5"));
        }),
        h("small",null,"已归类 "+data.stats.matched+" / "+data.stats.completed+" 项训练。选择任意一行查看验证条件。"));
    }

    function Sentinel({won}){
      const lit=won?"#6df9d4":"#ffc880",shade=won?"#258f87":"#b3543a";
      return h("svg",{viewBox:"0 0 72 72",width:59,height:59,"aria-hidden":true},
        h("path",{d:"M36 3 64 19V53L36 69 8 53V19Z",fill:"none",stroke:lit,opacity:.35}),
        ...[false,true].map(reverse=>h("g",{key:String(reverse),transform:reverse?"translate(72 0) scale(-1 1)":""},
          h("path",{d:"M36 11 55 26 50 52 36 63Z",fill:shade}),
          h("path",{d:"M36 11 55 26 40 22 36 34Z",fill:lit}),
          h("path",{d:"M65 6 61 33 41 40 51 26Z",fill:lit}),
          h("path",{d:"M65 6 56 30 41 40 51 26Z",fill:shade}),
          h("path",{d:"M36 34 56 30 49 50 36 60Z",fill:"#2a2330"}),
          h("path",{d:"M40 41 52 35 47 43 41 44Z",fill:lit}),
          h("path",{d:"M36 33 41 48 36 60Z",fill:reverse?lit:shade}),
          h("path",{d:"M49 48 57 41 55 53 45 58Z",fill:lit}))));
    }
    function SkillQuest({node:n,open,refresh}){
      const [fight,setFight]=useState(false),[answer,setAnswer]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
      const box=React.useRef(null);
      const [log,setLog]=useState(false);
      const b=n.battle;
      const evidence=n.paths.flatMap(p=>p.evidence);
      const verify=async e=>{
        e.preventDefault();
        if(busy)return;
        setBusy(true);
        try{
          const result=await apiPost("/mastery/strike",{id:n.id,phase:b.phase,answer:answer.trim()});
          setMessage((result.correct?"答对了。":"再试一次。")+result.message);
          setAnswer("");
          if(result.correct){setFight(false);await refresh();}
        }catch(err){setMessage(err.message);}finally{setBusy(false);}
      };
      const action=b.repeat?"复测已通过":!b.ready?"复测 "+b.first.next.slice(5):b.first?"间隔复测":"挑战首领";
      const need=n.paths.find(p=>p.focus?.due)||n.paths.find(p=>!p.count&&p.focus);
      const instruction=n.retained?"首次挑战和间隔复测均已通过，也有代码验证记录。":
        n.coverage<2?"还需在 "+(2-n.coverage)+" 个方向完成训练。"+(b.first?"首领题已通过，补齐后自动通关。":"可以先挑战，答对后保留成绩。"):
        !b.first?"已经覆盖 "+n.coverage+" 个方向，答对综合题即可通关。":
        !n.verified?"已通关。内化还需洛谷 AC、算子测试或实验通过报告。":b.ready?"换个场景再算一次，验证能否独立迁移。":"已通关。3 天后会开放另一道题。";
      const laneIcons={algo:"M7 6 1 12l6 6M17 6l6 6-6 6M14 3l-4 18",cuda:"M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3m0 14v3m-6-3v3M2 9h3m-3 6h3m14 0h3m-3-6h3",proof:"M19 8V4H5l8 8-8 8h14v-4",system:"M3 4h18v6H3zM3 14h18v6H3zM6 7h1m-1 10h1"};
      const count=n.paths.reduce((sum,p)=>sum+p.count,0),verified=n.paths.reduce((sum,p)=>sum+p.verifiedCount,0);
      return h("section",{className:"dph-quest","aria-label":n.name+" · 训练详情"},
        h("div",{className:"dph-questHead"},h("h2",null,n.name),h("span",null,n.xp+" XP")),
        h("p",null,n.goal),
        h("div",{className:"dph-tokens"},n.checks.map((flag,j)=>h("span",{key:j,"data-lit":flag,title:checkpoints[j]+(flag?"已达成":"尚未达成")},
          flag?glyph("M5 12l5 5 9-10",14):h("i"),checkpoints[j]))),
        h("div",{className:"dph-questRow"},h("strong",null,"下一步训练"),
          h("button",{onClick:()=>setLog(!log),"aria-expanded":log},count+" 项完成 · "+verified+" 项验证 ",glyph(log?"M6 15l6-6 6 6":"M6 9l6 6 6-6",14))),
        log&&h("div",{className:"dph-receipts"},
          h("small",null,"计分记录 · 每个方向最多展示三项，优先显示代码验证"),
          evidence.map(t=>h("button",{key:t.to.tab+t.id,onClick:()=>open(t.to)},t.source+" · "+t.title+" ↗")),
          b.first&&h("p",null,"首次答对 "+b.first.day+(b.repeat?" · 复测通过 "+b.repeat.day:""))),
        h("div",{className:"dph-trainList"},n.paths.map(p=>{
          const t=p.focus;
          return h("button",{key:p.lane,className:"dph-training","data-next":need===p,"data-pass":p.count>0,disabled:!t,onClick:()=>open(t.to),title:t?.title},
            glyph(laneIcons[p.lane],17),h("span",null,pathNames[p.lane]),
            h("b",null,t?.title||(p.available?"暂无匹配训练":"数据源未连接")),
            h("small",null,p.available?p.count+" 项":"—"),
            t&&h("em",null,t.due?"复习":t.pass?"回看":p===need?"推荐":p.count?"继续":"训练",chevron()));
        })),
        h("div",{className:"dph-encounter",ref:box,"data-won":n.won},
          h("div",{className:"dph-foe"},h(Sentinel,{won:n.won}),
            h("div",null,h("small",null,b.repeat?"间隔复测已完成":b.first?"间隔复测  /  +15 XP":"首领战  /  +25 XP"),h("strong",null,n.boss)),
            !fight&&b.ready&&!b.repeat?h("button",{onClick:()=>{setFight(true);setMessage("");requestAnimationFrame(()=>box.current?.scrollIntoView({block:"nearest"}));}},glyph("M4 3l3 1 10 11-2 2L4 7zM13 18l5-5M17 17l4 4M3 21l5-5m-2-3 5 5m4-10 4-4 2-1-1 4-4 4",16), h("span",null,action)):
            fight?h("button",{onClick:()=>setFight(false)},"收起"):h("small",null,action)),
          h("p",null,instruction),
          fight&&h("form",{onSubmit:verify},b.question,
            h("label",null,h("input",{autoFocus:true,inputMode:"numeric","aria-label":"挑战答案",value:answer,onChange:e=>setAnswer(e.target.value),placeholder:"输入整数答案",required:true,maxLength:9}),
              h("button",{disabled:busy||!answer.trim()},busy?"判定中…":"提交答案"))),
          message&&h("div",{role:"status"},message)));
    }

    function SkillOverview({refreshTick,onTrain,summary,onOpenTab}){
      const [data,setData]=useState(null),[error,setError]=useState("");
      const [active,setActive]=useState(()=>{try{return sessionStorage.getItem("dph:tree:skill")||"";}catch{return "";}});
      const request=React.useRef(0),grid=React.useRef(null);
      const refresh=async()=>{
        const id=++request.current;
        try{
          const next=await apiGet("/mastery");
          if(id===request.current){setData(next);setError("");}
        }catch(err){if(id===request.current)setError(err.message);}
      };
      useEffect(()=>{void refresh();return ()=>{request.current++;};},[refreshTick]);
      const current=data?.nodes.find(n=>n.id===active)||data?.nodes.find(n=>n.battle.first&&n.battle.ready&&!n.battle.repeat)
        ||data?.nodes.find(n=>n.paths.some(t=>t.focus?.due))||data?.nodes.find(n=>!n.won)||data?.nodes[0];
      const select=n=>{
        setActive(n.id);
        try{sessionStorage.setItem("dph:tree:skill",n.id);}catch{}
        if(grid.current.clientWidth<=780)grid.current.querySelector(".dph-quest").scrollIntoView({block:"start"});
      };
      return h(React.Fragment,null,
        data&&h(PlayerStrip,{data}),
        h(CourseTotals,{summary,onOpenTab}),
        data?.offline.length>0&&h("div",{className:"dph-detailHint"},data.offline.map(k=>pathNames[k]).join("、")+" 暂不可用，以下仅统计可用记录。"),
        error?h("div",{className:"dph-error"},error,h("button",{className:"dph-btn",onClick:refresh},"重试")):
        !current?h("div",{className:"dph-empty"},"正在读取训练记录…"):
        h("div",{className:"dph-realmGrid",ref:grid},h(SkillWorld,{data,current,select}),
          h(SkillQuest,{key:current.id,node:current,open:onTrain,refresh})),
        h("details",{className:"dph-how"},h("summary",null,"等级与里程碑怎么算？"),
          h("article",{className:"dph-rules"},
          h("h3",null,"四个方向，六种能力"),
          h("p",null,"每项能力有五个可核对的里程碑，分别是完成训练、通过代码验证、在两个方向训练、首领通关、间隔复测内化。每达成一项点亮一格。格数记录已达成的条件，不能换算成能力百分位。"),
          h("h3",null,"训练量与验证量"),
          h("p",null,"完成训练按不同题目、数学知识点和主线实验去重。算子课程进度按手动标记统计，能力矩阵还会计入在学习中心通过测试的算子。代码验证只统计其中有评测或测试通过记录的项目。能力属性只计入能归类的训练。点击下一步训练旁的数字可查计分来源。"),
          h("h3",null,"训练 · 每个方向最多 20 XP"),
          h("p",null,"每个节点在同一方向的前三项不同训练依次计 10、5、5 XP。算法按题号和标签归类，算子按题号和标题，数学按知识点所属章节，系统按分项实验。每项只归入一个节点，未匹配内容、综合回归和选修保留在原课程，不重复计分。"),
          h("p",null,"题库完成标记、数学知识点自评都能点亮一格。洛谷 AC、学习中心记录的 CUDA 测试通过和系统实验保存的通过报告算作代码验证。分数按当前记录重算，撤销完成或数据源离线可能导致显示值降低。每 50 XP 升一级。"),
          h("h3",null,"通关 · 25 XP"),
          h("p",null,"同一节点覆盖任意两个方向，且首领题答对。可以提前作答，错误会给提示，重复提交不会叠加奖励。"),
          h("h3",null,"内化 · 再得 15 XP"),
          h("p",null,"首次答对 3 天后，在新场景下通过同一能力的复测，并且在这个节点有代码验证记录。这是课程内的阶段标记，不能证明已掌握整个领域。"))));
    }

    function ProgressView({ refreshTick, onOpenTab, onTrain }) {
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
      const events=[["algo","算法活动","var(--dph-accent)"],["cuda","算子首过","var(--dph-accent-cuda)"],["proof","数学标记","var(--dph-accent-proof)"],["learning","实验记录","var(--dph-accent-learn)"]];
      const maxTotal = Math.max(
        1,
        ...daily.map((item) => item.algo + item.learning + (item.cuda||0) + (item.proof || 0)),
      );
      const chartHeight = 85;
      const labelEvery = data.days === 7 ? 1 : data.days === 30 ? 6 : 18;
      const recentAlgo = (data.recent?.algo || []).map((item) => ({
        day: item.day,
        text: `${item.kind === "pass" ? "通过" : item.kind === "fail" ? "未通过" : item.kind === "open" ? "打开" : item.kind==="done"?"标记完成":item.kind==="undo"?"撤销完成":item.kind} ${platformLabel(item.platform)} ${item.pid}${item.detail ? ` · ${item.detail}` : ""}`,
      }));
      const recentLearn = (data.recent?.learning || []).map((item) => ({
        day: item.day,
        text: `${item.lessonId || "学习"} · ${item.covered || item.event}`,
      }));
      const recentProof = (data.recent?.proof || []).map((item) => ({
        day: item.day,
        text: `数学 · ${item.covered || item.event}`,
      }));
      const recent = [...recentAlgo, ...recentLearn, ...recentProof, ...(data.recent?.cuda||[])]
        .sort((left, right) => (left.day < right.day ? 1 : left.day > right.day ? -1 : 0))
        .slice(0, 10);

      return h(
        "div",
        { className: "dph-realm dph-progress" },
        h(SkillOverview,{refreshTick:refreshTick+localTick,onTrain,summary,onOpenTab}),
        error&&h("div",{className:"dph-error"},error),
        h(
          "div",
          { className: "dph-progressHead" },
          h("h2", { className: "dph-progressTitle" }, "学习趋势"),
          h(
            "span",
            { className: "dph-progressMeta" },
            loading ? "刷新中…" : "近 "+data.days+" 天活跃 "+summary.activeInRange+" 天 · 连续 "+summary.streakDays+" 天 · 累计 "+summary.activeDays+" 天",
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
              onClick: () => {clearApiCache();setLocalTick((value)=>value+1);},
            },
            "刷新",
          ),
        ),
        h("div",{className:"dph-card"},
          h("div",{className:"dph-cardHead"},
            h("div",{className:"dph-legend"},events.map(([k,title,color])=>h("span",{key:k},h("i",{className:"dph-legendDot",style:{background:color}}),title+" "+daily.reduce((v,d)=>v+(d[k]||0),0)))),
            h("span",{className:"dph-cardSub"},"各类活动次数，不计入经验")),
          h("div",{className:"dph-chart"},daily.map(d=>h("div",{className:"dph-chartCol",key:d.day,
            title:[d.day,...events.map(([k,title])=>title+" "+(d[k]||0))].join(" · ")},
            h("div",{className:"dph-chartStack"},events.some(([k])=>d[k])?events.map(([k,,color])=>d[k]?h("div",{key:k,className:"dph-chartBar",style:{height:Math.max(2,Math.round(d[k]*chartHeight/maxTotal))+"px",background:color}}):null):h("div",{className:"dph-chartBar is-empty"}))))),
          h("div",{className:"dph-chartLabels"},daily.map((d,i)=>h("div",{className:"dph-chartLabel",key:d.day},(i%labelEvery===0||i===daily.length-1)?d.day.slice(5):"")))),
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
              `页面累计计时（含停留） ${formatDuration(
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
              coachLoading ? "生成中…" : coach?"重新生成":"生成建议",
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
                  coachLoading ? "AI 教练正在看你的进度…" : "点击生成建议，获取针对当前学习进度的训练安排。",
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
                : h("div", { className: "dph-cardSub" }, "CUDA 实验机 暂不可达"),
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
                h("span", { className: "dph-cardTitle" }, "系统设计项目进度"),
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
                ...(learn?.stages||[]).map(stage=>h("details",{key:stage.id,className:"dph-stageReport"},
                  h("summary",null,stage.name,h("span",null,stage.pointsLearned+" / "+stage.pointsTotal)),
                  stage.lessons.map(lesson=>h("button",{key:lesson.id,onClick:()=>onTrain({tab:"system",id:lesson.id})},
                    lesson.title,h("span",null,lesson.status==="done"?"已自验":lesson.status==="learning"?"草稿":"未开始"))))),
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

    // Read the exact Markdown section, including its subsections. A translated
    // guide need not share the original headings, so only index the original.
    function bookContents(doc) {
      if (!doc) return [];
      if (doc.doc.kind === "pdf") return doc.sections.map(([level, title, page]) => ({ level, title, page }));
      const entries = [];
      let fence = "";
      for (const match of doc.source.matchAll(/^(#{1,6}[ \t]+|`{3,}|~{3,})(.*)$/gm)) {
        if (match[1][0] !== "#") {
          if (!fence) fence = match[1];
          else if (match[1].startsWith(fence)) fence = "";
        } else if (!fence) {
          entries.push({ level: match[1].trim().length, title: match[2].trim(), offset: match.index });
        }
      }
      return entries;
    }


    function choice(label, active, onClick, key = label) {
      return h("button", { key, type: "button", className: "dph-choice", "aria-current": active, onClick }, label);
    }

    function CoursePractice({ lesson, selected, onSelect }) {
      const question = lesson.questions.find((q) => q.id === selected) || lesson.questions[0];
      return h(React.Fragment, null,
        h("div", { className: "dph-row" }, lesson.questions.map((q, i) =>
          choice(`练习 ${i + 1}`, q === question, () => onSelect(q.id), q.id))),
        h("section", { key: question.id },
          h("h2", null, question.title),
          h(RichText, { text: question.prompt }),
          question.hints.map((hint, i) => h("details", { className: "dph-detailsBox", key: i },
            h("summary", null, `提示 ${i + 1}`), h(RichText, { text: hint }))),
          h("details", { className: "dph-check" },
            h("summary", null, "核对解法与评分要点"),
            h(RichText, { text: question.answer }),
            h("ul", null, question.rubric.map((line, i) => h("li", { key: i }, line)))),
        ),
      );
    }

    function CourseResults({ lessons, query, open }) {
      const matches = useMemo(() => {
        const terms = query.toLowerCase().split(/\s+/);
        const found = [];
        for (const lesson of lessons.values()) {
          lesson.units.forEach((unit, index) => {
            const label = [lesson.title, unit.title, unit.source?.section].join(" ").toLowerCase();
            if (terms.every((term) => label.includes(term))) found.push({ lesson, unit, index });
          });
        }
        return found;
      }, [lessons, query]);
      return h("div", { className: "dph-results" },
        h("small", { className: "dph-groupLabel", role: "status" }, matches.length ? `找到 ${matches.length} 个学习点` : "没有匹配的章节或学习点"),
        matches.map(({ lesson, unit, index }) => h("button", {
          className: "dph-choice dph-hit", key: lesson.id + ":" + index,
          onClick: () => open({ lessonId: lesson.id, pointIndex: index + 1 }),
        }, h("small", null, lesson.title, unit.advanced && " · 进阶"), unit.title)));
    }

    function GraphSubjectView({ subject, refreshTick, target }) {
      const path = "/math-proof";
      const coachSubject = "proof";
      const storageKey = `dph:position:${subject}`;
      const [position, setPosition] = useState(() => {
        if(target?.lessonId)return target;
        try { return JSON.parse(localStorage.getItem(storageKey)) || {}; }
        catch { return {}; }
      });
      const [course, setCourse] = useState(null);
      const [page, setPage] = useState("lesson");
      const [expanded, setExpanded] = useState(false);
      const [query, setQuery] = useState("");
      const [pending, setPending] = useState(false);
      const [error, setError] = useState("");
      const [tick, setTick] = useState(0);
      const [coach, setCoach] = useState({});
      const [drafts, setDrafts] = useState(() => {
        try { return JSON.parse(sessionStorage.getItem(`${storageKey}:drafts`)) || {}; }
        catch { return {}; }
      });
      useEffect(() => {
        try { sessionStorage.setItem(`${storageKey}:drafts`, JSON.stringify(drafts)); }
        catch { /* Keep drafts in memory if session storage is unavailable. */ }
      }, [drafts]);
      const reader = React.useRef(null);
      const outline = React.useRef(null);
      const coachRequest = React.useRef(0);
      const loadCoach = async (force) => {
        const request = ++coachRequest.current;
        setCoach((prev) => ({ ...prev, loading: true, error: "" }));
        try {
          const result = await apiPost("/coach/plan", { subject: coachSubject, force });
          if (request === coachRequest.current) setCoach({ result });
        } catch (err) {
          if (request === coachRequest.current) setCoach({ error: err.message });
        }
      };
      useEffect(() => {
        let cancelled = false;
        setError("");
        Promise.all([apiGet(path), apiGet(`${path}/plan`)])
          .then(([overview, plan]) => {
            if (cancelled) return;
            setCourse({ stages: overview.stages, progress: overview.progress, plan });
          })
          .catch((err) => { if (!cancelled) setError(err.message); })
          .finally(() => { if (!cancelled) setPending(false); });
        return () => { cancelled = true; };
      }, [path, refreshTick, tick]);
      useEffect(() => {
        if (page === "plan") loadCoach(false);
      }, [page, tick, refreshTick]);
      const lessons = useMemo(() => new Map((course?.stages || []).flatMap((stage) =>
        stage.lessons.map((lesson) => [lesson.id, lesson]))), [course]);
      const today = course?.plan.todayPlan.topics.flatMap((group) => group.problems) || [];
      const lesson = lessons.get(position.lessonId) || lessons.get(today[0]?.lessonId) || lessons.values().next().value;
      const stage = course?.stages.find((s) => s.lessons.includes(lesson));
      const firstPending = (l) => l.units.findIndex((_, i) => !l.learnedPoints.includes(i + 1)) + 1 || 1;
      const number = lesson && (position.lessonId === lesson.id && lesson.units[position.pointIndex - 1]
        ? position.pointIndex : firstPending(lesson));
      const unit = lesson?.units[number - 1];
      const unitId = `${lesson?.id}:${number}`;
      useEffect(() => {
        if (!lesson) return;
        if (position.lessonId !== lesson.id || position.pointIndex !== number) {
          setPosition({ ...position, lessonId: lesson.id, pointIndex: number });
        }
        try { localStorage.setItem(storageKey, JSON.stringify({ lessonId: lesson.id, pointIndex: number })); }
        catch { /* Private browsing may disable storage. */ }
        const current = outline.current.querySelector(".dph-steps [aria-current=true]");
        if (current) {
          current.closest("details").open = true;
          current.scrollIntoView({ block: "nearest" });
        }
      }, [unitId, query === ""]);
      useEffect(() => { if (reader.current) reader.current.scrollTop = 0; }, [unitId, page, position.questionId]);
      if (!course) return h("div", { className: error ? "dph-error" : "dph-empty" }, error || "读取课程…");
      const { stages, progress, plan } = course;
      const learned = lesson.learnedPoints.includes(number);
      const question = lesson.questions.find((q) => q.id === position.questionId) || lesson.questions[0];
      const open = ({ lessonId, pointIndex, questionId }) => {
        setQuery("");
        setPosition({ lessonId, pointIndex, questionId });
        setPage(questionId ? "practice" : "lesson");
        setExpanded(false);
      };
      const toggle = async () => {
        setPending(true);
        setError("");
        try {
          await apiPost(`${path}/toggle`, { lessonId: lesson.id, pointIndex: number, learned: !learned });
          setTick((n) => n + 1);
        } catch (err) {
          setError(err.message);
          setPending(false);
        }
      };
      const complete = (l) => l.learnedPoints.length === l.units.length;
      const available = (l) => l.requires.every((id) => complete(lessons.get(id)));
      const next = [...lessons.values()].find((l) => l !== lesson && !complete(l) && available(l));
      const draft = drafts[unitId] || "";
      const context = position.questionId
        ? `${lesson.title} / ${question.title}\n${question.prompt}\n评分依据：${question.rubric.join("；")}`
        : [
            `${stage.title} / ${lesson.title} / ${unit.title}`,
            unit.explanation, `随堂题：${unit.challenge}`, `核对依据：${unit.solution}`,
            draft && `我的随堂作答：${draft}`,
          ].filter(Boolean).join("\n");
      return h("div", { className: "dph-course" },
        h("div", { className: "dph-workbook" },
          h("nav", { ref: outline, className: `dph-outline${expanded ? " expanded" : ""}`, "aria-label": "课程路径" },
            h("div", { className: "dph-outlineTop" },
              h("div", { className: "dph-row dph-between" },
                h("strong", null, "数学"),
                h("small", null, `已学 ${progress.pointsLearned} / ${progress.pointsTotal}`),
                h("button", { className: "dph-btn dph-mobile", onClick: () => setExpanded(!expanded) }, expanded ? "收起" : "目录")),
              h("div", { className: "dph-bar" }, h("div", { className: "dph-barFill", style: { width: `${progress.percent}%` } })),
              h("input", { className: "dph-search", type: "search", value: query, placeholder: "搜索章节、学习点或原文标题",
                "aria-label": "搜索课程", onChange: (event) => setQuery(event.target.value) })),
            query.trim() ? h(CourseResults, { lessons, query: query.trim(), open }) : stages.map((s) => h("details", { key: s.id, open: stage === s },
              h("summary", null, h("small", null, `${s.lessons.filter(complete).length}/${s.lessons.length} 节`), s.title),
              s.lessons.map((l) => h(React.Fragment, { key: l.id },
                choice([l.title, h("small", { key: "count" }, available(l) ? `${l.learnedPoints.length}/${l.units.length}` : "先修")],
                  l === lesson, () => open({ lessonId: l.id }), l.id),
                l === lesson && h("div", { className: "dph-steps" }, l.units.map((u, i) =>
                  h(React.Fragment, { key: i },
                    i === 0 && h("span", { className: "dph-groupLabel" }, "基础"),
                    u.advanced && !l.units[i - 1].advanced && h("span", { className: "dph-groupLabel" }, "进阶专题"),
                    choice([h("small", { key: "n" }, l.learnedPoints.includes(i + 1) ? "已学" : String(i + 1).padStart(2, "0")), u.title],
                      number === i + 1, () => open({ lessonId: l.id, pointIndex: i + 1 }), i)))),
              )),
            )),
          ),
          h("div", { className: "dph-page" },
            h("div", { className: "dph-readerTop" },
              h("small", null, stage.shortTitle || stage.title, " / ", lesson.title),
              h("div", { className: "dph-row" },
                choice("讲解", page === "lesson", () => open({ lessonId: lesson.id, pointIndex: number })),
                choice("章节练习", page === "practice", () => open({ lessonId: lesson.id, pointIndex: number, questionId: question.id })),
                choice("AI 教练", page === "coach", () => setPage("coach")),
                choice("学习计划", page === "plan", () => setPage("plan")))),
            h("div", { className: "dph-read", ref: reader },
              error && h("div", { className: "dph-error" }, error),
              h("div", { className: "dph-sheet", key: unitId },
                page === "lesson" && h(React.Fragment, null,
                  h("small", null, unit.advanced ? "进阶专题" : "基础", " · ", number, " / ", lesson.units.length),
                  h("h2", null, unit.title),
                  lesson.requires.length > 0 && h("div", { className: "dph-row" },
                    h("small", null, "先修"),
                    lesson.requires.map((id) => choice(lessons.get(id).title + (complete(lessons.get(id)) ? " · 已学" : ""), false,
                      () => open({ lessonId: id }), id))),
                  h(RichText, { text: unit.explanation }),
                  h("div", { className: "dph-check" },
                    h("h3", null, unit.advanced ? "迁移练习" : "动手推导"),
                    h(RichText, { text: unit.challenge }),
                    h("textarea", { className: "dph-write", value: draft, placeholder: "写下你的推导或判断，切到 AI 教练可带上作答…",
                      onChange: (event) => setDrafts({ ...drafts, [unitId]: event.target.value }) }),
                    h("details", null, h("summary", null, "核对思路"), h(RichText, { text: unit.solution })),
                    choice("请教练看我的思路", false, () => {
                      setPosition({ lessonId: lesson.id, pointIndex: number });
                      setPage("coach");
                    })),
                  unit.source && h("small", null, "论文工作台 · 书籍与讲义 · 数学 / ", unit.source.section),
                  h("footer", { className: "dph-row dph-between" },
                    h("button", { className: `dph-btn${learned ? "" : " primary"}`, disabled: pending, onClick: toggle },
                      pending ? "保存中…" : learned ? "已学 · 撤销" : "标记已学"),
                    number > 1 && choice("上一点", false, () => open({ lessonId: lesson.id, pointIndex: number - 1 })),
                    number < lesson.units.length
                      ? choice("下一点 →", false, () => open({ lessonId: lesson.id, pointIndex: number + 1 }))
                      : next && choice(`接着学：${next.title} →`, false, () => open({ lessonId: next.id })))),
                page === "practice" && h(CoursePractice, { lesson, selected: question.id,
                  onSelect: (questionId) => setPosition({ lessonId: lesson.id, pointIndex: number, questionId }) }),
                page === "coach" && h("small", null, position.questionId ? `章节练习 · ${question.title}` : `当前学习点 · ${unit.title}`),
              ),
              h("div", { className: "dph-sheet", hidden: page !== "coach" },
                h(StudyCoachPanel, { key: lesson.id, subject: coachSubject, itemId: lesson.id, title: lesson.title,
                  context, refreshTick, onChanged: () => setTick((n) => n + 1) })),
              page === "plan" && h(SubjectPlanView, {
                plan, coachPlan: coach.result, coachPlanLoading: coach.loading, coachPlanError: coach.error,
                onCoach: loadCoach, onOpenItem: open,
                onOpenStage: (id) => {
                  const group = stages.find((s) => s.id === id).lessons;
                  const target = group.find((l) => available(l) && !complete(l)) || group.find((l) => !complete(l)) || group[0];
                  open({ lessonId: target.id });
                },
              }),
            ),
          ),
        ),
      );
    }

    function ReadingCoach({ subject, book, section, content, refreshTick }) {
      const [page, setPage] = useState(section?.page || 1);
      const [excerpt, setExcerpt] = useState(null);
      const [error, setError] = useState("");
      const pdf = book.kind === "pdf";
      useEffect(() => {
        if (!pdf) return;
        let active = true;
        setError("");
        apiGet(`/materials/doc?subject=${subject}&id=${encodeURIComponent(book.id)}&page=${page}`)
          .then((result) => { if (active) setExcerpt(result); })
          .catch((err) => { if (active) setError(err.message); });
        return () => { active = false; };
      }, [book, page, subject]);
      const text = pdf ? excerpt?.text : content;
      return h(React.Fragment, null,
        h("h3", null, section?.title || book.title),
        pdf && h("form", { className: "dph-row", onSubmit: (e) => {
          e.preventDefault();
          setPage(Number(e.currentTarget.elements.page.value));
        } }, "PDF 第 ", h("input", { className: "dph-btn", type: "number", name: "page", defaultValue: page, required: true,
          min: 1, max: excerpt?.pageCount, style: { width: 80 } }), " 页",
          h("button", { className: "dph-btn" }, "读取该页")),
        error ? h("div", { className: "dph-error" }, error)
          : pdf && excerpt?.page !== page ? "读取原文…" : h(React.Fragment, null,
            !text?.trim() && h("p", null, "该页没有可提取的文字，请选择其他页或粘贴原文。"),
            h(StudyCoachPanel, { subject: subject === "math" ? "proof" : "system", itemId: `reading-${book.id}`,
              title: book.title, refreshTick, context: [book.title, section?.title, pdf && `PDF 第 ${page} 页`,
                text?.slice(0, 4500)].filter(Boolean).join("\n") })));
    }

    function pdfUrl(doc, view, index, page) {
      const part = view === "part" && index >= 0;
      const edition = part ? `&zh=${index}` : view === "full" ? "&zh=-1" : "";
      return `${doc.fileUrl}${edition}#navpanes=0&view=FitH&page=${part ? 1 : page || 1}`;
    }

    function PdfActions({ subject, id, index, view, setView }) {
      const [result, setResult] = useState(null);
      const [error, setError] = useState("");
      const [request, setRequest] = useState({});
      useEffect(() => {
        let active = true, timer;
        const load = async (command) => {
          try {
            const data = await apiPost("/materials/pdf", { subject, id, section: index, ...command });
            if (!active) return;
            setResult(data);
            const target = request.index === -1 ? "full" : "part";
            if (request.action === "start" && data[target]?.state === "ready") setView(target);
            if ([data.full, data.part].some(s => s?.state === "running")) timer = setTimeout(() => load({}), 2000);
          } catch (err) {
            if (active) setError(err.message);
          }
        };
        setError("");
        load(request);
        return () => { active = false; clearTimeout(timer); };
      }, [subject, id, index, request]);
      const button = (key, status) => {
        const full = key === "full";
        if (status.state === "ready") return choice(view === key ? "返回原文" : full ? "中文全文" : "中文本节",
          view === key, () => setView(view === key ? "original" : key));
        if (status.state === "running") return choice(`翻译 ${status.progress}% · 停止`, true,
          () => setRequest({ action: "stop", index: status.index }));
        return choice(full ? "翻译全文" : "翻译本节", false, () => {
          if (window.confirm(`将 PDF 第 ${status.start}–${status.end} 页的正文发送给翻译模型，按用量计费。生成中文 PDF？`))
            setRequest({ action: "start", index: status.index });
        });
      };
      const { full, part } = result || {};
      const running = [full, part].find(s => s?.state === "running");
      const message = error || part?.error || full?.error;
      const warning = view === "part" ? part?.warning : view === "full" ? full?.warning : "";
      return h(React.Fragment, null,
        running ? button(running === full ? "full" : "part", running)
          : full && h(React.Fragment, null,
            part && full.state !== "ready" && (part.start !== full.start || part.end !== full.end) && button("part", part),
            button("full", full)),
        warning && h("small", { role: "status" }, warning),
        message && h("small", { role: "status", className: "dph-error" }, message));
    }


    function readingStateOf(states, id) {
      return (states && states[id] && states[id].state) || "";
    }

    function ReadingStatusToggle({ value, onChange }) {
      return h("div", { className: "dph-readState", role: "group", "aria-label": "阅读状态" },
        [["", "未读"], ["read", "已读"], ["deep", "精读"]].map(([key, label]) =>
          h("button", { key: key || "none", type: "button", "aria-current": value === key,
            className: `dph-choice dph-state-${key || "none"}`,
            onClick: () => { if (value !== key) onChange(key); } }, label)));
    }


    function ReadingPath({ subject, refreshTick }) {
      const store = `dph:reading:${subject}`;
      const [library, setLibrary] = useState(null);
      const [routeState, setRouteState] = useState({ states: {} });
      const [showSections, setShowSections] = useState(true);
      const [area, setArea] = useState("");
      const [file, setFile] = useState(null);
      const [error, setError] = useState("");
      const [expanded, setExpanded] = useState(false);
      const [query, setQuery] = useState("");
      const [view, setView] = useState("original");
      const [position, setPosition] = useState(() => {
        try { return JSON.parse(localStorage.getItem(store)) || {}; }
        catch { return {}; }
      });
      const outline = React.useRef(null);
      useEffect(() => {
        let active = true;
        setError("");
        Promise.all([
          apiGet(`/materials?subject=${subject}`),
          apiGet(`/reading/state?subject=${subject}`).catch(() => ({ states: {} })),
        ]).then(([materials, state]) => {
          if (!active) return;
          setLibrary({
            baseById: new Map((materials.docs || []).map((doc) => [doc.id, doc])),
            routes: materials.routes || [],
          });
          setRouteState({ states: state.states || {} });
        }).catch((err) => { if (active) setError(err.message); });
        return () => { active = false; };
      }, [subject, refreshTick]);
      const byId = library?.baseById;
      const routes = useMemo(() => (library?.routes || []).map(route => ({
        ...route, ids: route.ids.filter(key => byId.has(key)),
      })).filter(route => route.ids.length), [library, byId]);
      const ordered = useMemo(
        () => routes.flatMap((route) => route.ids.map((key) => byId.get(key))).filter(Boolean),
        [routes, byId],
      );
      const areas = useMemo(() => {
        const map = new Map();
        for (const route of routes) if (route.area) map.set(route.area, (map.get(route.area) || 0) + route.ids.length);
        return map;
      }, [routes]);
      const book = byId?.get(position.id) || ordered[0];
      const id = book?.id;
      const doc = file && file.doc.id === id ? file : null;
      const sections = useMemo(() => bookContents(doc), [doc]);
      const index = position.id === id && sections[position.index] ? position.index : -1;
      const section = sections[index];
      const pdf = book?.kind === "pdf";
      useEffect(() => {
        if (!id) {
          setFile(null);
          return undefined;
        }
        let active = true;
        setError("");
        apiGet(`/materials/doc?subject=${subject}&id=${encodeURIComponent(id)}`)
          .then((result) => { if (active) setFile(result); })
          .catch((err) => { if (active) setError(err.message); });
        return () => { active = false; };
      }, [subject, id, refreshTick]);
      useEffect(() => {
        if (!doc || query) return;
        const target = outline.current.querySelector(".dph-steps [aria-current=true]") || outline.current.querySelector(".dph-currentBook");
        if (target) {
          target.closest("details").open = true;
          target.scrollIntoView({ block: "nearest" });
        }
      }, [doc, index, query, expanded, showSections]);
      if (!library) return h("div", { className: "dph-empty" }, error || "读取路线…");
      if (!book) return h("div", { className: "dph-empty" }, "路线中没有资料。");
      const open = (docId, sectionIndex = -1) => {
        const location = { id: docId, index: sectionIndex };
        setPosition(location);
        setShowSections(true);
        setExpanded(false);
        setQuery("");
        if (area && !routes.some((route) => route.area === area && route.ids.includes(docId))) setArea("");
        setView(view === "full" && docId === id ? "full" : "original");
        try { localStorage.setItem(store, JSON.stringify(location)); } catch { /* ignore */ }
      };
      const markBook = async (docId, state) => {
        try {
          const result = await apiPost("/reading/mark", { subject, id: docId, state });
          setRouteState((previous) => {
            const states = { ...previous.states };
            if (result.state) states[docId] = result.state;
            else delete states[docId];
            return { ...previous, states };
          });
        } catch (err) {
          window.alert(err.message);
        }
      };
      const stateOf = (docId) => readingStateOf(routeState.states, docId);
      const ordinal = ordered.indexOf(book);
      const term = query.trim().toLowerCase();
      const matches = (text) => String(text || "").toLowerCase().includes(term);
      const end = section && !pdf ? sections.find((entry) => entry.offset > section.offset && entry.level <= section.level) : null;
      const mode = subject === "math" ? "课程与教材" : "原著与课程";
      const content = doc && !pdf && section ? doc.source.slice(section.offset, end?.offset) : doc?.source;
      const currentState = stateOf(id);
      return h("div", { className: "dph-course dph-library" },
        h("div", { className: "dph-workbook" },
          h("nav", { className: `dph-outline${expanded ? " expanded" : ""}`, ref: outline, "aria-label": mode },
            h("div", { className: "dph-outlineTop" },
              h("div", { className: "dph-row dph-between" },
                h("strong", null, mode),
                h("div", { className: "dph-row" },
                  sections.length > 0 && choice(showSections ? "收起章节" : "展开章节", false, () => setShowSections(!showSections)),
                  h("button", { className: "dph-btn dph-mobile", onClick: () => setExpanded(!expanded) }, expanded ? "收起" : "目录"))),
              h("input", { type: "search", className: "dph-search", placeholder: "搜索书名、课程或当前目录", value: query,
                "aria-label": "搜索原著", onChange: (e) => setQuery(e.target.value) }),
              areas.size > 0 && h("select", { className: "dph-btn dph-area", "aria-label": "阅读方向", value: area,
                onChange: e => { setArea(e.target.value); setQuery(""); outline.current.scrollTop = 0; } },
                h("option", { value: "" }, "全部方向"),
                Array.from(areas, ([name, count]) => h("option", { key: name, value: name }, `${name} · ${count}`)))),
            routes.map((route) => {
              if (area && area !== route.area) return null;
              const ids = route.ids.filter((key) => matches(route.title) || matches(byId.get(key).title)
                || matches(key) || matches(byId.get(key).author || "")
                || (key === id && sections.some((s) => matches(s.title))));
              return ids.length > 0 && h("details", { key: route.title, open: Boolean(term) || ids.includes(id) },
                h("summary", null, route.title),
                h("p", { className: "dph-routeGoal" }, route.goal),
                ids.map((key) => h(React.Fragment, { key },
                  h("button", { className: `dph-choice${key === id ? " dph-currentBook" : ""}`, "aria-current": key === id,
                    onClick: () => open(key) }, byId.get(key).title.replace(/^(OSTEP|Computer Networks: A Systems Approach) · /, "")),
                  key === id && (showSections || term) && sections.length > 0 && h("div", { className: "dph-steps" }, sections.map((s, i) =>
                    (matches(s.title) || matches(book.title) || matches(route.title)) &&
                    h("button", { key: i, className: "dph-choice dph-bookSection", "aria-current": index === i,
                      style: { "--indent": Math.min(s.level - 1, 3) }, onClick: () => open(id, i) },
                    s.title, pdf && h("small", null, s.page)))))));
            })),
          h("div", { className: "dph-page" },
            h("div", { className: "dph-readerTop" },
              h("strong", null, book.title),
              h("div", { className: "dph-row" },
                h(ReadingStatusToggle, { value: currentState, onChange: (next) => markBook(id, next) }),
                section && choice("回到开头", false, () => open(id)),
                doc && !doc.missing && (pdf ? h(PdfActions, { key: `${id}:${index}`, subject, id, index, view, setView })
                  : doc.zh ? choice(view === "zh" ? "返回原文" : "中文翻译", view === "zh",
                    () => setView(view === "zh" ? "original" : "zh"))
                  : book.language !== "zh" && choice(view === "translating" ? "翻译中…" : "翻译全文", false, async () => {
                    if (view === "translating" || !window.confirm("将全文发送给翻译模型，按用量计费。继续？")) return;
                    setView("translating");
                    try {
                      const translated = await apiPost("/materials/translate", { subject, id });
                      setFile(current => current?.doc.id === id ? translated : current);
                      setView(current => current === "translating" ? "zh" : current);
                    } catch (err) {
                      setView(current => current === "translating" ? "original" : current);
                      window.alert(err.message);
                    }
                  })),
                !doc?.missing && choice("AI 教练", view === "coach", () => setView(view === "coach" ? "original" : "coach")))),
            error ? h("div", { className: "dph-error" }, error)
              : !doc ? h("div", { className: "dph-empty" }, "正在打开原文…")
              : doc.missing ? h("div", {className:"dph-empty"},
                  h("p", null, "本地还没有这份资料。"),
                  /^https:\/\//.test(book.sourceUrl || "") && h("a", { href: book.sourceUrl, target: "_blank", rel: "noreferrer" }, "前往原站阅读 ↗"),
                  h("p", null, "如需在工作台内阅读，请将获授权的文件放到学习目录下的 materials/" + subject + "/" + id + "/" + book.file))
              : pdf && view !== "coach"
                ? h("iframe", { key: `${id}:${index}:${view}`, title: book.title,
                    src: pdfUrl(doc, view, index, section?.page) })
                : h("div", { className: "dph-read", key: `${id}:${index}:${view}` },
                  h("div", { className: "dph-sheet" }, view === "coach"
                    ? h(ReadingCoach, { subject, book, section, content, refreshTick })
                    : h(RichText, { text: view === "zh" ? doc.zh : content }))),
            h("footer", null,
              index >= 0 ? choice("上一节", false, () => open(id, index - 1))
                : ordinal > 0 && choice("上一篇", false, () => open(ordered[ordinal - 1].id)),
              h("small", null, section?.title || book.author || book.title, " · ",
                /^https?:/.test(book.sourceUrl || "") ? h("a", { href: book.sourceUrl, target: "_blank", rel: "noreferrer" }, "出处") : book.license),
              index + 1 < sections.length ? choice("下一节", false, () => open(id, index + 1))
                : ordinal + 1 < ordered.length && choice("下一篇", false, () => open(ordered[ordinal + 1].id))))));
    }

    const labKey = l => "system:" + l.id;

    function CapacityBench() {
      const [size,setSize] = useState(1024);
      const [overhead,setOverhead] = useState(32);
      const [read,setRead] = useState(90);
      const [ram,setRam] = useState(64);
      const entries = 2**40 / size;
      const index = entries*(32+overhead)/2**30;
      const slider = (name,value,set,min,max,step,unit) =>
        h("label",null,name,h("b",null,value+" "+unit),
          h("input",{type:"range",min,max,step,value,onChange:e=>set(Number(e.target.value))}));
      return h("div",{className:"dph-capacity"},
        h("div",{className:"dph-sliders"},
          slider("平均值",size,setSize,256,4096,256,"B"),
          slider("每键额外开销",overhead,setOverhead,8,96,8,"B"),
          slider("点查占比",read,setRead,50,98,1,"%"),
          slider("可用内存",ram,setRam,16,128,16,"GiB")),
        h("div",{className:"dph-labLine"},h("strong",null,"全量索引 "+index.toFixed(1)+" GiB"),
          h("span",null,(entries/1e8).toFixed(2)+" 亿键 · 剩余 "+(ram-index).toFixed(1)+" GiB")),
        h("div",{className:"dph-budget"},h("div",{style:{width:Math.min(100,index/ram*100)+"%",background:index>=ram?"#d97706":"var(--brand)"}})),
        h("p",null,index>=ram?"索引已用尽预算。若只为每个数据块保存一个边界键，代价是什么？":"剩余空间还要分给缓存、写缓冲、进程与内核。"),
        h("small",null,"每秒有效值流量 · 读 "+((read+32)*1000*size/2**20).toFixed(1)+" MiB · 写 "+((99-read)*1000*size/2**20).toFixed(1)+" MiB。固定 1% 扫描，按 32 条全命中估算，不含键、压缩、放大和缓存影响。此处仅做估算，不计为实测。"));
    }

    function LabCoach({lab, draft, context, modes}) {
      const [mode,setMode]=useState(0);
      const [question,setQuestion]=useState("");
      const [pending,setPending]=useState(false);
      const [reply,setReply]=useState("");
      return h("details",null,h("summary",null,"AI 陪练与评审"),
        h("p",null,"提交时会发送本节题目、学习进度、初稿和当前表单。请先移除敏感数据。教练的回复不计入自验。"),
        h("div",{className:"dph-labLine"},
        h("select",{className:"dph-select","aria-label":"陪练方式",value:mode,disabled:pending,onChange:e=>setMode(Number(e.target.value))},
          modes.map((m,i)=>h("option",{key:i,value:i},m.label))),
        h("input",{className:"dph-input","aria-label":"我的卡点或回答",value:question,maxLength:1000,disabled:pending,placeholder:"我的卡点或回答（选填）",onChange:e=>setQuestion(e.target.value)}),
        h("button",{type:"button",className:"dph-btn",disabled:pending,onClick:async()=>{
          setPending(true);
          try {
            const result=await apiPost("/coach/ask",{subject:"system",id:"review-"+lab.id,title:"架构评审 · "+lab.title,
              question:[modes[mode].prompt,question.trim()].filter(Boolean).join("\n"),
              context:[lab.task,lab.teaching.concept,lab.teaching.question,lab.test,lab.metric,lab.decision,context,
                draft.report&&(draft.report.stale?"报告过期":draft.report.passed?"函数测试通过":"函数测试未通过"),
                "当前记录",draft.test,draft.metric,draft.decision,draft.trace,draft.incident].filter(Boolean).join("\n").slice(0,5900)});
            setReply(result.answer);
            setQuestion("");
          } catch(e) { setReply(e.message); }
          finally { setPending(false); }
        }},pending?"思考中…":"提交给教练")),
        reply && h(RichText,{text:reply}));
    }

    function LabWorkspace({lab,command,guardRef,onNote,record,finish,reviewAgain}){
      const host=React.useRef(null),editor=React.useRef(null),docs=React.useRef(new Map());
      const {appearance,activeFont,controls}=useEditorAppearance(editor);
      const frame=React.useRef(0);
      const shortcuts=React.useRef({});
      const [lib,setLib]=useState(null),[files,setFiles]=useState([]),[name,setName]=useState("");
      const [pending,setPending]=useState(""),[message,setMessage]=useState(""),[error,setError]=useState("");
      const [focus,setFocus]=useState(""),[feedback,setFeedback]=useState(null),[note,setNote]=useState("");
      const [solo,setSolo]=useState(false),[report,setReport]=useState(null);
      const [,redraw]=useState(0);
      const file=files.find(f=>f.name===name);
      const current=docs.current.get(name);
      const changed=d=>!!d?.dirty;
      const dirty=()=>Array.from(docs.current.values()).some(changed);

      guardRef.current=()=>!pending&&(!(dirty()||note.trim())||window.confirm("未保存的代码或笔记会丢失，确定切换？"));
      const perform=async(job,fn)=>{
        if(pending)return;
        setError("");setMessage("");setPending(job);
        try{await fn();}catch(e){setError(e.message||String(e));}finally{setPending("");}
      };
      const openFile=(path,reload=false)=>{
        if(!reload&&docs.current.has(path)){setName(path);setError("");setMessage("");return;}
        if(reload&&changed(current)&&!window.confirm("重新载入将丢弃当前文件的未保存内容，确定继续？"))return;
        return perform("读取源码",async()=>{
          const data=await apiPost("/system-design/source",{action:"read",id:lab.id,name:path});
          const text=data.code.replace(/\r\n/g,"\n");
          docs.current.set(data.name,{text,saved:text,digest:data.digest});
          setFiles(data.files);setName(data.name);
        });
      };
      useEffect(()=>{
        let live=true;
        loadCodeMirror().then(m=>{if(live)setLib(m);}).catch(e=>setError(e.message));
        openFile();
        const guard=e=>{if(dirty()||shortcuts.current.note){e.preventDefault();e.returnValue="";}};
        window.addEventListener("beforeunload",guard);
        return ()=>{live=false;window.removeEventListener("beforeunload",guard);cancelAnimationFrame(frame.current);editor.current?.destroy();editor.current=null;guardRef.current=null;};
      },[]);
      useEffect(()=>{
        if(!current||!lib)return;
        const {EditorView,EditorState,basicSetup,keymap,Prec}=lib;
        const language=name.endsWith(".py")?lib.python:name.endsWith(".slt")?lib.sql:name.endsWith(".go")?lib.go:name.endsWith(".rs")?lib.rust:lib.cpp;
        if(!language){setError("请刷新页面加载新版编辑器");return;}
        const state=current.state||EditorState.create({doc:current.text,extensions:[
          basicSetup,language(),lib.syntaxHighlighting(editorHighlight(lib)),EditorState.tabSize.of(4),
          EditorState.readOnly.of(!file.writable),EditorView.editable.of(file.writable),
          Prec.highest(keymap.of([{key:"Mod-s",run:()=>{shortcuts.current.save();return true;}},
            {key:"Tab",run:v=>file.writable&&lib.indentMore(v)},{key:"Shift-Tab",run:v=>file.writable&&lib.indentLess(v)}])),
          EditorView.updateListener.of(u=>{
            if(u.docChanged){current.doc=u.state.doc;current.dirty=!u.state.doc.eq(current.clean);}
            if(u.selectionSet||u.docChanged){
              current.selection=u.state.selection.main;
              if(!frame.current)frame.current=requestAnimationFrame(()=>{frame.current=0;redraw(n=>n+1);});
            }
          })
        ]});
        current.clean??=state.doc;current.doc=state.doc;
        if(editor.current)editor.current.setState(state);
        else editor.current=new EditorView({state,parent:host.current});
        const view=editor.current;
        view.scrollDOM.scrollTop=current.scroll||0;
        return ()=>{current.scroll=view.scrollDOM.scrollTop;current.state=view.state;};
      },[lib,current]);
      const save=()=>{
        if(!file?.writable||!changed(current))return;
        const doc=current.doc, code=doc.toString();
        perform("保存",async()=>{
          const result=await apiPost("/system-design/source",{action:"save",id:lab.id,name,digest:current.digest,code});
          current.clean=doc;current.dirty=!doc.eq(current.doc);current.digest=result.digest;setReport(null);
          setMessage("已保存到实验机，请重新测试");
        });
      };
      shortcuts.current={save,note:note.trim()};
      const sel=current?.selection;
      const selected=sel&&!sel.empty;
      const start=selected?sel.from:0;
      const size=selected?sel.to-sel.from:current?.doc?.length??current?.text.length??0;
      const line=current?.doc?.lineAt(start).number||1;
      const range=selected?"选区 L"+line+"–"+current.doc.lineAt(Math.max(start,sel.to-1)).number:"当前文件";
      const review=mode=>perform(AI_ACTIONS[mode],async()=>{
        const code=current.doc.sliceString(start,start+size);
        const result=await apiPost("/system-design/review",{id:lab.id,name,line,code,focus,mode});
        setFeedback({...result,focus,mode});
        if(result.record)onNote(result.record);
        setMessage(result.record?"评审要点已记入本关笔记":"已收到反馈");
      });
      const addNote=()=>perform("保存笔记",async()=>{
        const {record:r}=await apiPost("/study/note",{id:lab.id,key:labKey(lab),title:lab.title,subject:"system",kind:"code-review",text:note});
        onNote(r);setNote("");setMessage("已存到本关个人笔记");
      });
      const readReport=()=>perform("读取报告",async()=>{
        const result=await apiPost("/system-design/report",{id:lab.id});
        setReport(result.report);
        setMessage(result.report.stale?"源码已变更，请重跑":result.report.passed?"测试通过":result.report.problem||"测试未通过");
      });
      const button=(label,fn,disabled=false,primary=false)=>h("button",{className:"dph-btn"+(primary?" primary":""),type:"button",onClick:fn,disabled:!!pending||disabled},label);
      const fileButton=(item,tab=false)=>h("button",{type:"button",key:item.name,title:item.name,"aria-current":item.name===name,disabled:!!pending,onClick:()=>openFile(item.name)},
        changed(docs.current.get(item.name))?"● ":"",tab?item.name.split("/").pop():item.name.replace(/^(mini-lsm-starter\/)?src\//,""));
      const notes=record?.notes?.filter(n=>n.kind==="code-review")||[];
      const complete=()=>perform("核验代码",async()=>{
        if(dirty())throw Error("请先保存所有改动");
        const msg=await finish({report});
        setMessage(msg);
      });
      const done=record?.lab?.passed;
      const tab=lab.upstream;
      return h("section",{className:"dph-ide dph-editorPane"+(solo?" focus":""),"aria-label":"代码工作区",
        "data-scheme":appearance.scheme,style:{"--dph-ed-font":activeFont.stack,"--dph-ed-size":appearance.fontSize+"px"},
        onKeyDown:e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="s"&&!e.defaultPrevented){e.preventDefault();save();}}},
        h("div",{className:"dph-ideBar"},h("strong",null,lab.title),
          h("small",null,done?"✓ 已通过 · "+(record.review?.nextAt||"")+" 复习":tab?.rev.slice(0,8)||"C++17"),
          h("span",{style:{flex:1}}),button(solo?"展开侧栏":"专注编辑",()=>setSolo(!solo)),
          button("重新载入",()=>openFile(name||undefined,true)),controls,
          button("保存代码",save,!file?.writable||!changed(current),true)),
        h("div",{className:"dph-ideBody"},
          h("div",{className:"dph-ideFiles"},h("small",null,"实现文件"),files.filter(f=>!f.test).map(f=>fileButton(f)),
            h("small",null,"测试与参考 · 只读"),files.filter(f=>f.test).map(f=>fileButton(f))),
          h("div",{className:"dph-ideMain"},
            h("div",{className:"dph-ideTabs"},files.filter(f=>docs.current.has(f.name)).map(f=>fileButton(f,true))),
            h("div",{className:"dph-editorHost",ref:host},
              (!lib||!current)&&h("div",{className:"dph-ideBlank"},h("strong",null,error||"正在载入编辑器…"),
                error&&h("pre",null,command),error&&button("重试",()=>openFile()))),
            h("div",{className:"dph-ideTools"},h("small",null,command.split("\n").pop()),h("span",{style:{flex:1}}),
              h(CopyButton,{text:command,label:"复制测试命令"}),button("读取报告",readReport,dirty()),
              report?.passed&&!report.stale&&button("记录通过",complete,dirty()||report.time===record?.lab?.report?.time,true))),
          h("div",{className:"dph-ideSide"},
            h("div",{className:"dph-ideIntro"},h("h4",null,"本关任务"),h("p",null,lab.task),
              tab&&h("a",{href:tab.url,target:"_blank",rel:"noreferrer"},"上游实验 ↗"),
              h("details",null,h("summary",null,"验收与边界"),h("p",null,lab.decision),
                h("small",null,"在自己的实验机执行下方命令，再读取测试报告。上游用例通过即可记录。"),
                h("pre",null,command))),
            report&&h("details",{open:true},h("summary",null,report.stale?"源码已变更":report.passed?"测试通过":report.problem||"测试未通过"),
              h("pre",null,report.lines.join("\n"))),
            h("h4",{style:{marginTop:18}},"AI 辅导"),
            h("small",null,file?.test?"切回实现文件可请求反馈。":"点击后发送"+range+"（"+size+" 字符）、任务与可选卡点。"),
            h(CodeActions,{run:review,disabled:!!pending||!lib||!size||file?.test||size>16000}),
            size>16000&&h("p",null,"请选中 16000 字符以内的实现。"),
            h("input",{className:"dph-input",style:{width:"100%",boxSizing:"border-box"},maxLength:600,"aria-label":"代码卡点",placeholder:"卡在哪里？可留空",value:focus,onChange:e=>setFocus(e.target.value)}),
            feedback&&h("div",null,h("p",null,AI_ACTIONS[feedback.mode]+" · "+feedback.where),h(RichText,{text:feedback.review}),
              button("保存完整反馈",()=>perform("保存笔记",async()=>{
                const {record:r}=await apiPost("/study/note",{id:lab.id,key:labKey(lab),title:lab.title,subject:"system",kind:"code-review",text:(feedback.where+"\n"+feedback.review).slice(0,4000)});
                onNote(r);setMessage("已保存到本关笔记");
              }))),
            h("details",null,h("summary",null,"个人笔记 · "+notes.length),
              h("textarea",{rows:3,maxLength:4000,"aria-label":"实现笔记",placeholder:"补充一句（可选）",value:note,onChange:e=>setNote(e.target.value)}),
              button("保存笔记",addNote,!note.trim()),
              notes.map(n=>h("div",{key:n.id},h("pre",null,n.text),h("small",null,n.ts)))),
            done&&h("details",null,h("summary",null,"复习与历史记录"),
              button("已独立复现",()=>perform("复习",()=>reviewAgain("good"))),button("需要重做",()=>perform("复习",()=>reviewAgain("again"))),
              record.notes?.filter(n=>n.kind==="manual").map(n=>h("pre",{key:n.id},n.text))))),
        h("div",{className:"dph-ideStatus"},h("span",null,name||"工作区"),h("span",null,file?.writable?changed(current)?"未保存":"可编辑":"只读"),
          h("span",{style:{flex:1}}),error?h("span",{role:"alert"},error):h("span",{role:"status"},pending||message||"Ctrl / ⌘ S 保存 · Ctrl / ⌘ F 查找")));
    }

    function labTrack(l){
      const repo=l.upstream?.repo;
      if(!repo)return ["选修练习","C++ 实现与系统设计","在小型实现和计算题里验证存储、服务和推理系统的设计取舍。"];
      if(repo.startsWith("xv6-"))return ["操作系统",l.group,"修改 xv6 内核，追踪一次缺页、系统中断或文件访问。"];
      if(/^dlsys\d+$/.test(repo))return ["深度学习框架",l.group,"从梯度更新开始，实现自动微分、张量后端和神经网络模块。"];
      return ({
        "mini-lsm":["存储引擎",l.group,"从内存表和 SST 开始，逐步实现压实、崩溃恢复和多版本事务。"],
        mit:["分布式系统",l.group,"从任务重试和并发写入开始，用 Raft 搭建支持分片迁移的键值服务。"],
        bustub:["数据库内核",l.group,"实现缓冲池和 B+ 树，再让 SQL 执行器跑通查询。"],
        imp:["计算机网络",l.group,"重组乱序字节流，实现 TCP 收发、网络接口和 IP 路由。"],
        cs336:["分布式训练",l.group,"实现分块注意力、数据并行和参数分片，观察显存与通信开销。"]
      })[repo]||[l.group,repo,""];
    }

    function labStage(l){
      if(!l.upstream)return l.group;
      const {repo,target,id}=l.upstream;
      if(repo==="mini-lsm")return ({week1:"第 1 周 · 读写路径与 SST",week2:"第 2 周 · 压实与恢复",week3:"第 3 周 · 多版本并发控制"})[target.split("_")[0]];
      if(repo==="mit")return ({mr:"Lab 1 · MapReduce",kvsrv1:"Lab 2 · 并发 KV",lock1:"Lab 2 · 锁服务",raft1:"Lab 3 · Raft",rsm1:"Lab 4 · 复制状态机",kvraft1:"Lab 4 · 容错 KV",shardkv:"Lab 5 · 分片迁移"})[target];
      if(repo==="bustub"){
        if(id.startsWith("cmu-sql-"))return "SQL 执行与优化";
        if(id.startsWith("cmu-tree"))return "B+ 树索引";
        if(/^cmu-(arc|disk-scheduler|page-guard|bpm)$/.test(id))return "存储与缓冲池";
        return "基础数据结构";
      }
      if(repo==="imp")return /^net-[0-3]$/.test(id)?"字节流与 TCP":"链路层与路由";
      if(/^dlsys\d+$/.test(repo))return ["HW0 · 训练循环","HW1 · 自动微分","HW2 · 神经网络","HW3 · 张量后端","HW4 · 卷积与序列模型"][Number(repo.slice(5))];
      return "实验列表";
    }

    function LabDirectory({list,group,lab,choose,done,due,record,url,onBack}){
      const [active,setActive]=useState(group),[query,setQuery]=useState("");
      const needle=query.trim().toLowerCase();
      const change=g=>{setActive(g);setQuery("");};
      const tracks=list.map(({g,rows})=>{
        const [label,name,summary]=labTrack(rows[0]);
        const parts=rows.filter(l=>!l.suite);
        const stages=new Map();
        let number=0;
        for(const l of rows){
          const stage=labStage(l)||"实验列表";
          if(!l.suite)number++;
          if(needle&&![g,label,name,stage,l.id,l.title,l.upstream?.target,l.suite?"综合测试":""].join(" ").toLowerCase().includes(needle))continue;
          if(!stages.has(stage))stages.set(stage,[]);
          const prefix=l.title.match(/^(\d+\.\d+|\d[A-Z]|CP\d+|HW\d+)\s*·\s*/);
          const code=l.suite?"回归":prefix&&!prefix[1].startsWith("HW")?prefix[1]:String(number).padStart(2,"0");
          stages.get(stage).push({l,code,title:l.suite?"综合测试":l.upstream?.target==="lock1"?"基于 KV 实现分布式锁":l.title.slice(prefix?.[0].length||0)});
        }
        return {g,label,name,summary,parts,stages,suites:rows.length-parts.length};
      });
      const visible=tracks.filter(t=>needle?t.stages.size:t.g===active);
      const label=t=>t.label+" · "+t.name;
      const body=React.useRef(null);
      useEffect(()=>{
        const pane=body.current;
        pane.scrollTop=0;
        const current=!needle&&pane.querySelector('[aria-current="true"]');
        if(current&&current.getBoundingClientRect().bottom>pane.getBoundingClientRect().bottom)
          pane.scrollTop=current.getBoundingClientRect().top-pane.getBoundingClientRect().top-pane.clientHeight/3;
      },[active,needle]);
      return h("section",{className:"dph-labDirectory","aria-label":"实验目录"},
        h("div",{className:"dph-dirHead"},
          h("strong",null,"实验目录"),
          h("input",{type:"search",className:"dph-input","aria-label":"搜索实验",placeholder:"搜索所有方向、课程或实验编号",value:query,onChange:e=>setQuery(e.target.value)}),
          url&&h("a",{href:url+"/blob/main/ROADMAP.md",target:"_blank",rel:"noreferrer"},"能力地图 ↗"),
          h("button",{className:"dph-btn",onClick:onBack},"返回实验"),
          h("select",{className:"dph-select","aria-label":"浏览方向",value:needle?"":active,onChange:e=>change(e.target.value)},
            needle&&h("option",{value:"",disabled:true},"全部方向的搜索结果"),
            tracks.map(t=>h("option",{key:t.g,value:t.g},label(t))))),
        h("nav",{className:"dph-dirNav","aria-label":"学习方向"},
          tracks.map(t=>h("button",{key:t.g,"aria-pressed":!needle&&t.g===active,onClick:()=>change(t.g)},
            h("span",null,h("strong",null,t.label),h("small",null,t.name)),
            h("small",{title:"分项练习数"},t.parts.length)))),
        h("div",{className:"dph-dirBody",ref:body},
          !visible.length&&h("div",{className:"dph-dirEmpty"},h("p",null,"没有找到匹配的实验"),h("button",{className:"dph-btn",onClick:()=>setQuery("")},"清空搜索")),
          visible.map(t=>{
            const n=t.parts.length,passed=t.parts.filter(done).length;
            return h("section",{key:t.g},
              h("div",{className:"dph-dirIntro"},
                h("strong",{className:"dph-dirTitle"},needle?label(t):t.name),
                !needle&&h("span",null,"已通过 "+passed+" / "+n+(t.suites?" · 另有 "+t.suites+" 次回归":""),
                  h("progress",{"aria-label":"分项进度",max:n,value:passed}))),
              !needle&&h("div",{className:"dph-dirSummary"},t.summary),
              Array.from(t.stages,([stage,entries])=>h("section",{key:stage},
                h("div",{className:"dph-dirStage"},stage),
                entries.map(({l,code,title})=>{
                  const current=l.id===lab.id;
                  return h("button",{key:l.id,className:"dph-dirRow","data-lab":l.id,"data-review":!!l.suite,
                    "data-passed":done(l),"data-due":due(l),"aria-current":current,title:l.id.slice(4)+" · "+l.title,
                    onClick:()=>current?onBack():choose(l)},
                    h("span",{className:"dph-dirNumber"},code),h("span",{className:"dph-dirName"},title),
                    current&&h("em",null,"当前实验"),
                    h("small",null,due(l)?"待复习":done(l)?"✓ 已通过":record(l)?"进行中":l.suite?"单独验证":!l.practice?"计算题":""));
                }))));
          })));
    }
    function LabBoard({refreshTick,studioGuard,target}){
      const [data,setData]=useState(null),[error,setError]=useState(""),[notice,setNotice]=useState("");
      const [selected,select]=useState(target?.id||""),[catalog,showCatalog]=useState(false);
      const [calc,setCalc]=useState("");
      const [busy,setBusy]=useState(false);
      const localGuard=React.useRef(null),guard=studioGuard||localGuard;
      useEffect(()=>{
        let live=true;
        apiGet("/study/overview?subject=system").then(r=>{if(live)setData(r);}).catch(e=>{if(live)setError(e.message);});
        return ()=>{live=false;};
      },[refreshTick]);
      const all=useMemo(()=>data?.course?[...data.course.projects,...data.course.lessons]:[],[data?.course]);
      const byKey=useMemo(()=>new Map((data?.items||[]).map(r=>[r.key,r])),[data?.items]);
      const record=l=>byKey.get(labKey(l)), done=l=>!!record(l)?.lab?.passed;
      const groups=useMemo(()=>[...new Set(all.map(l=>l.upstream?l.group:"选修 · 设计练习"))],[all]);
      const groupOf=l=>l.upstream?l.group:"选修 · 设计练习";
      const due=l=>done(l)&&record(l).status!=="mastered"&&record(l).review?.nextAt<=data.today;
      const lab=all.find(l=>l.id===selected)||all.find(due)||all.find(l=>!done(l))||all[0];
      useEffect(()=>{if(lab&&!selected)select(lab.id);},[lab,selected]);
      if(!lab)return h("div",{className:"dph-empty"},error||"读取课程…");
      const course=data.course, saved=record(lab), base={key:labKey(lab),subject:"system",id:lab.id,title:lab.title};
      const group=groupOf(lab), row=all.filter(l=>groupOf(l)===group), index=row.indexOf(lab);
      const leave=()=>!busy&&(!guard.current||guard.current());
      const choose=l=>{if(!l||!leave())return;select(l.id);setCalc("");setError("");setNotice("");showCatalog(false);};
      const update=r=>setData(d=>({...d,items:[r,...d.items.filter(i=>i.key!==r.key)]}));
      const finish=async details=>{
        const result=await apiPost("/study/update",{...base,status:"solved",lab:{...saved?.lab,...details,revision:saved?.lab?.revision||0}});
        update(result.record);return result.exportWarning||"已记录 · "+result.record.review.nextAt+" 复习";
      };
      const reviewAgain=async rating=>update((await apiPost("/study/review",{...base,rating})).record);
      const from=lab.upstream?"project":"lab";
      const command=course.workspace.cd+"\nnode "+from+".mjs test "+lab.id.slice(4);
      const list=groups.map(g=>({g,rows:all.filter(l=>groupOf(l)===g)}));
      const go=step=>choose(row[index+step]);
      const url=course.workspace.repo;
      const parts=row.filter(l=>!l.suite),passed=parts.filter(done).length;
      return h("div",{className:"dph-course dph-studio","data-browse":catalog?"":undefined},
        catalog&&h(LabDirectory,{list,group,lab,choose,done,due,record,url,onBack:()=>showCatalog(false)}),
        h("div",{className:"dph-studioNav"},
          h("button",{className:"dph-btn",onClick:()=>showCatalog(true)},"实验目录"),
          h("select",{className:"dph-select","aria-label":"实验方向",value:group,onChange:e=>{
            const rows=list.find(t=>t.g===e.target.value).rows;
            choose(rows.find(due)||rows.find(l=>!done(l))||rows[0]);
          }},groups.map(g=>h("option",{key:g,value:g},g))),
          h("select",{className:"dph-select","aria-label":"当前实验",value:lab.id,onChange:e=>choose(all.find(l=>l.id===e.target.value))},
            row.map(l=>h("option",{key:l.id,value:l.id},(done(l)?"✓ ":"")+l.title))),
          h("button",{className:"dph-btn",disabled:index===0,onClick:()=>go(-1),"aria-label":"上一关"},"‹"),
          h("button",{className:"dph-btn",disabled:index===row.length-1,onClick:()=>go(1),"aria-label":"下一关"},"›"),
          h("span",{style:{flex:1}}),h("small",null,"分项通过 · "+passed+" / "+parts.length),
          h("progress",{max:parts.length,value:passed,"aria-label":"本方向分项通过"})),
          lab.practice?h(LabWorkspace,{key:lab.id,lab,command,guardRef:guard,record:saved,finish,reviewAgain,onNote:update}):
          h("div",{className:"dph-designCalc"},h("h2",null,lab.title),h("p",null,lab.task),h(CapacityBench),
            h("p",null,lab.metric),h("input",{className:"dph-input",style:{width:"70%"},"aria-label":"计算结果",placeholder:"计算结果与单位",value:calc,onChange:e=>setCalc(e.target.value)}),
            h("button",{className:"dph-btn",disabled:busy||!/\d/.test(calc)||(lab.lock&&done(lab)),onClick:async()=>{
              setBusy(true);try{setNotice(await finish({metric:calc}));setError("");}catch(e){setError(e.message);}finally{setBusy(false);}
            }},"记录计算"),h("p",null,error||notice||saved?.lab?.metric),
            h(LabCoach,{lab,draft:{metric:calc},modes:course.coaching,context:lab.task})));
    }

    function WorkbenchBooks() {
      const [subject, setSubject] = useState("system");
      return h("div", {className:"dph-panel"},
        h("div", {className:"dph-subject",style:{minHeight:0}},
          h("div", {className:"dph-mode"},
            choice("系统设计",subject==="system",()=>setSubject("system")),
            choice("数学",subject==="math",()=>setSubject("math"))),
          h(ReadingPath,{key:subject,subject,refreshTick:0})));
    }

    function SubjectWorkspace({ subject, refreshTick, studioGuard, target }) {
      return h("div", {className:"dph-subject"},
        h(subject==="system"?LabBoard:GraphSubjectView,{subject,refreshTick,studioGuard,target}));
    }

    function LuoguDialog({ account, onAccount, onClose }) {
      const dialog = React.useRef(null);
      const [flow, setFlow] = useState(null);
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState("");
      const [notice, setNotice] = useState("");
      const secure = window.isSecureContext && account?.secure;
      const send = async (action, values = {}) => {
        if (busy) return;
        setBusy(true);
        setError("");
        setNotice("");
        try {
          const next = await apiPost("/algo/account", { action, id: flow?.id, ...values });
          if (action === "check" || next.step === "connected" || next.step === "signedOut") {
            onAccount({ ...account, uid: next.uid || null });
            setFlow(null);
            setNotice(next.uid ? `已验证洛谷 UID ${next.uid}` : "已退出学习中心的洛谷账号。");
          } else {
            setFlow(action === "refresh" && next.step === "verify" ? { ...next, step: "sendMail" } : next);
          }
        } catch (err) {
          setError(err.message);
        } finally {
          setBusy(false);
        }
      };
      const initialized = React.useRef(false);
      useEffect(() => {
        const el = dialog.current;
        el.showModal();
        return () => el.close();
      }, []);
      useEffect(() => {
        if (!secure || initialized.current) return;
        initialized.current = true;
        if (!account.uid) void send("start");
      }, [secure, account?.uid]);
      const button = (label, action, primary = false) => h("button", {
        type: "button", disabled: busy, className: `dph-btn${primary ? " primary" : ""}`, onClick: action,
      }, label);
      const step = flow?.step;
      const password = step === "password";
      const needsImage = password || step === "sendMail";
      const submit = event => {
        event.preventDefault();
        const form = event.currentTarget;
        const fields = Object.fromEntries(new FormData(form));
        if (form.elements.password) form.elements.password.value = "";
        if (form.elements.captcha) form.elements.captcha.value = "";
        if (form.elements.code) form.elements.code.value = "";
        void send(step === "verify" ? "totp" : step, fields);
      };
      return h("dialog", { className: "dph-login", ref: dialog, "aria-label": "洛谷账号",
        onCancel: e => { e.preventDefault(); if (!busy) onClose(); },
        onClick: e => {
          if (busy || e.target !== dialog.current) return;
          const r = dialog.current.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose();
        } },
        h("h2", null, flow && !password ? "洛谷二次验证" : account?.uid && !flow ? `洛谷 · UID ${account.uid}` : "登录洛谷"),
        flow ? h("form", { key: step, onSubmit: submit, autoComplete: "off" },
          password ? h(React.Fragment, null,
            h("p", null, "学习中心将登录信息转发给洛谷，实验机 只保存登录会话，不保存密码。仅在个人实例中使用。"),
            h("label", null, "洛谷账号", h("input", { name: "username", required: true, autoComplete: "off", maxLength: 128 })),
            h("label", null, "密码", h("input", { name: "password", type: "password", required: true, autoComplete: "off", maxLength: 256 })))
            : h("p", null, step === "mail" ? "请输入洛谷发到邮箱的验证码。" :
              step === "sendMail" ? "先填写图片验证码，再发送邮件。" : "请输入身份验证器中的动态码，或使用邮箱验证。"),
          needsImage ? h("div", { className: "dph-row dph-captcha" },
            h("input", { name: "captcha", placeholder: "图片验证码", "aria-label": "图片验证码", required: true, maxLength: 32 }),
            h("button", { type: "button", className: "dph-btn", disabled: busy, title: "换一张验证码",
              onClick: () => send("refresh") }, h("img", { src: flow.image, alt: "换一张验证码" })))
            : h("input", { name: "code", required: true, placeholder: "验证码", "aria-label": "二次验证码", autoComplete: "one-time-code", maxLength: 32 }),
          h("div", { className: "dph-row" },
            h("button", { type: "submit", disabled: busy, className: "dph-btn primary" },
              password ? "登录" : step === "sendMail" ? "发送邮件" : "验证"),
            step === "verify" && button("使用邮箱验证", () => send("refresh")),
            (step === "mail" || step === "sendMail") && button("使用身份验证器", () => setFlow({ ...flow, step: "verify" }))))
          : account?.uid ? h(React.Fragment, null,
              h("p", null, "提交评测将使用此账号。退出会删除 实验机 保存的会话，不影响洛谷官网的登录状态。"),
              h("div", { className: "dph-row" }, button("检查登录状态", () => send("check")),
                secure && button("重新登录", () => send("start")),
                button("退出登录", () => send("logout"))))
          : account?.error ? h("p", { role: "alert" }, account.error)
          : !account ? h("p", null, "正在读取账号状态…")
          : secure ? !busy && button("开始登录", () => send("start"), true)
          : h("p", { role: "alert" }, "请通过 HTTPS 打开学习中心，并确认浏览器信任服务器证书后再登录。"),
        busy && h("p", { role: "status" }, "正在连接洛谷…"),
        notice && h("p", { role: "status" }, notice),
        error && h("p", { role: "alert", className: "dph-error" }, error),
        h("footer", null, error && flow && button("重新开始", () => send("start")), button("关闭", onClose)));
    }

    function PracticeHub({ onBack }) {
      const [tab, setTab] = useState("algo");
      const [target,setTarget]=useState(null);
      const navigate=(name,item=null)=>{setTarget(item);setTab(name);};
      const studioGuard=React.useRef(null);
      const [refreshTick, setRefreshTick] = useState(0);
      const [account, setAccount] = useState(null);
      const [showLogin, setShowLogin] = useState(false);
      const openLogin = () => setShowLogin(true);
      useEffect(() => {
        if (tab !== "algo") return;
        let active = true;
        const load = () => apiPost("/algo/account", { action: "status" })
          .then(data => { if (active) setAccount(data); })
          .catch(err => { if (active) setAccount({ error: err.message }); });
        void load();
        window.addEventListener("focus", load);
        return () => { active = false; window.removeEventListener("focus", load); };
      }, [tab, refreshTick]);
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
        { id: "algo", label: "算法训练" },
        { id: "cuda", label: "CUDA 算子" },
        { id: "proof", label: "数学", count: "5 模块" },
        { id: "system", label: "系统设计", count: "Infra Lab" },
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
            h("h1", null, "学习中心"),
          ),
          h(
            "div",
            { className: "dph-topActions" },
            tab === "algo" && h("button", { className: "dph-btn", type: "button", onClick: openLogin },
              account?.uid ? `洛谷 · ${account.uid}` : "登录洛谷"),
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
              { type: "button", className: "dph-btn ghost", onClick: ()=>{if(!studioGuard.current||studioGuard.current())onBack();} },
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
                onClick: () => {if(tab!==item.id&&(!studioGuard.current||studioGuard.current()))navigate(item.id);},
              },
              item.label,
              item.count ? h("span", { className: "dph-tabCount" }, item.count) : null,
            ),
          ),
        ),
        h(
          "main",
          { className: "dph-body" },
          showLogin && h(LuoguDialog, { account, onAccount: setAccount, onClose: () => setShowLogin(false) }),
          tab === "algo"
            ? h(AlgoView, { refreshTick, target, onLogin: openLogin, accountUid: account?.uid })
            : tab === "cuda"
              ? h(CudaView, { refreshTick, target })
              : tab === "proof"
                ? h(SubjectWorkspace, { key: tab, target, subject: "math", refreshTick })
                : tab === "system"
                  ? h(SubjectWorkspace, { key: tab, target, subject: "system", refreshTick, studioGuard })
                  : h(ProgressView, { refreshTick, onOpenTab: navigate, onTrain:item=>navigate(item.tab,item) }),
        ),
      );
    }

    function pluginFace() {
      return {
        inject: ["slots", "layout"],
        apply(ctx) {
          ctx.effect(() => injectStyles(), "dsh-practice-hub: styles");
          ctx.slots.inject("paper-workbench.books", () =>
            ctx.slots.register({name:"paper-workbench.books"}, WorkbenchBooks));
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
