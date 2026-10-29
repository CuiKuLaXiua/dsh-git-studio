window.__ModuleLoader__.load({ id: "dsh-git-studio", factory: function (require) {
var module = { exports: {} }; var exports = module.exports;
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var import_react8 = require("react");
var import_react_dom = require("react-dom");
var import_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");

// src/client/styles.ts
var WORKBENCH_CSS = `
[data-zenwb-host]{position:fixed;inset:0;z-index:25;pointer-events:none;overflow:clip}
[data-zenwb-panel]{position:absolute;top:40px;right:8px;bottom:8px;width:var(--zenwb-sidebar-width,0px);transform:translateX(calc(100% + 12px));transition:transform .22s ease,top .22s ease,right .22s ease,bottom .22s ease,height .22s ease,border-radius .22s ease;pointer-events:auto;display:flex;flex-direction:column;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,0.22);color:var(--dsw-alias-label-primary);font-size:13px;overflow:clip}
[data-zenwb-host][data-open='1'] [data-zenwb-panel]{transform:none}
html[data-zenwb-mode='dock'] [data-zenwb-panel]{top:0;right:0;bottom:0;border:none;border-left:1px solid var(--dsw-alias-border-l1);border-radius:0;box-shadow:none}
html[data-zenwb-mode='island'] [data-zenwb-panel]{height:var(--zenwb-panel-height,620px);bottom:auto;min-height:clamp(520px,55dvh,720px);max-height:calc(100dvh - 48px)}
html[data-zenwb-mode='dock'] #root{margin-right:var(--zenwb-sidebar-width,0px);width:calc(100% - var(--zenwb-sidebar-width,0px));transition:margin-right .22s ease,width .22s ease}
html[data-zenwb-mode='dock'] .git-studio-header,html[data-zenwb-mode='dock'] .git-studio-fallback{right:calc(var(--zenith-details-width,0px) + var(--zenwb-sidebar-width,0px) + 8px);transition:right .22s ease}
body[data-zenwb-dragging] [data-zenwb-panel]{transition:none}
body[data-zenwb-dragging] #root{transition:none}
.zenwb-tabbar{display:flex;align-items:stretch;gap:2px;padding:6px 8px 0;border-bottom:1px solid var(--dsw-alias-border-l1);flex:none;overflow-x:auto;scrollbar-width:none}
.zenwb-tab{display:inline-flex;align-items:center;gap:6px;padding:6px 8px 6px 12px;border-radius:8px 8px 0 0;cursor:pointer;color:var(--dsw-alias-label-secondary);max-width:180px;user-select:none}
.zenwb-tab:hover{background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-tab.zenwb-active{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l1);border-bottom:none}
.zenwb-tab-title{font-size:12px;line-height:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.zenwb-tab-close{width:16px;height:16px;border:none;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:12px;line-height:16px;padding:0;flex:none;font-family:inherit}
.zenwb-tab-close:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
@keyframes zenwb-spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
.zenwb-spin{width:22px;height:22px;border-radius:50%;flex:none;border:2px solid var(--dsw-alias-border-l1);border-top-color:var(--dsw-alias-state-business-primary);animation:zenwb-spin .8s linear infinite}
.zenwb-load{flex:1;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;color:var(--dsw-alias-label-secondary);font-size:12px;padding:24px 12px}
@keyframes zenwb-shimmer{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
.zenwb-sk{position:relative;overflow:hidden;background:var(--dsw-alias-bg-layer-2);border-radius:6px;flex:none}
.zenwb-sk::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent 0%,color-mix(in srgb, var(--dsw-alias-label-tertiary,#8a8a99) 20%, transparent) 50%,transparent 100%);animation:zenwb-shimmer 1.4s ease-in-out infinite}
.zenwb-git-sk{flex:1;display:flex;flex-direction:column;gap:6px;padding:10px;overflow:hidden}
.zenwb-git-sk-head{height:30px;border-radius:8px}
.zenwb-git-sk-sec{height:11px;width:38%;margin-top:6px}
.zenwb-git-sk-row{height:26px}
.zenwb-git-sk-patch{height:12px;align-self:center;flex:1 1 auto}
.zenwb-git-sk-add{background:color-mix(in srgb, var(--dsw-alias-state-success-primary,#5a9e6f) 18%, transparent)}
.zenwb-git-sk-del{background:color-mix(in srgb, var(--dsw-alias-state-error-primary,#c75f5f) 18%, transparent)}
.zenwb-git-refresh svg{width:14px;height:14px;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;fill:none}
.zenwb-git-refresh:hover:not(:disabled){color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-git-refresh:disabled{opacity:.65;cursor:default}
.zenwb-git-refresh.zenwb-busy svg{animation:zenwb-spin .9s linear infinite}
.zenwb-filetabs{padding-top:2px;background:var(--dsw-alias-bg-layer-2)}
.zenwb-filetabs .zenwb-tab{padding-top:4px;padding-bottom:4px}
.zenwb-filetabs .zenwb-tab-title{font-size:11px}
.zenwb-content{flex:1;overflow:auto;display:flex;flex-direction:column}
.zenwb-placeholder,.zenwb-tab-error{flex:1;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;color:var(--dsw-alias-label-secondary)}
.zenwb-retry{padding:4px 14px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer;font-family:inherit;font-size:12px}
.zenwb-drag-handle{position:absolute;left:-3px;top:0;bottom:0;width:7px;cursor:col-resize;z-index:5}
.zenwb-drag-handle-bottom{position:absolute;left:0;right:0;bottom:-3px;height:7px;cursor:row-resize;z-index:5}
html[data-zenwb-mode='dock'] .zenwb-drag-handle-bottom{display:none}
.zenwb-files{flex:1;display:flex;flex-direction:column;min-height:0}
.zenwb-files-head{display:flex;align-items:center;gap:7px;padding:10px 10px 8px;flex:none}
.zenwb-files-root{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary);flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zenwb-iconbtn{width:26px;height:26px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;padding:0;display:inline-flex;align-items:center;justify-content:center;flex:none;transition:color .15s ease,background .15s ease}
.zenwb-iconbtn:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-iconbtn svg{width:14px;height:14px;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}
.zenwb-files-search{position:relative;padding:0 10px 8px;flex:none}
.zenwb-search-ico{position:absolute;left:19px;top:16px;transform:translateY(-50%);color:var(--dsw-alias-label-tertiary,#7a7a8a);display:inline-flex;pointer-events:none}
.zenwb-search-ico svg{width:13px;height:13px;stroke:currentColor;stroke-width:1.4;stroke-linecap:round}
.zenwb-files-search input{width:100%;box-sizing:border-box;padding:7px 10px 7px 30px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-size:13px;font-family:inherit}
.zenwb-files-search input:focus{outline:none;border-color:var(--dsw-alias-state-business-primary)}
.zenwb-tree,.zenwb-search-results{flex:1;overflow:auto;padding:6px 6px 12px;user-select:none}
.zenwb-tree-row{display:flex;align-items:center;gap:5px;padding:4px 8px;margin:1px 0;border-radius:7px;cursor:pointer;color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px;white-space:nowrap}
.zenwb-tree-row:hover{background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-tree-row.zenwb-on{background:var(--dsw-alias-bg-layer-2)}
.zenwb-tree-row.zenwb-droptarget{background:color-mix(in srgb, var(--dsw-alias-state-business-primary) 18%, transparent);outline:1px dashed var(--dsw-alias-state-business-primary)}
.zenwb-tree-caret{width:16px;height:16px;flex:none;display:inline-flex;align-items:center;justify-content:center;color:var(--dsw-alias-label-tertiary,#7a7a8a);transition:transform .15s ease}
.zenwb-tree-caret svg{width:11px;height:11px;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.zenwb-tree-caret.zenwb-open{transform:rotate(90deg)}
.zenwb-fi{width:16px;height:16px;flex:none;display:inline-flex;align-items:center;justify-content:center}
.zenwb-fi svg{width:14px;height:14px;stroke:currentColor;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}
.zenwb-fi-dir{color:var(--dsw-alias-state-business-primary,#6b9e7a)}
.zenwb-fi-img{color:var(--dsw-alias-state-business-primary,#6b93cc)}
.zenwb-fi-code,.zenwb-fi-doc{color:var(--dsw-alias-state-business-primary,#6b93cc)}
.zenwb-fi-zip{color:var(--dsw-alias-state-warning-primary,#c7a04a)}
.zenwb-fi-file{color:var(--dsw-alias-label-tertiary,#8a8a99)}
.zenwb-tree-name{overflow:hidden;text-overflow:ellipsis}
.zenwb-tree-dirpart{color:var(--dsw-alias-label-tertiary,#8a8a99)}
.zenwb-tree-row.zenwb-hidden .zenwb-tree-name{opacity:0.5}
.zenwb-tree-row.zenwb-broken{color:var(--dsw-alias-state-error-primary)}
.zenwb-tree-note{padding:8px 10px;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-tertiary,#8a8a99)}
.zenwb-tree::-webkit-scrollbar,.zenwb-search-results::-webkit-scrollbar,.zenwb-content::-webkit-scrollbar{width:10px;height:10px}
.zenwb-tree::-webkit-scrollbar-thumb,.zenwb-search-results::-webkit-scrollbar-thumb,.zenwb-content::-webkit-scrollbar-thumb{background:var(--dsw-alias-border-l1,#3a3a44);border-radius:999px;border:3px solid transparent;background-clip:padding-box}
.zenwb-tree::-webkit-scrollbar-thumb:hover,.zenwb-search-results::-webkit-scrollbar-thumb:hover,.zenwb-content::-webkit-scrollbar-thumb:hover{background:var(--dsw-alias-label-tertiary,#8a8a99);background-clip:padding-box;border:3px solid transparent}
.zenwb-tree::-webkit-scrollbar-track,.zenwb-search-results::-webkit-scrollbar-track,.zenwb-content::-webkit-scrollbar-track{background:transparent}
.zenwb-menu{position:fixed;z-index:60;min-width:190px;padding:4px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,0.18);display:flex;flex-direction:column}
.zenwb-menu-item{display:flex;align-items:center;gap:8px;padding:6px 10px;border:none;border-radius:7px;background:transparent;color:var(--dsw-alias-label-primary);font-size:12px;font-family:inherit;text-align:left;cursor:pointer;white-space:nowrap}
.zenwb-menu-item:hover{background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-menu-sep{height:1px;margin:4px 6px;background:var(--dsw-alias-border-l1)}
.zenwb-upmask{position:fixed;inset:0;z-index:70;background:color-mix(in srgb, #000 45%, transparent);display:flex;align-items:center;justify-content:center}
.zenwb-upcard{width:min(420px,84%);border-radius:14px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);padding:16px 18px;display:flex;flex-direction:column;gap:10px;color:var(--dsw-alias-label-primary)}
.zenwb-upbar{height:8px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);overflow:hidden}
.zenwb-upfill{height:100%;background:var(--dsw-alias-state-business-primary);transition:width .15s ease}
.zenwb-upmeta{font-size:12px;color:var(--dsw-alias-label-secondary);display:flex;justify-content:space-between;gap:10px;min-width:0}
.zenwb-upmeta span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zenwb-upfail{font-size:11px;color:var(--dsw-alias-state-error-primary);max-height:90px;overflow:auto;white-space:pre-wrap}
.zenwb-preview{flex:1;display:flex;flex-direction:column;min-height:0}
.zenwb-preview-head{display:flex;align-items:center;gap:6px;padding:6px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);flex:none;min-width:0}
.zenwb-preview-head .zenwb-btn{flex:none}
.zenwb-pathinput{flex:1;min-width:0;padding:3px 8px;border-radius:7px;border:1px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11px;font-family:inherit}
.zenwb-pathinput:hover{border-color:var(--dsw-alias-border-l1)}
.zenwb-pathinput:focus{outline:none;border-color:var(--dsw-alias-state-business-primary);color:var(--dsw-alias-label-primary)}
.zenwb-dirty{color:var(--dsw-alias-state-business-primary);font-size:14px;line-height:1;flex:none}
.zenwb-editor{flex:1;display:flex;flex-direction:column;min-height:0}
.zenwb-cm{flex:1;min-height:0}
.zenwb-cm .cm-editor{height:100%}
.zenwb-cm .cm-scroller{overflow:auto}
.zenwb-textview{flex:1;overflow:auto;margin:0;padding:12px 14px;font-family:ui-monospace,SFMono-Regular,Consolas,'Courier New',monospace;font-size:12px;line-height:1.55;color:var(--dsw-alias-label-primary);white-space:pre;tab-size:4}
.zenwb-imgview{flex:1;display:flex;align-items:center;justify-content:center;overflow:auto;padding:14px}
.zenwb-imgview img{max-width:100%;max-height:100%;object-fit:contain}
.zenwb-pdfview{flex:1;border:none;background:#fff}
.zenwb-notebar{flex:none;padding:6px 10px;font-size:11px;color:var(--dsw-alias-label-tertiary,#7a7a8a);border-bottom:1px dashed var(--dsw-alias-border-l1)}
.zenwb-mdwrap{flex:1;display:flex;flex-direction:column;min-height:0;position:relative}
.zenwb-md-toc{position:absolute;top:6px;left:12px;right:12px;z-index:12;display:flex;flex-direction:column;max-height:62%;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);box-shadow:0 10px 30px rgba(0,0,0,0.22);font-size:11px;color:var(--dsw-alias-label-secondary)}
.zenwb-md-toc-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px 6px 12px;border-bottom:1px solid var(--dsw-alias-border-l1);flex:none}
.zenwb-md-toc-list{overflow:auto;padding:4px 8px 6px}
.zenwb-md-toc-item{padding:4px 6px;cursor:pointer;border-radius:5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zenwb-md-toc-item:hover{color:var(--dsw-alias-state-business-primary);background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-md-toc-fab{position:absolute;top:6px;right:12px;z-index:11;padding:3px 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb, var(--dsw-alias-bg-layer-1) 85%, transparent);backdrop-filter:blur(4px);color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:11px;font-family:inherit;flex:none}
.zenwb-md-toc-fab:hover{color:var(--dsw-alias-state-business-primary);border-color:var(--dsw-alias-state-business-primary)}
.zenwb-md{flex:1;overflow:auto;padding:16px 20px;font-size:13px;line-height:1.65;color:var(--dsw-alias-label-primary)}
.zenwb-md h1,.zenwb-md h2,.zenwb-md h3,.zenwb-md h4{line-height:1.3;margin:1.1em 0 0.5em;scroll-margin-top:8px}
.zenwb-md h1{font-size:20px;border-bottom:1px solid var(--dsw-alias-border-l1);padding-bottom:6px}
.zenwb-md h2{font-size:17px}
.zenwb-md h3{font-size:15px}
.zenwb-md a{color:var(--dsw-alias-state-business-primary);text-decoration:none}
.zenwb-md a:hover{text-decoration:underline}
.zenwb-md code{font-family:ui-monospace,Consolas,monospace;font-size:12px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:5px;padding:1px 5px}
.zenwb-md pre{background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:10px 12px;overflow-x:auto}
.zenwb-md pre code{background:transparent;border:none;padding:0}
.zenwb-md blockquote{margin:0.6em 0;padding:2px 12px;border-left:3px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.zenwb-md table{border-collapse:collapse;margin:0.8em 0}
.zenwb-md th,.zenwb-md td{border:1px solid var(--dsw-alias-border-l1);padding:4px 10px;font-size:12px}
.zenwb-md img{max-width:100%;border-radius:6px}
.zenwb-md hr{border:none;border-top:1px solid var(--dsw-alias-border-l1);margin:1.2em 0}
.zenwb-fileinfo{margin:auto;display:flex;flex-direction:column;gap:10px;padding:28px;max-width:420px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.zenwb-filepath{word-break:break-all;color:var(--dsw-alias-label-primary);font-size:13px}
.zenwb-btn{padding:5px 14px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer;font-family:inherit;font-size:12px}
.zenwb-btn:hover{border-color:var(--dsw-alias-state-business-primary);color:var(--dsw-alias-state-business-primary)}
.zen-chip{padding:4px 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-tertiary,#7a7a8a);cursor:pointer;font-size:11px;font-family:inherit;line-height:1.4;white-space:nowrap;transition:color .15s ease,border-color .15s ease,background .15s ease}
.zen-chip[data-on='1']{border-color:var(--dsw-alias-state-business-primary);color:var(--dsw-alias-state-business-primary);background:color-mix(in srgb, var(--dsw-alias-state-business-primary) 12%, transparent)}
.zenwb-settings{display:flex;flex-direction:column;gap:10px;padding:12px 2px;font-size:13px}
.zenwb-settings-row{display:flex;align-items:center;justify-content:space-between;gap:12px}
.zenwb-settings-chips{display:inline-flex;gap:6px}
.zenwb-settings-label{color:var(--dsw-alias-label-primary)}
.zenwb-settings-caption{font-size:11px;color:var(--dsw-alias-label-tertiary,#7a7a8a)}
.zenwb-settings-caption code{font-size:11px}
.zenwb-settings-grid{display:flex;flex-direction:column;gap:8px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:10px 12px}
.zenwb-toggle{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:none;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;flex:none;transition:background .15s ease,color .15s ease}
.zenwb-toggle.zenwb-fixed{position:fixed;top:4px;right:var(--zenwb-chip-offset,calc(var(--zenwb-sidebar-width,0px) + 8px));z-index:22;background:color-mix(in srgb, var(--dsw-alias-bg-layer-1) 72%, transparent);backdrop-filter:blur(6px);transition:background .15s ease,color .15s ease,right .22s ease}
.zenwb-toggle:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.zenwb-toggle[data-on='1']{color:var(--dsw-alias-state-business-primary);background:color-mix(in srgb, var(--dsw-alias-state-business-primary) 14%, transparent)}
.zenwb-termdrawer{position:relative;flex:none;height:var(--zenwb-term-height,260px);display:flex;flex-direction:column;border-top:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);min-height:0}
.zenwb-termdrawer-empty{height:auto}
.zenwb-termdrawer-empty .zenwb-termdrawer-tabs{border-bottom:none;padding:2px 8px}
.zenwb-termdrawer-grip{position:absolute;top:-4px;left:0;right:0;height:8px;cursor:row-resize;z-index:5}
.zenwb-termdrawer-tabs{display:flex;align-items:center;gap:2px;padding:4px 8px;border-bottom:1px solid var(--dsw-alias-border-l1);flex:none}
.zenwb-termtab{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:7px;cursor:pointer;color:var(--dsw-alias-label-secondary);font-size:12px;max-width:160px;user-select:none}
.zenwb-termtab:hover{background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-termtab.zenwb-on{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.zenwb-termtab-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zenwb-termtab-close{width:15px;height:15px;border:none;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:11px;line-height:15px;padding:0;flex:none;font-family:inherit}
.zenwb-termtab-close:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.zenwb-termtab-add{border:none;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:14px;padding:2px 8px;border-radius:7px;font-family:inherit;flex:none}
.zenwb-termtab-add:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.zenwb-termtab-msg{font-size:11px;color:var(--dsw-alias-state-error-primary);margin-left:6px}
.zenwb-termdrawer-body{flex:1;min-height:0;display:flex}
.zenwb-term{flex:1;min-width:0;display:flex;flex-direction:column;padding:2px 6px 4px}
.zenwb-term-banner{flex:none;margin:4px 0;padding:6px 10px;border-radius:8px;border:1px solid var(--dsw-alias-state-error-primary);color:var(--dsw-alias-label-primary);font-size:11px;display:flex;flex-direction:column;gap:2px}
.zenwb-term-host{flex:1;min-height:0}
.zenwb-git{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}
.zenwb-git-empty{padding:24px 12px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:12px}
.zenwb-git-actions{display:flex;justify-content:center;padding:8px;gap:8px;flex-wrap:wrap}
.zenwb-git-head{flex:none;display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.zenwb-git-branch{display:inline-flex;align-items:center;gap:6px;min-width:0;max-width:48%;font-size:12px;font-weight:600;line-height:16px;height:26px;box-sizing:border-box;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:999px;padding:0 10px 0 8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:0 1 auto}
.zenwb-git-branch svg{width:13px;height:13px;stroke:var(--dsw-alias-state-business-primary,#6b9e7a);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;fill:none;flex:none}
.zenwb-git-branch-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.zenwb-git-head-actions{margin-left:auto;display:flex;align-items:center;gap:6px;flex:none}
.zenwb-git-seg{display:inline-flex;align-items:stretch;height:26px;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);overflow:hidden;flex:none}
.zenwb-git-vw{appearance:none;-webkit-appearance:none;box-sizing:border-box;border:none;border-right:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);font-size:11px;font-weight:500;line-height:1;letter-spacing:.02em;height:24px;padding:0 10px;margin:0;cursor:pointer;font-family:inherit;white-space:nowrap;flex:none;display:inline-flex;align-items:center;justify-content:center}
.zenwb-git-vw:last-child{border-right:none}
.zenwb-git-vw:hover:not(.zenwb-on){color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-git-vw.zenwb-on{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-weight:600;box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l1)}
.zenwb-git-refresh{width:26px;height:26px}
.zenwb-git-note{flex:none;margin:6px 10px 0;padding:5px 8px;border-radius:7px;background:color-mix(in srgb, var(--dsw-alias-state-warning-primary,#c7a04a) 14%, transparent);color:var(--dsw-alias-label-primary);font-size:11px;line-height:1.45}
.zenwb-git-changes{flex:1;min-height:0;display:flex;flex-direction:column;overflow-y:auto;padding:6px 8px 10px;gap:2px}
.zenwb-git-sec{margin-top:4px;display:flex;flex-direction:column;gap:1px}
.zenwb-git-sec-title{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;font-weight:600;line-height:16px;color:var(--dsw-alias-label-secondary);padding:8px 4px 4px;letter-spacing:.03em;background:var(--dsw-alias-bg-layer-1)}
.zenwb-git-sec-act{appearance:none;-webkit-appearance:none;box-sizing:border-box;border:1px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11px;font-weight:500;line-height:14px;height:22px;cursor:pointer;padding:0 8px;border-radius:6px;font-family:inherit;letter-spacing:0;flex:none;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap}
.zenwb-git-sec-act:hover{border-color:var(--dsw-alias-border-l1);background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.zenwb-git-sec-act:disabled{opacity:.5;cursor:default}
.zenwb-git-row{display:flex;align-items:center;gap:6px;padding:3px 6px;margin:0;border-radius:8px;cursor:default;user-select:none;min-height:32px;box-sizing:border-box}
.zenwb-git-row:hover{background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-git-row:focus-within .zenwb-git-row-actions{opacity:.85}
.zenwb-git-row.zenwb-on{background:var(--dsw-alias-bg-layer-2);box-shadow:inset 0 0 0 1px var(--dsw-alias-border-l1)}
.zenwb-git-row-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;line-height:18px;color:var(--dsw-alias-label-primary);cursor:pointer;align-self:center}
.zenwb-git-row-dir{color:var(--dsw-alias-label-tertiary,#8a8a99);font-size:11px;font-weight:400}
.zenwb-git-badge{flex:none;min-width:20px;height:16px;box-sizing:border-box;text-align:center;font-size:10px;font-weight:700;line-height:16px;border-radius:4px;padding:0 4px;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);font-family:ui-monospace,Consolas,monospace}
.zenwb-git-badge.zenwb-git-b-M{color:var(--dsw-alias-state-warning-primary,#c7a04a);background:color-mix(in srgb, var(--dsw-alias-state-warning-primary,#c7a04a) 16%, transparent)}
.zenwb-git-badge.zenwb-git-b-A{color:var(--dsw-alias-state-success-primary,#5a9e6f);background:color-mix(in srgb, var(--dsw-alias-state-success-primary,#5a9e6f) 16%, transparent)}
.zenwb-git-badge.zenwb-git-b-D{color:var(--dsw-alias-state-error-primary,#c75f5f);background:color-mix(in srgb, var(--dsw-alias-state-error-primary,#c75f5f) 16%, transparent)}
.zenwb-git-badge.zenwb-git-b-R{color:var(--dsw-alias-state-business-primary,#6b93cc);background:color-mix(in srgb, var(--dsw-alias-state-business-primary,#6b93cc) 16%, transparent)}
.zenwb-git-badge.zenwb-git-b-U{color:var(--dsw-alias-label-tertiary,#8a8a99);background:color-mix(in srgb, var(--dsw-alias-label-tertiary,#8a8a99) 16%, transparent)}
.zenwb-git-row-actions{flex:none;display:flex;align-items:center;gap:3px;opacity:0;transition:opacity .12s;min-width:51px;justify-content:flex-end}
.zenwb-git-row:hover .zenwb-git-row-actions{opacity:1}
.zenwb-git-act{appearance:none;-webkit-appearance:none;box-sizing:border-box;width:24px;height:24px;min-width:24px;min-height:24px;max-height:24px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;padding:0;line-height:0;display:inline-flex;align-items:center;justify-content:center;flex:none;transition:color .15s ease,background .15s ease,border-color .15s ease}
.zenwb-git-act svg{width:13px;height:13px;flex:none;display:block;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;fill:none}
.zenwb-git-act:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-tertiary,#8a8a99)}
.zenwb-git-act:active{transform:scale(.96)}
.zenwb-git-act:disabled{opacity:.4;cursor:default;transform:none}
.zenwb-git-act-danger:hover{color:var(--dsw-alias-state-error-primary,#c75f5f);border-color:var(--dsw-alias-state-error-primary,#c75f5f)}
.zenwb-git-diff{flex:1;min-height:0;display:flex;flex-direction:column}
.zenwb-git-diff-head{position:sticky;top:0;z-index:1;flex:none;display:flex;align-items:center;gap:6px;padding:6px 8px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.zenwb-git-back{appearance:none;-webkit-appearance:none;box-sizing:border-box;border:1px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:16px;height:26px;cursor:pointer;padding:0 8px;border-radius:7px;font-family:inherit;flex:none;display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.zenwb-git-back:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l1)}
.zenwb-git-diff-path{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:var(--dsw-alias-label-primary);font-family:ui-monospace,Consolas,monospace}
.zenwb-git-side-tag{flex:none;height:18px;box-sizing:border-box;line-height:16px;font-size:10px;font-weight:600;padding:0 7px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);display:inline-flex;align-items:center}
.zenwb-git-copy{width:26px;height:26px}
.zenwb-git-copy svg{width:13px;height:13px;flex:none;display:block;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;fill:none}
.zenwb-git-copy.zenwb-on{color:var(--dsw-alias-state-success-primary,#5a9e6f);border-color:var(--dsw-alias-state-success-primary,#5a9e6f)}
.zenwb-git-back svg{width:14px;height:14px;flex:none;display:block;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;fill:none}
.zenwb-git-collapse-bar{flex:none;width:calc(100% - 12px);margin:4px 6px 0;border:1px dashed var(--dsw-alias-border-l1);border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:15px;padding:6px 8px;cursor:pointer;font-family:inherit;text-align:left}
.zenwb-git-collapse-bar:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-git-patch{flex:1;min-height:0;overflow:auto;font-family:ui-monospace,SFMono-Regular,Consolas,'Courier New',monospace;font-size:12px;line-height:1.55;tab-size:4;padding:6px 0 10px}
.zenwb-git-l{display:flex;gap:0;white-space:pre;color:var(--dsw-alias-label-primary)}
.zenwb-git-lnum{flex:none;width:3em;text-align:right;padding:0 8px;color:var(--dsw-alias-label-tertiary,#8a8a99);user-select:none;font-size:11px}
.zenwb-git-ltxt{flex:1;min-width:0;padding-right:8px;overflow:hidden;text-overflow:ellipsis}
.zenwb-git-l-meta{color:var(--dsw-alias-label-secondary)}
.zenwb-git-l-hunk{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2)}
.zenwb-git-l-add{background:color-mix(in srgb, var(--dsw-alias-state-success-primary,#5a9e6f) 18%, transparent)}
.zenwb-git-l-del{background:color-mix(in srgb, var(--dsw-alias-state-error-primary,#c75f5f) 18%, transparent)}
.zenwb-git-trunc{padding:6px 8px;color:var(--dsw-alias-label-secondary);font-style:italic}
.zenwb-git-commitbox{flex:none;border-top:1px solid var(--dsw-alias-border-l1);padding:10px 10px 12px;background:var(--dsw-alias-bg-layer-1);display:flex;flex-direction:column;gap:8px}
.zenwb-git-commitbox-head{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;font-weight:600;line-height:16px;color:var(--dsw-alias-label-secondary);letter-spacing:.04em}
.zenwb-git-commitbox-count{font-size:11px;font-weight:400;color:var(--dsw-alias-label-tertiary,#8a8a99);letter-spacing:0}
.zenwb-git-stage-hint{display:flex;align-items:flex-start;gap:6px;font-size:11px;line-height:1.5;color:var(--dsw-alias-state-warning-primary,#c7a04a);background:color-mix(in srgb, var(--dsw-alias-state-warning-primary,#c7a04a) 12%, transparent);border-radius:7px;padding:6px 8px}
.zenwb-git-msg{width:100%;box-sizing:border-box;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;color:var(--dsw-alias-label-primary);font-family:inherit;font-size:12px;line-height:1.5;padding:8px 10px;resize:none;min-height:52px}
.zenwb-git-msg:focus{outline:none;border-color:var(--dsw-alias-state-business-primary,#6b9e7a)}
.zenwb-git-msg:disabled{opacity:.6}
.zenwb-git-commit-btn{width:100%;box-sizing:border-box;height:32px;padding:0 14px;font-weight:600;font-size:12px;line-height:1;border-radius:8px}
.zenwb-git-commit-btn:not(:disabled){background:var(--dsw-alias-state-business-primary,#6b9e7a);border-color:var(--dsw-alias-state-business-primary,#6b9e7a);color:var(--dsw-alias-bg-layer-1,#fff)}
.zenwb-git-commit-btn:not(:disabled):hover{filter:brightness(1.06);color:var(--dsw-alias-bg-layer-1,#fff)}
.zenwb-git-commit-btn:disabled{opacity:.45;cursor:not-allowed}
.zenwb-git-clean-hero{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:36px 20px;text-align:center}
.zenwb-git-clean-hero-ico{width:48px;height:48px;border-radius:999px;background:color-mix(in srgb, var(--dsw-alias-state-success-primary,#5a9e6f) 14%, transparent);color:var(--dsw-alias-state-success-primary,#5a9e6f);display:inline-flex;align-items:center;justify-content:center}
.zenwb-git-clean-hero-ico svg{width:22px;height:22px;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;fill:none}
.zenwb-git-clean-hero-title{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}
.zenwb-git-clean-hero-sub{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.65;max-width:220px}
.zenwb-git-sec-empty{padding:2px 8px 8px;font-size:11px;color:var(--dsw-alias-label-tertiary,#8a8a99);line-height:1.5}
.zenwb-git-commit-err{font-size:11px;line-height:1.5;color:var(--dsw-alias-state-error-primary,#c75f5f);white-space:pre-wrap;word-break:break-word}
.zenwb-git-hist{flex:1;min-height:0;overflow-y:auto;padding:4px 8px 8px}
.zenwb-git-commit{display:flex;flex-direction:column;gap:3px;padding:9px 8px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.zenwb-git-commit-top{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-height:18px}
.zenwb-git-commit-hash{font-family:ui-monospace,Consolas,monospace;font-size:11px;font-weight:600;color:var(--dsw-alias-state-business-primary,#6b9e7a)}
.zenwb-git-ref{font-size:10px;font-weight:600;line-height:14px;padding:1px 7px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);display:inline-flex;align-items:center}
.zenwb-git-commit-subj{font-size:12px;line-height:17px;color:var(--dsw-alias-label-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zenwb-git-commit-meta{font-size:11px;color:var(--dsw-alias-label-tertiary,#8a8a99)}
.zenwb-git-more{display:flex;align-items:center;justify-content:center;width:calc(100% - 12px);margin:8px 6px 4px;box-sizing:border-box;height:30px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;font-weight:500;padding:0 10px;cursor:pointer;font-family:inherit;text-align:center}
.zenwb-git-more:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-git-more:disabled{opacity:.55;cursor:default}
.zenwb-git-more.zenwb-git-end{cursor:default;pointer-events:none;border-style:dashed;color:var(--dsw-alias-label-tertiary,#8a8a99)}
.zenwb-git-changes::-webkit-scrollbar,.zenwb-git-hist::-webkit-scrollbar,.zenwb-git-patch::-webkit-scrollbar{width:10px;height:10px}
.zenwb-git-changes::-webkit-scrollbar-thumb,.zenwb-git-hist::-webkit-scrollbar-thumb,.zenwb-git-patch::-webkit-scrollbar-thumb{background:var(--dsw-alias-border-l1,#3a3a44);border-radius:999px;border:3px solid transparent;background-clip:padding-box}
.zenwb-git-changes::-webkit-scrollbar-thumb:hover,.zenwb-git-hist::-webkit-scrollbar-thumb:hover,.zenwb-git-patch::-webkit-scrollbar-thumb:hover{background:var(--dsw-alias-label-tertiary,#8a8a99);background-clip:padding-box;border:3px solid transparent}
.zenwb-git-changes::-webkit-scrollbar-track,.zenwb-git-hist::-webkit-scrollbar-track,.zenwb-git-patch::-webkit-scrollbar-track{background:transparent}

`;
var WORKBENCH_CSS_EXTRA = `
.zenwb-githead{width:28px;height:28px;box-sizing:border-box;padding:6px;flex:none;display:inline-flex;align-items:center;justify-content:center;
  border:none;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);
  cursor:pointer;font-family:inherit;line-height:1;transition:color .15s ease,background .15s ease}
.zenwb-githead svg{width:15px;height:15px;flex:none;display:block;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;fill:none}
.zenwb-githead:hover:not(:disabled){color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-githead:disabled{opacity:.4;cursor:default}
.zenwb-githead.zenwb-on{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}
/* shell \u4E0D\u53EF\u7528\u65F6\u7684\u56DE\u9000\u5BBF\u4E3B\uFF1A\u62B5\u6D88 utilities \u7684 8px \u95F4\u9699\uFF0C\u4F7F\u672C\u6309\u94AE\u4E0E\u539F\u751F\u7684
   \u53F3\u680F\u6536\u8D77\u5F00\u5173\u95F4\u8DDD\u81EA\u7136\uFF08\u6B64\u65F6\u6CA1\u6709 shell \u7C07\uFF0C\u53EA\u80FD\u7559\u5728\u539F\u751F\u5DE5\u5177\u533A\uFF09\u3002 */
.zenwb-githead-host{display:inline-flex;align-items:center;flex:none;margin-left:-8px}
/**
 * \u72EC\u7ACB Git \u6D6E\u7A97\uFF08\u65B9\u6848 A\uFF09\uFF1A\u4E0D\u7ECF sidebar-right / openTab\u3002
 * fixed + \u6807\u9898\u680F\u62D6\u52A8 + \u53F3\u4E0B\u89D2\u7F29\u653E\uFF1B\u989C\u8272\u53EA\u7528 DSW \u522B\u540D\u3002
 */
.zenwb-float{position:fixed;z-index:40;display:flex;flex-direction:column;
  background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);
  border-radius:14px;box-shadow:0 16px 48px rgba(0,0,0,.28);overflow:hidden;
  color:var(--dsw-alias-label-primary);font-size:13px;pointer-events:auto}
.zenwb-float-bar{display:flex;align-items:center;gap:8px;flex:none;height:36px;
  padding:0 10px 0 14px;border-bottom:1px solid var(--dsw-alias-border-l1);
  background:var(--dsw-alias-bg-layer-2);cursor:move;user-select:none}
.zenwb-float-title{flex:1;min-width:0;font-size:13px;font-weight:600;
  color:var(--dsw-alias-label-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.zenwb-float-close{width:28px;height:28px;flex:none;border:none;border-radius:999px;background:transparent;
  color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:18px;line-height:1;padding:0;
  display:inline-flex;align-items:center;justify-content:center;font-family:inherit;
  position:relative;z-index:2;pointer-events:auto}
.zenwb-float-close:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.zenwb-float-body{flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column}
.zenwb-float-body>.zenwb-git{flex:1;min-height:0}
.zenwb-float-resize{position:absolute;right:0;bottom:0;width:16px;height:16px;cursor:nwse-resize;
  background:linear-gradient(135deg,transparent 50%,var(--dsw-alias-border-l2,#666) 50%)}
body[data-zenwb-float-drag]{user-select:none}
body[data-zenwb-float-drag] .zenwb-float *{pointer-events:none}
body[data-zenwb-float-drag] .zenwb-float{pointer-events:auto}
`;
var WORKBENCH_CSS_V02 = `
/* \u2500\u2500 \u7126\u70B9\u53EF\u89C1\uFF08\u5168\u5C40\u786C\u8981\u6C42\uFF0C\u952E\u76D8\u7528\u6237\u5FC5\u987B\u770B\u5F97\u89C1\u81EA\u5DF1\u5728\u54EA\uFF09 \u2500\u2500 */
.zenwb-float button:focus-visible,.zenwb-float input:focus-visible,.zenwb-float textarea:focus-visible,
.zenwb-git button:focus-visible,.zenwb-git input:focus-visible,.zenwb-git textarea:focus-visible{
  outline:2px solid var(--dsw-alias-state-business-primary,#6b9e7a);outline-offset:1px}
.zenwb-float-title:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#6b9e7a);outline-offset:-2px}
.zenwb-visually-hidden{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;
  clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}

/* \u2500\u2500 \u5934\u90E8\uFF1A\u5206\u652F\u83DC\u5355 \u2500\u2500 */
.zenwb-branch-wrap{position:relative;min-width:0;flex:0 1 auto;display:inline-flex}
.zenwb-branch-trigger{cursor:pointer;max-width:210px}
.zenwb-branch-trigger:disabled{opacity:.6;cursor:default}
.zenwb-branch-trigger.zenwb-on{border-color:var(--dsw-alias-state-business-primary,#6b9e7a)}
.zenwb-branch-caret{width:12px;height:12px;flex:none;stroke:currentColor;stroke-width:1.6;
  stroke-linecap:round;stroke-linejoin:round;fill:none;margin-left:-2px}
.zenwb-branch-pop{position:absolute;top:calc(100% + 4px);left:0;z-index:12;min-width:210px;max-width:min(320px,90vw);
  display:flex;flex-direction:column;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);
  background:var(--dsw-alias-bg-layer-1);box-shadow:0 10px 28px rgba(0,0,0,.24);overflow:hidden}
.zenwb-branch-list{max-height:260px;overflow:auto;padding:4px;display:flex;flex-direction:column;gap:1px}
.zenwb-branch-item{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;
  padding:6px 8px;border:none;border-radius:7px;background:transparent;color:var(--dsw-alias-label-primary);
  font-size:12px;font-family:inherit;text-align:left;cursor:pointer}
.zenwb-branch-item:hover{background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-branch-item.zenwb-on{background:var(--dsw-alias-bg-layer-2);font-weight:600}
.zenwb-branch-item:disabled{opacity:.55;cursor:default}
.zenwb-branch-item-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  font-family:ui-monospace,Consolas,monospace;font-size:11.5px}
.zenwb-branch-item-tag{flex:none;font-size:10px;font-weight:600;color:var(--dsw-alias-label-tertiary,#8a8a99)}
.zenwb-branch-foot{border-top:1px solid var(--dsw-alias-border-l1);padding:4px}
.zenwb-branch-newbtn{width:100%;box-sizing:border-box;padding:6px 8px;border:none;border-radius:7px;
  background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;font-family:inherit;
  text-align:left;cursor:pointer}
.zenwb-branch-newbtn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.zenwb-branch-create{display:flex;flex-direction:column;gap:6px;padding:8px}
.zenwb-branch-create-label{font-size:11px;color:var(--dsw-alias-label-secondary)}
.zenwb-branch-input{width:100%;box-sizing:border-box;padding:6px 8px;border-radius:7px;
  border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);
  color:var(--dsw-alias-label-primary);font-size:12px;font-family:ui-monospace,Consolas,monospace}
.zenwb-branch-create-actions{display:flex;justify-content:flex-end;gap:6px}
.zenwb-branch-create-ok{background:var(--dsw-alias-state-business-primary,#6b9e7a);
  border-color:var(--dsw-alias-state-business-primary,#6b9e7a);color:var(--dsw-alias-bg-layer-1,#fff)}
.zenwb-branch-create-ok:disabled{opacity:.5;cursor:not-allowed}
.zenwb-branch-note{padding:8px;font-size:11px;color:var(--dsw-alias-label-tertiary,#8a8a99)}
.zenwb-branch-err{padding:6px 8px;border-top:1px solid var(--dsw-alias-border-l1);
  font-size:11px;line-height:1.5;color:var(--dsw-alias-state-error-primary,#c75f5f);
  white-space:pre-wrap;word-break:break-word}
.zenwb-git-branch-detached{opacity:.8}

/* \u2500\u2500 \u4E0A\u6E38\u540C\u6B65\u8BA1\u6570\uFF08\u53EA\u8BFB\uFF1BP1 \u624D\u52A0\u64CD\u4F5C\u6309\u94AE\uFF09 \u2500\u2500 */
.zenwb-git-upstream{flex:none;display:inline-flex;align-items:center;gap:5px;height:26px;box-sizing:border-box;
  padding:0 8px;border-radius:999px;font-size:11px;line-height:1;white-space:nowrap;
  border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);
  color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.zenwb-git-upstream-none{border-style:dashed;color:var(--dsw-alias-label-tertiary,#8a8a99)}
.zenwb-git-upstream-even{color:var(--dsw-alias-label-secondary)}
.zenwb-git-ahead{color:var(--dsw-alias-state-business-primary,#6b9e7a);font-weight:600}
.zenwb-git-behind{color:var(--dsw-alias-state-warning-primary,#c7a04a);font-weight:600}

/* \u2500\u2500 P1 \u540C\u6B65\u533A\uFF08\u8BA1\u6570\u80F6\u56CA + \u83DC\u5355 + \u5206\u53C9/\u65E0\u4E0A\u6E38\u9009\u62E9\uFF09 \u2500\u2500 */
.zenwb-sync{position:relative;flex:none;display:inline-flex;align-items:center;gap:4px;min-width:0}
.zenwb-sync-chip{appearance:none;-webkit-appearance:none;box-sizing:border-box;display:inline-flex;
  align-items:center;gap:5px;height:26px;padding:0 8px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);
  background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:11px;
  font-family:inherit;line-height:1;cursor:pointer;white-space:nowrap;overflow:hidden;
  font-variant-numeric:tabular-nums;transition:color .15s ease,border-color .15s ease,background .15s ease}
.zenwb-sync-chip:hover:not(:disabled){color:var(--dsw-alias-label-primary);
  background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-sync-chip.zenwb-on{border-color:var(--dsw-alias-state-business-primary,#6b9e7a);
  color:var(--dsw-alias-label-primary)}
.zenwb-sync-chip.zenwb-sync-none{border-style:dashed;color:var(--dsw-alias-label-tertiary,#8a8a99)}
.zenwb-sync-chip:disabled{opacity:.6;cursor:default}
.zenwb-sync-chip svg{width:13px;height:13px;flex:none;stroke:currentColor;stroke-width:1.5;
  stroke-linecap:round;stroke-linejoin:round;fill:none}
.zenwb-sync-text{overflow:hidden;text-overflow:ellipsis;max-width:9em}
.zenwb-sync-counts{display:inline-flex;gap:5px;flex:none;font-weight:600}
.zenwb-sync-spin{width:11px;height:11px;flex:none;border-radius:50%;
  border:1.5px solid var(--dsw-alias-border-l1);border-top-color:var(--dsw-alias-state-business-primary,#6b9e7a);
  animation:zenwb-spin .8s linear infinite}
.zenwb-sync-menu{position:absolute;top:calc(100% + 4px);left:0;z-index:14;min-width:200px;
  display:flex;flex-direction:column;padding:4px;border-radius:10px;border:1px solid var(--dsw-alias-border-l1);
  background:var(--dsw-alias-bg-layer-1);box-shadow:0 10px 28px rgba(0,0,0,.24)}
.zenwb-sync-menu .zenwb-menu-item{padding:7px 10px;border-radius:7px}
.zenwb-menu-note{padding:7px 10px;font-size:11px;line-height:1.5;
  color:var(--dsw-alias-label-tertiary,#8a8a99);white-space:normal}
.zenwb-sync-slow{position:absolute;top:calc(100% + 4px);left:0;z-index:13;width:max-content;max-width:220px;
  padding:5px 8px;border-radius:7px;font-size:10.5px;line-height:1.45;white-space:normal;
  background:color-mix(in srgb, var(--dsw-alias-state-warning-primary,#c7a04a) 14%, transparent);
  color:var(--dsw-alias-label-primary)}
.zenwb-sync-prompt{position:absolute;top:calc(100% + 4px);left:0;z-index:15;width:min(300px,80vw);
  display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:10px;
  border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);
  box-shadow:0 12px 30px rgba(0,0,0,.26)}
.zenwb-sync-prompt-body{font-size:11.5px;line-height:1.55;color:var(--dsw-alias-label-primary)}
.zenwb-sync-prompt-actions{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}
.zenwb-sync-primary{background:var(--dsw-alias-state-business-primary,#6b9e7a);
  border-color:var(--dsw-alias-state-business-primary,#6b9e7a);color:var(--dsw-alias-bg-layer-1,#fff)}
.zenwb-sync-primary:hover{filter:brightness(1.06);color:var(--dsw-alias-bg-layer-1,#fff)}

/* \u64CD\u4F5C\u9519\u8BEF\u6A2A\u5E45\uFF08\u72B6\u6001\u578B\u5931\u8D25\u7684\u5E38\u9A7B\u63D0\u793A\uFF09 */
.zenwb-git-opbar-error{background:color-mix(in srgb, var(--dsw-alias-state-error-primary,#c75f5f) 12%, transparent);
  align-items:flex-start;flex-wrap:wrap}
.zenwb-git-opbar-text{flex:1;min-width:0;white-space:pre-wrap;word-break:break-word}
.zenwb-git-opbar-actions{display:inline-flex;gap:4px;flex:none}

/* \u2500\u2500 \u9762\u677F\u7EA7\u64AD\u62A5\u533A\uFF08\u6709\u5185\u5BB9\u624D\u5360\u4F4D\uFF0C\u907F\u514D\u7A7A\u884C\uFF09 \u2500\u2500 */
.zenwb-git-status{flex:none;font-size:11px;line-height:1.5;color:var(--dsw-alias-label-secondary);
  padding:0 10px;max-height:0;overflow:hidden;transition:max-height .15s ease,padding .15s ease}
.zenwb-git-status:not(:empty){max-height:60px;padding:5px 10px}
.zenwb-git-opbar{flex:none;display:flex;align-items:center;gap:8px;justify-content:space-between;
  margin:6px 10px 0;padding:6px 8px;border-radius:7px;font-size:11px;line-height:1.45;
  background:color-mix(in srgb, var(--dsw-alias-state-warning-primary,#c7a04a) 14%, transparent);
  color:var(--dsw-alias-label-primary)}

/* \u2500\u2500 \u641C\u7D22 \u2500\u2500 */
.zenwb-git-search{position:relative;flex:none;padding:6px 10px 4px}
.zenwb-git-search-ico{position:absolute;left:19px;top:50%;transform:translateY(-50%);
  display:inline-flex;color:var(--dsw-alias-label-tertiary,#8a8a99);pointer-events:none}
.zenwb-git-search-ico svg{width:13px;height:13px;stroke:currentColor;stroke-width:1.5;
  stroke-linecap:round;fill:none}
.zenwb-git-search-input{width:100%;box-sizing:border-box;height:28px;padding:0 26px 0 30px;
  border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);
  color:var(--dsw-alias-label-primary);font-size:12px;font-family:inherit}
.zenwb-git-search-input::-webkit-search-cancel-button{display:none}
.zenwb-git-search-clear{position:absolute;right:16px;top:50%;transform:translateY(-50%);width:18px;height:18px;
  border:none;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);
  font-size:14px;line-height:1;padding:0;cursor:pointer;font-family:inherit}
.zenwb-git-search-clear:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.zenwb-git-search-empty{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;
  gap:8px;padding:28px 16px;font-size:12px;color:var(--dsw-alias-label-secondary);text-align:center}

/* \u2500\u2500 \u6587\u4EF6\u5217\u8868\uFF08ul/li\uFF0C\u884C\u5185 name \u662F button\uFF09 \u2500\u2500 */
.zenwb-git-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.zenwb-git-sec-hint{flex:none;font-size:10px;font-weight:400;color:var(--dsw-alias-label-tertiary,#8a8a99);
  max-width:52%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.zenwb-git-sec-conflict .zenwb-git-sec-title{color:var(--dsw-alias-state-error-primary,#c75f5f)}
.zenwb-git-conflict-title{display:inline-flex;align-items:center;gap:5px;font-weight:700}
.zenwb-git-conflict-dot{width:6px;height:6px;border-radius:999px;flex:none;
  background:var(--dsw-alias-state-error-primary,#c75f5f)}
.zenwb-git-row-conflict{background:color-mix(in srgb, var(--dsw-alias-state-error-primary,#c75f5f) 8%, transparent)}
.zenwb-git-badge.zenwb-git-b-conflict{color:var(--dsw-alias-state-error-primary,#c75f5f);
  background:color-mix(in srgb, var(--dsw-alias-state-error-primary,#c75f5f) 20%, transparent);
  font-family:inherit;font-weight:700}
.zenwb-git-row-name{appearance:none;-webkit-appearance:none;border:none;background:transparent;
  padding:0;margin:0;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  font-size:12.5px;line-height:18px;font-family:inherit;color:var(--dsw-alias-label-primary);
  cursor:pointer;text-align:left;align-self:center;border-radius:5px}
.zenwb-git-row-name:hover{color:var(--dsw-alias-state-business-primary,#6b9e7a)}
.zenwb-git-row-basename{font-weight:500}
.zenwb-git-row-orig{color:var(--dsw-alias-label-tertiary,#8a8a99);font-size:10.5px}
.zenwb-git-row-actions{opacity:0}
.zenwb-git-row:hover .zenwb-git-row-actions,.zenwb-git-row:focus-within .zenwb-git-row-actions{opacity:1}
/* \u89E6\u5C4F/\u7A84\u5C4F\u6CA1\u6709 hover\uFF1A\u64CD\u4F5C\u6309\u94AE\u5E38\u9A7B\uFF0C\u5426\u5219\u70B9\u4E0D\u5230 */
@media (hover:none),(max-width:520px){
  .zenwb-git-row-actions{opacity:1}
}
.zenwb-git-resolve{flex:none;height:24px;padding:0 10px;font-size:11px}

/* \u2500\u2500 \u4E24\u5217\u884C\u53F7 \u2500\u2500 */
.zenwb-git-lnum{flex:none;width:2.8em;text-align:right;padding:0 5px;user-select:none;
  color:var(--dsw-alias-label-tertiary,#8a8a99);font-size:11px;font-variant-numeric:tabular-nums}
.zenwb-git-lnum-new{border-right:1px solid var(--dsw-alias-border-l1);margin-right:6px}
.zenwb-git-l-file{color:var(--dsw-alias-label-secondary);font-weight:600}
.zenwb-git-l-file .zenwb-git-ltxt{border-top:1px solid var(--dsw-alias-border-l1);padding-top:4px;margin-top:2px}
.zenwb-git-patch-bar{flex:none;display:flex;align-items:center;gap:6px;padding:4px 8px;
  border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.zenwb-git-patch-counts{display:inline-flex;gap:8px;font-size:11px;font-family:ui-monospace,Consolas,monospace}
.zenwb-git-patch-spacer{flex:1}
.zenwb-git-plus{color:var(--dsw-alias-state-success-primary,#5a9e6f)}
.zenwb-git-minus{color:var(--dsw-alias-state-error-primary,#c75f5f)}
.zenwb-git-copied{font-size:11px;color:var(--dsw-alias-label-secondary)}
.zenwb-git-copied-err{color:var(--dsw-alias-state-error-primary,#c75f5f)}
.zenwb-git-patch-empty{flex:1;display:flex;align-items:center;justify-content:center;padding:24px 16px;
  font-size:12px;color:var(--dsw-alias-label-secondary);text-align:center}
.zenwb-git-patch-err{flex:1;padding:16px;font-size:12px;line-height:1.6;white-space:pre-wrap;
  word-break:break-word;color:var(--dsw-alias-state-error-primary,#c75f5f)}

/* \u2500\u2500 \u7A7A\u6001 / \u9519\u8BEF\u6001 \u2500\u2500 */
.zenwb-git-empty-state{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;
  gap:10px;padding:32px 20px;text-align:center}
.zenwb-git-empty-title{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}
.zenwb-git-empty-sub{font-size:11px;line-height:1.65;color:var(--dsw-alias-label-secondary);max-width:280px}
.zenwb-git-empty-sub code{font-size:11px;background:var(--dsw-alias-bg-layer-2);border-radius:4px;padding:1px 4px}
.zenwb-git-init-btn{margin-top:2px}
.zenwb-git-fatal{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;
  gap:8px;padding:28px 20px;text-align:center}
.zenwb-git-fatal-ico{width:36px;height:36px;border-radius:999px;display:inline-flex;align-items:center;
  justify-content:center;color:var(--dsw-alias-state-error-primary,#c75f5f);
  background:color-mix(in srgb, var(--dsw-alias-state-error-primary,#c75f5f) 14%, transparent)}
.zenwb-git-fatal-ico svg{width:18px;height:18px;stroke:currentColor;stroke-width:1.6;
  stroke-linecap:round;stroke-linejoin:round;fill:none}
.zenwb-git-fatal-title{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}
.zenwb-git-fatal-body{font-size:11px;line-height:1.6;color:var(--dsw-alias-label-secondary);
  max-width:300px;white-space:pre-wrap;word-break:break-word}

/* \u2500\u2500 \u5386\u53F2\u89C6\u56FE\uFF08\u4E24\u7EA7\u94BB\u53D6\uFF09 \u2500\u2500 */
.zenwb-tabpanel{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}
.zenwb-git-commit-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.zenwb-commit-btn{appearance:none;-webkit-appearance:none;width:100%;box-sizing:border-box;
  border:none;border-bottom:1px solid var(--dsw-alias-border-l1);background:transparent;
  font-family:inherit;text-align:left;cursor:pointer;color:inherit}
.zenwb-commit-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-commit-btn:focus-visible{background:var(--dsw-alias-bg-layer-2)}
.zenwb-hist-detail{flex:1;min-height:0;display:flex;flex-direction:column}
.zenwb-hist-detail-commit{flex:none;display:flex;align-items:center;gap:6px;padding:4px 10px 6px;
  border-bottom:1px solid var(--dsw-alias-border-l1);min-width:0}
.zenwb-hist-meta{flex:none;display:flex;align-items:center;gap:8px;flex-wrap:wrap;
  padding:6px 10px;font-size:11px;color:var(--dsw-alias-label-tertiary,#8a8a99)}
.zenwb-hist-merge-note{font-size:10px;padding:2px 7px;border-radius:999px;
  border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);
  color:var(--dsw-alias-label-secondary)}
.zenwb-hist-files{flex:1;min-height:0;overflow:auto;list-style:none;margin:0;padding:4px 6px 10px;
  display:flex;flex-direction:column;gap:1px}
.zenwb-hist-file{appearance:none;-webkit-appearance:none;width:100%;box-sizing:border-box;display:flex;
  align-items:center;gap:6px;padding:5px 6px;border:none;border-radius:7px;background:transparent;
  color:var(--dsw-alias-label-primary);font-family:inherit;font-size:12px;text-align:left;
  cursor:pointer;min-height:30px}
.zenwb-hist-file:hover{background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-hist-file-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  font-size:12px;color:var(--dsw-alias-label-primary);word-break:break-all}
.zenwb-hist-file-stat{flex:none;display:inline-flex;gap:6px;font-size:10.5px;
  font-family:ui-monospace,Consolas,monospace}
.zenwb-hist-bin{font-size:10px;color:var(--dsw-alias-label-tertiary,#8a8a99)}
.zenwb-hist-loading{flex:1;display:flex;flex-direction:column;gap:6px;padding:10px}
.zenwb-hist-err{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;
  gap:10px;padding:24px 16px;font-size:12px;line-height:1.6;text-align:center;
  color:var(--dsw-alias-state-error-primary,#c75f5f);white-space:pre-wrap;word-break:break-word}
.zenwb-hist-empty,.zenwb-hist-empty-cta{flex:1;display:flex;flex-direction:column;align-items:center;
  justify-content:center;gap:6px;padding:28px 18px;text-align:center}
.zenwb-hist-empty{font-size:12px;color:var(--dsw-alias-label-secondary)}
.zenwb-hist-empty-title{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}
.zenwb-hist-empty-sub{font-size:11px;line-height:1.65;color:var(--dsw-alias-label-secondary);max-width:260px}
.zenwb-git-hist{flex:1;min-height:0;display:flex;flex-direction:column;overflow:auto}

/* \u2500\u2500 \u6A21\u6001\u786E\u8BA4\u6846\uFF08\u552F\u4E00\u505A\u7126\u5708\u7684\u7EC4\u4EF6\uFF09 \u2500\u2500 */
/* \u906E\u7F69\uFF1A\u4E3B\u9898\u6CA1\u6709\u72EC\u7ACB\u7684 overlay token\uFF0C\u7528 label-primary \u4E0E\u900F\u660E\u6DF7\u51FA\u4E2D\u6027\u538B\u6697\u5C42\uFF0C
   \u6D45\u8272\u4E3B\u9898\u4E0B\u81EA\u52A8\u53D8\u6DF1\u7070\uFF0C\u6DF1\u8272\u4E3B\u9898\u4E0B\u53D8\u6D45\u7070\uFF0C\u4E0D\u4F9D\u8D56\u786C\u7F16\u7801\u8272\u503C\uFF08\xA74.10 / R10\uFF09 */
.zenwb-confirm-mask{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;
  padding:16px;background:color-mix(in srgb, var(--dsw-alias-label-primary,#111) 45%, transparent)}
.zenwb-confirm{width:min(380px,100%);box-sizing:border-box;display:flex;flex-direction:column;gap:10px;
  padding:16px 18px;border-radius:14px;border:1px solid var(--dsw-alias-border-l1);
  background:var(--dsw-alias-bg-layer-1);box-shadow:0 18px 48px rgba(0,0,0,.32);
  color:var(--dsw-alias-label-primary)}
.zenwb-confirm-title{font-size:13px;font-weight:600;line-height:1.4}
.zenwb-confirm-body{font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary);
  white-space:pre-wrap;word-break:break-word;max-height:200px;overflow:auto}
.zenwb-confirm-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:2px}
.zenwb-confirm .zenwb-btn{height:30px;min-width:72px}
.zenwb-confirm-ok.zenwb-danger{background:var(--dsw-alias-state-error-primary,#c75f5f);
  border-color:var(--dsw-alias-state-error-primary,#c75f5f);color:var(--dsw-alias-bg-layer-1,#fff)}
.zenwb-confirm-ok.zenwb-danger:hover{filter:brightness(1.06);
  color:var(--dsw-alias-bg-layer-1,#fff);border-color:var(--dsw-alias-state-error-primary,#c75f5f)}
.zenwb-confirm-cancel:hover{border-color:var(--dsw-alias-label-tertiary,#8a8a99);color:var(--dsw-alias-label-primary)}

/* \u2500\u2500 \u7A84\u5C4F\uFF08\u2264520px\uFF09\uFF1A\u6D6E\u7A97\u964D\u7EA7\u4E3A\u5168\u5C4F sheet \u2500\u2500 */
@media (max-width:520px){
  .zenwb-float{inset:8px !important;left:8px !important;top:8px !important;
    width:auto !important;height:auto !important;border-radius:10px !important}
  .zenwb-float-bar{cursor:default}
  .zenwb-float-resize{display:none}
  .zenwb-git-branch{max-width:56%}
  .zenwb-branch-trigger{max-width:100%}
  .zenwb-branch-pop{min-width:0;left:0;right:0;width:auto}
  .zenwb-git-lnum{width:2.2em;padding:0 3px;font-size:10px}
  .zenwb-git-sec-hint{display:none}
  .zenwb-git-head{gap:6px;padding:6px 8px}
  .zenwb-git-changes{padding:4px 6px 8px}
}
/* \u2500\u2500 \u5E73\u677F\uFF08521\u2013900px\uFF09\uFF1A\u6536\u7D27\u4FA7\u8DDD\uFF0C\u907F\u514D\u6A2A\u5411\u6EA2\u51FA \u2500\u2500 */
@media (min-width:521px) and (max-width:900px){
  .zenwb-git-branch{max-width:44%}
}
/* \u2500\u2500 \u51CF\u5C11\u52A8\u6548 \u2500\u2500 */
@media (prefers-reduced-motion:reduce){
  .zenwb-sk::after{animation:none}
  .zenwb-spin,.zenwb-git-refresh.zenwb-busy svg{animation:none}
  .zenwb-git-status{transition:none}
  .zenwb-git-act:active{transform:none}
}
/* \u2500\u2500 \u9AD8\u5BF9\u6BD4\u5EA6\u504F\u597D\uFF1A\u884C\u53F7\u4E0E\u6B21\u8981\u6587\u5B57\u52A0\u6DF1\uFF0C\u4FDD\u8BC1 4.5:1 \u2500\u2500 */
@media (prefers-contrast:more){
  .zenwb-git-lnum,.zenwb-git-sec-empty,.zenwb-git-commit-meta,.zenwb-hist-meta{
    color:var(--dsw-alias-label-secondary)}
}
`.trim();
function ensureWorkbenchStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById("zenwb-style")) return;
  const style = document.createElement("style");
  style.id = "zenwb-style";
  style.textContent = WORKBENCH_CSS + "\n" + WORKBENCH_CSS_EXTRA + "\n" + WORKBENCH_CSS_V02;
  document.head.appendChild(style);
}

// src/client/shell-mount.ts
var import_react = require("react");
var MOUNT_IDS = [];
function mountShown(el) {
  const cluster = el.closest(".git-studio-header,.git-studio-fallback") ?? el;
  try {
    const cs = getComputedStyle(cluster);
    if (cs.display === "none" || cs.visibility === "hidden") return false;
    const r = cluster.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  } catch {
    return true;
  }
}
function findMountPoint() {
  if (typeof document === "undefined") return null;
  for (const id of MOUNT_IDS) {
    const el = document.getElementById(id);
    if (el?.isConnected && mountShown(el)) return el;
  }
  return null;
}
function useShellMount() {
  const [target, setTarget] = (0, import_react.useState)(() => findMountPoint());
  (0, import_react.useEffect)(() => {
    let timer;
    let observer;
    function check() {
      const el = findMountPoint();
      setTarget((prev) => {
        if (!prev) return el ?? prev;
        if (!prev.isConnected || !mountShown(prev)) return el;
        if (el && el !== prev) return el;
        return prev;
      });
    }
    check();
    try {
      observer = new MutationObserver(check);
      observer.observe(document.body, { childList: true });
    } catch {
    }
    timer = setInterval(check, 2e3);
    return () => {
      if (timer) clearInterval(timer);
      try {
        observer?.disconnect();
      } catch {
      }
    };
  }, []);
  return target;
}

// src/client/git-body.tsx
var import_react7 = require("react");

// src/client/api.ts
var API_TIMEOUT_MS = 2e4;
var NETWORK_TIMEOUT_MS = 13e4;
var CLIENT_ERROR = {
  /** 本地超时（AbortController 到期） */
  Timeout: "client-timeout",
  /** 调用方主动取消（组件卸载 / 同类新请求顶掉旧请求） */
  Aborted: "client-abort",
  /** 响应不是合法信封（网关兜底页、非 JSON） */
  BadResponse: "client-bad-response",
  /** fetch 本身失败（本地服务未起、连接被拒） */
  Network: "client-network"
};
var ApiError = class extends Error {
  constructor(message, opts) {
    super(message);
    this.name = "ApiError";
    this.code = opts.code;
    this.status = opts.status ?? 0;
    this.data = opts.data;
    this.method = opts.method;
  }
};
function isApiError(e, code) {
  if (!(e instanceof ApiError)) return false;
  return code === void 0 || e.code === code;
}
async function apiCall(method, payload, opts) {
  const timeoutMs = opts?.timeoutMs ?? API_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = timeoutMs > 0 ? setTimeout(() => controller.abort(), timeoutMs) : void 0;
  const onOuterAbort = () => controller.abort();
  if (opts?.signal) {
    if (opts.signal.aborted) controller.abort();
    else opts.signal.addEventListener("abort", onOuterAbort, { once: true });
  }
  try {
    let res;
    try {
      res = await fetch("/git-studio/api/" + method, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload ?? {}),
        signal: controller.signal
      });
    } catch (e) {
      if (e?.name === "AbortError") {
        if (opts?.signal?.aborted) {
          throw new ApiError("\u8BF7\u6C42\u5DF2\u53D6\u6D88", {
            code: CLIENT_ERROR.Aborted,
            method
          });
        }
        throw new ApiError("\u8BF7\u6C42\u8D85\u65F6\uFF08" + Math.round(timeoutMs / 1e3) + "s\uFF09\uFF1A" + method, {
          code: CLIENT_ERROR.Timeout,
          data: { method, timeoutMs },
          method
        });
      }
      throw new ApiError("\u65E0\u6CD5\u8FDE\u63A5\u672C\u5730 Git \u670D\u52A1\uFF1A" + String(e?.message ?? e), {
        code: CLIENT_ERROR.Network,
        method
      });
    }
    let body = null;
    try {
      body = await res.json();
    } catch {
    }
    if (!body || typeof body !== "object" || !("ok" in body)) {
      throw new ApiError("Git \u670D\u52A1\u8FD4\u56DE\u4E86\u65E0\u6CD5\u8BC6\u522B\u7684\u54CD\u5E94\uFF08HTTP " + res.status + "\uFF09", {
        code: CLIENT_ERROR.BadResponse,
        status: res.status,
        method
      });
    }
    if (body.ok === false) {
      const err = body.error ?? {};
      throw new ApiError(err.message || err.code || "HTTP " + res.status, {
        code: err.code || CLIENT_ERROR.BadResponse,
        status: res.status,
        data: err.data,
        method
      });
    }
    return body.value;
  } finally {
    if (timer) clearTimeout(timer);
    opts?.signal?.removeEventListener("abort", onOuterAbort);
  }
}
function errorList(e, key) {
  if (!isApiError(e)) return [];
  const raw = e.data?.[key];
  if (!Array.isArray(raw)) return [];
  return raw.filter((v) => typeof v === "string");
}
function describeApiError(e) {
  if (isApiError(e)) {
    switch (e.code) {
      case CLIENT_ERROR.Aborted:
        return "\u8BF7\u6C42\u5DF2\u53D6\u6D88";
      case CLIENT_ERROR.Timeout:
        return "Git \u64CD\u4F5C\u8D85\u65F6\uFF0C\u53EF\u80FD\u662F\u4ED3\u5E93\u8FC7\u5927\u6216\u7F51\u7EDC\u8F83\u6162\u3002\u53EF\u7A0D\u540E\u91CD\u8BD5\u3002";
      case CLIENT_ERROR.Network:
        return e.message;
      case CLIENT_ERROR.BadResponse:
        return e.message;
      case "bad-request": {
        const conflicts = errorList(e, "conflicts");
        if (conflicts.length) {
          return "\u8FD9\u4E9B\u6587\u4EF6\u4ECD\u5728\u51B2\u7A81\u4E2D\uFF0C\u9700\u5148\u89E3\u51B3\u5E76\u70B9\u300C\u6807\u8BB0\u4E3A\u5DF2\u89E3\u51B3\u300D\u518D\u6682\u5B58\uFF1A" + conflicts.slice(0, 5).join("\u3001") + (conflicts.length > 5 ? " \u7B49 " + conflicts.length + " \u4E2A" : "");
        }
        return e.message || "\u8BF7\u6C42\u53C2\u6570\u4E0D\u5408\u6CD5";
      }
      case "forbidden":
        return e.message || "\u6CA1\u6709\u6743\u9650\u8BBF\u95EE\u8BE5\u8DEF\u5F84";
      case "not-found":
        return e.message || "\u627E\u4E0D\u5230\u76EE\u6807\uFF08\u63D0\u4EA4\u6216\u65B9\u6CD5\uFF09";
      case "too-large":
        return "\u5185\u5BB9\u8FC7\u5927\uFF0C\u5DF2\u8D85\u8FC7\u9762\u677F\u53EF\u5904\u7406\u4E0A\u9650";
      case "git-locked":
        return "\u53E6\u4E00\u4E2A git \u64CD\u4F5C\u6B63\u5728\u8FDB\u884C\uFF08index.lock\uFF09\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5";
      case "git-conflict": {
        const conflicts = errorList(e, "conflicts");
        const head = conflicts.length ? conflicts.slice(0, 5).join("\u3001") : "";
        return "\u5B58\u5728\u672A\u89E3\u51B3\u7684\u51B2\u7A81\u6587\u4EF6" + (conflicts.length ? "\uFF08" + conflicts.length + " \u4E2A\uFF09\uFF1A" + head + (conflicts.length > 5 ? " \u7B49" : "") : "") + "\u3002\u8BF7\u5148\u89E3\u51B3\u51B2\u7A81\uFF0C\u518D\u6807\u8BB0\u4E3A\u5DF2\u89E3\u51B3\u3002";
      }
      case "git-diverged": {
        const ahead = Number(e.data?.ahead ?? 0);
        const behind = Number(e.data?.behind ?? 0);
        return "\u672C\u5730\u4E0E\u8FDC\u7AEF\u5DF2\u5206\u53C9\uFF08\u9886\u5148 " + ahead + "\u3001\u843D\u540E " + behind + "\uFF09\uFF0C\u65E0\u6CD5\u5FEB\u8FDB\u3002\u8BF7\u9009\u62E9\u5408\u5E76\u6216\u53D8\u57FA\u3002";
      }
      case "git-non-fast-forward":
        return "\u63A8\u9001\u88AB\u62D2\u7EDD\uFF1A\u8FDC\u7AEF\u6709\u672C\u5730\u6CA1\u6709\u7684\u63D0\u4EA4\uFF0C\u8BF7\u5148\u62C9\u53D6\u540E\u518D\u63A8\u9001\uFF08\u672C\u9762\u677F\u4E0D\u652F\u6301 force push\uFF09\u3002";
      case "git-no-upstream": {
        const remotes = errorList(e, "remotes");
        return remotes.length ? "\u8BE5\u5206\u652F\u6CA1\u6709\u4E0A\u6E38\u8FDC\u7AEF\uFF0C\u8BF7\u9009\u62E9\u8FDC\u7AEF\uFF1A" + remotes.join("\u3001") : "\u8BE5\u5206\u652F\u6CA1\u6709\u4E0A\u6E38\u8FDC\u7AEF\uFF0C\u8BF7\u5148\u6DFB\u52A0\u8FDC\u7AEF\u6216\u63A8\u9001\u65F6\u6307\u5B9A\u8FDC\u7AEF\u3002";
      }
      case "git-auth":
        return "\u9700\u8981\u4E00\u4E2A\u53EF\u7528\u7684 git \u51ED\u636E\uFF08HTTPS \u51ED\u636E\u7BA1\u7406\u5668\u6216 ssh-agent\uFF09\uFF0C\u672C\u9762\u677F\u4E0D\u6536\u96C6\u5BC6\u7801\u3002";
      case "git-not-found":
        return "\u65E0\u6CD5\u6267\u884C git\uFF0C\u8BF7\u786E\u8BA4\u672C\u673A\u5DF2\u5B89\u88C5 git \u5E76\u5728 PATH \u4E2D\u3002";
      case "git-error":
        return e.message || "git \u547D\u4EE4\u6267\u884C\u5931\u8D25";
      case "internal":
        return "\u670D\u52A1\u7AEF\u5185\u90E8\u9519\u8BEF\uFF08\u5DF2\u8BB0\u5F55\u65E5\u5FD7\uFF09\uFF0C\u8BF7\u91CD\u8BD5";
      default:
        return e.message || "\u64CD\u4F5C\u5931\u8D25";
    }
  }
  return String(e?.message ?? e ?? "\u64CD\u4F5C\u5931\u8D25");
}

// src/client/confirm.tsx
var import_react2 = require("react");
var import_jsx_runtime = require("react/jsx-runtime");
var FOCUSABLE = 'button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
function focusablesIn(root) {
  if (!root) return [];
  return Array.from(root.querySelectorAll(FOCUSABLE)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement
  );
}
function ConfirmDialog(props) {
  const {
    open,
    title,
    body,
    confirmLabel,
    cancelLabel = "\u53D6\u6D88",
    danger = true,
    onConfirm,
    onCancel
  } = props;
  const dialogRef = (0, import_react2.useRef)(null);
  const cancelRef = (0, import_react2.useRef)(null);
  const returnFocusRef = (0, import_react2.useRef)(null);
  const restoreFocus = (0, import_react2.useCallback)(() => {
    const target = returnFocusRef.current;
    returnFocusRef.current = null;
    if (target && document.contains(target)) {
      target.focus();
      return;
    }
    const fallback = document.querySelector("[data-git-studio-panel],.zenwb-float");
    fallback?.focus?.();
  }, []);
  (0, import_react2.useEffect)(() => {
    if (!open) return;
    returnFocusRef.current = document.activeElement ?? null;
    const el = cancelRef.current;
    if (el) el.focus();
    else focusablesIn(dialogRef.current)[0]?.focus();
    return () => {
      restoreFocus();
    };
  }, [open, restoreFocus]);
  (0, import_react2.useEffect)(() => {
    if (!open) return;
    function onKeyDown(ev) {
      if (ev.key === "Escape") {
        ev.preventDefault();
        ev.stopPropagation();
        onCancel();
        return;
      }
      if (ev.key !== "Tab") return;
      const list = focusablesIn(dialogRef.current);
      if (list.length === 0) {
        ev.preventDefault();
        dialogRef.current?.focus();
        return;
      }
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement;
      if (ev.shiftKey) {
        if (active === first || !dialogRef.current?.contains(active)) {
          ev.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialogRef.current?.contains(active)) {
        ev.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [open, onCancel]);
  if (!open) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "div",
    {
      className: "zenwb-confirm-mask",
      onMouseDown: (e) => {
        if (e.target === e.currentTarget) onCancel();
      },
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        "div",
        {
          ref: dialogRef,
          className: "zenwb-confirm",
          role: "alertdialog",
          "aria-modal": "true",
          "aria-labelledby": "zenwb-confirm-title",
          "aria-describedby": body ? "zenwb-confirm-body" : void 0,
          tabIndex: -1,
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { id: "zenwb-confirm-title", className: "zenwb-confirm-title", children: title }),
            body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { id: "zenwb-confirm-body", className: "zenwb-confirm-body", children: body }) : null,
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "zenwb-confirm-actions", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  ref: cancelRef,
                  type: "button",
                  className: "zenwb-btn zenwb-confirm-cancel",
                  onClick: onCancel,
                  children: cancelLabel
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  type: "button",
                  className: "zenwb-btn zenwb-confirm-ok" + (danger ? " zenwb-danger" : ""),
                  onClick: onConfirm,
                  children: confirmLabel
                }
              )
            ] })
          ]
        }
      )
    }
  );
}

// src/client/branch-menu.tsx
var import_react3 = require("react");
var import_jsx_runtime2 = require("react/jsx-runtime");
function BranchMenu(props) {
  const { sessionId, current, disabled, onSwitched, onError, onOpenChange } = props;
  const [open, setOpen] = (0, import_react3.useState)(false);
  const [loading, setLoading] = (0, import_react3.useState)(false);
  const [names, setNames] = (0, import_react3.useState)([]);
  const [busyName, setBusyName] = (0, import_react3.useState)(null);
  const [creating, setCreating] = (0, import_react3.useState)(false);
  const [newName, setNewName] = (0, import_react3.useState)("");
  const [err, setErr] = (0, import_react3.useState)(null);
  const triggerRef = (0, import_react3.useRef)(null);
  const listRef = (0, import_react3.useRef)(null);
  const inputRef = (0, import_react3.useRef)(null);
  (0, import_react3.useEffect)(() => {
    onOpenChange?.(open);
  }, [open, onOpenChange]);
  function toggle() {
    if (disabled) return;
    if (open) {
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
    setOpen(true);
    setErr(null);
    setLoading(true);
    apiCall("git.branch", { sessionId }).then((d) => {
      const list = "names" in d ? d.names : [];
      if (list.length === 0 && "isRepo" in d) {
        setErr("\u5F53\u524D\u5DE5\u4F5C\u533A\u4E0D\u662F Git \u4ED3\u5E93");
        setNames([]);
        return;
      }
      setNames(list.includes(current) ? list : [current, ...list]);
    }).catch((e) => setErr(describeApiError(e))).finally(() => setLoading(false));
  }
  (0, import_react3.useEffect)(() => {
    if (!open) return;
    if (creating) inputRef.current?.focus();
    else listRef.current?.querySelector('[role="option"]')?.focus();
  }, [open, creating, loading]);
  function close(restoreFocus = true) {
    setOpen(false);
    setCreating(false);
    setNewName("");
    setErr(null);
    if (restoreFocus) triggerRef.current?.focus();
  }
  function switchTo(branch) {
    if (busyName) return;
    if (branch === current) {
      close();
      return;
    }
    setBusyName(branch);
    setErr(null);
    apiCall("git.checkout", { sessionId, branch }).then(() => {
      setBusyName(null);
      close(false);
      onSwitched(branch);
    }).catch((e) => {
      setBusyName(null);
      setErr(describeApiError(e));
      onError(describeApiError(e));
    });
  }
  function create() {
    const name = newName.trim();
    if (name === "" || busyName) return;
    setBusyName(name);
    setErr(null);
    apiCall("git.checkout", { sessionId, branch: name, create: true }).then(() => {
      setBusyName(null);
      close(false);
      onSwitched(name);
    }).catch((e) => {
      setBusyName(null);
      setErr(describeApiError(e));
      onError(describeApiError(e));
    });
  }
  function onListKeyDown(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const items = Array.from(listRef.current?.querySelectorAll('[role="option"]') ?? []);
    if (items.length === 0) return;
    const active = document.activeElement;
    const idx = active ? items.indexOf(active) : -1;
    let next = 0;
    if (e.key === "ArrowDown") next = idx < 0 ? 0 : (idx + 1) % items.length;
    else if (e.key === "ArrowUp") next = idx < 0 ? items.length - 1 : (idx - 1 + items.length) % items.length;
    else if (e.key === "End") next = items.length - 1;
    items[next]?.focus();
  }
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "zenwb-branch-wrap", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
      "button",
      {
        ref: triggerRef,
        type: "button",
        className: "zenwb-git-branch zenwb-branch-trigger" + (open ? " zenwb-on" : ""),
        title: current,
        "aria-haspopup": "listbox",
        "aria-expanded": open,
        "aria-label": "\u5F53\u524D\u5206\u652F " + current + "\uFF0C\u70B9\u51FB\u5207\u6362\u5206\u652F",
        disabled,
        onClick: toggle,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ZenBranchIco, {}),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "zenwb-git-branch-name", children: current }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ZenCaret, {})
        ]
      }
    ),
    open ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "zenwb-branch-pop", children: [
      creating ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "zenwb-branch-create", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("label", { className: "zenwb-branch-create-label", htmlFor: "zenwb-branch-new", children: "\u65B0\u5206\u652F\u540D\uFF08\u4ECE\u5F53\u524D\u5206\u652F\u521B\u5EFA\uFF09" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "input",
          {
            id: "zenwb-branch-new",
            ref: inputRef,
            type: "text",
            className: "zenwb-branch-input",
            value: newName,
            onChange: (e) => setNewName(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                setCreating(false);
                setNewName("");
                triggerRef.current?.focus();
              } else if (e.key === "Enter") {
                e.preventDefault();
                create();
              }
            }
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "zenwb-branch-create-actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              type: "button",
              className: "zenwb-btn",
              onClick: () => {
                setCreating(false);
                setNewName("");
              },
              children: "\u53D6\u6D88"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              type: "button",
              className: "zenwb-btn zenwb-branch-create-ok",
              disabled: newName.trim() === "" || busyName !== null,
              onClick: create,
              children: busyName === newName.trim() && busyName !== "" ? "\u521B\u5EFA\u4E2D\u2026" : "\u521B\u5EFA\u5E76\u5207\u6362"
            }
          )
        ] })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "div",
          {
            ref: listRef,
            className: "zenwb-branch-list",
            role: "listbox",
            "aria-label": "\u672C\u5730\u5206\u652F",
            onKeyDown: onListKeyDown,
            children: [
              loading ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "zenwb-branch-note", children: "\u6B63\u5728\u52A0\u8F7D\u5206\u652F\u2026" }) : null,
              !loading && names.length === 0 && err === null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "zenwb-branch-note", children: "\u6CA1\u6709\u5206\u652F" }) : null,
              names.map((n) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                "button",
                {
                  type: "button",
                  role: "option",
                  "aria-selected": n === current,
                  className: "zenwb-branch-item" + (n === current ? " zenwb-on" : ""),
                  disabled: busyName !== null,
                  onClick: () => switchTo(n),
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "zenwb-branch-item-name", children: n }),
                    n === current ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "zenwb-branch-item-tag", children: "\u5F53\u524D" }) : busyName === n ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "zenwb-branch-item-tag", children: "\u5207\u6362\u4E2D\u2026" }) : null
                  ]
                },
                n
              ))
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "zenwb-branch-foot", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "button",
          {
            type: "button",
            className: "zenwb-branch-newbtn",
            onClick: () => {
              setCreating(true);
              setErr(null);
            },
            children: "\uFF0B \u65B0\u5EFA\u5206\u652F"
          }
        ) })
      ] }),
      err !== null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "zenwb-branch-err", role: "alert", children: err }) : null
    ] }) : null
  ] });
}
var ZenBranchIco = () => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "5", cy: "4", r: "1.8" }),
  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "5", cy: "12", r: "1.8" }),
  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "11", cy: "8", r: "1.8" }),
  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M5 5.8v4.4M5 8c0-2 2.4-1.6 4.2-2.2" })
] });
var ZenCaret = () => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", className: "zenwb-branch-caret", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M4.6 6.4 8 9.8l3.4-3.4" }) });

// src/client/history.tsx
var import_react5 = require("react");

// src/client/patch-view.tsx
var import_react4 = require("react");

// src/client/diff.ts
function parseHunkHeader(line) {
  const m = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line);
  if (!m) return null;
  return { oldStart: Number(m[1]), newStart: Number(m[3]), combined: false };
}
function parseCombinedHunkHeader(line) {
  const m = /^(@{3,})(.*?)\1/.exec(line);
  if (!m) return null;
  const body = m[2] ?? "";
  const plus = /\+(\d+)(?:,(\d+))?/.exec(body);
  const minus = /-(\d+)(?:,(\d+))?/.exec(body);
  if (!plus || !minus) return null;
  return { oldStart: Number(minus[1]), newStart: Number(plus[1]), combined: true };
}
function parsePatchRows(patch) {
  const rows = [];
  if (typeof patch !== "string" || patch === "") return rows;
  const lines = patch.replace(/\r\n?/g, "\n").split("\n");
  if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  let oldNo = 0;
  let newNo = 0;
  let inHunk = false;
  let combined = false;
  let combinedPrefix = 2;
  for (const line of lines) {
    if (line.startsWith("diff --git ") || line.startsWith("diff --combined ") || line.startsWith("diff --cc ")) {
      inHunk = false;
      combined = line.startsWith("diff --cc ") || line.startsWith("diff --combined ");
      rows.push({ kind: "file", text: line, combined });
      continue;
    }
    if (line.startsWith("@@")) {
      const combinedHeader = parseCombinedHunkHeader(line);
      if (combinedHeader) {
        inHunk = true;
        combined = true;
        const minusCount = (line.match(/-\d+(?:,\d+)?/g) ?? []).length;
        combinedPrefix = Math.max(1, minusCount);
        oldNo = combinedHeader.oldStart;
        newNo = combinedHeader.newStart;
        rows.push({
          kind: "hunk",
          text: line,
          combined: true,
          oldStart: combinedHeader.oldStart,
          newStart: combinedHeader.newStart
        });
        continue;
      }
      const header = parseHunkHeader(line);
      if (header) {
        inHunk = true;
        combined = false;
        oldNo = header.oldStart;
        newNo = header.newStart;
        rows.push({
          kind: "hunk",
          text: line,
          combined: false,
          oldStart: header.oldStart,
          newStart: header.newStart
        });
        continue;
      }
      inHunk = false;
      rows.push({ kind: "meta", text: line });
      continue;
    }
    if (!inHunk) {
      if (line === "") continue;
      rows.push({ kind: "meta", text: line });
      continue;
    }
    if (line.startsWith("\\")) {
      rows.push({ kind: "meta", text: line });
      continue;
    }
    if (combined) {
      const prefix = line.slice(0, combinedPrefix);
      const hasAdd = prefix.includes("+");
      const hasDel = prefix.includes("-");
      if (hasAdd) {
        rows.push({ kind: "add", text: line, oldNo: null, newNo: null, combined: true });
      } else if (hasDel) {
        rows.push({ kind: "del", text: line, oldNo: null, newNo: null, combined: true });
      } else {
        rows.push({ kind: "ctx", text: line, oldNo: null, newNo: null, combined: true });
      }
      continue;
    }
    if (line === "") {
      rows.push({ kind: "ctx", text: " ", oldNo, newNo });
      oldNo += 1;
      newNo += 1;
      continue;
    }
    const head = line[0];
    if (head === "+") {
      rows.push({ kind: "add", text: line, oldNo: null, newNo });
      newNo += 1;
    } else if (head === "-") {
      rows.push({ kind: "del", text: line, oldNo, newNo: null });
      oldNo += 1;
    } else {
      rows.push({ kind: "ctx", text: head === " " ? line : " " + line, oldNo, newNo });
      oldNo += 1;
      newNo += 1;
    }
  }
  return rows;
}
function lineNumberText(no, combined) {
  if (combined) return "\u2014";
  return no === null ? "" : String(no);
}
function patchCounts(rows) {
  let additions = 0;
  let deletions = 0;
  for (const r of rows) {
    if (r.combined) continue;
    if (r.kind === "add") additions += 1;
    else if (r.kind === "del") deletions += 1;
  }
  return { additions, deletions };
}

// src/client/patch-view.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var PATCH_RENDER_LIMIT = 500;
function collapseDefaultFor(path) {
  return /(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb|Cargo\.lock|poetry\.lock|composer\.lock|Gemfile\.lock|go\.sum)$/i.test(
    path
  ) || /(^|\/)(__tests__|tests|test|spec|snapshots)\//i.test(path) || /\.(test|spec|snap)\.[^./]+$/i.test(path);
}
function PatchSkeleton() {
  const rows = [
    { w: "92%", k: "" },
    { w: "78%", k: "zenwb-git-sk-add" },
    { w: "85%", k: "" },
    { w: "64%", k: "zenwb-git-sk-del" },
    { w: "88%", k: "" },
    { w: "72%", k: "zenwb-git-sk-add" },
    { w: "81%", k: "" },
    { w: "58%", k: "" }
  ];
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "zenwb-git-patch", "aria-busy": "true", "aria-label": "\u6B63\u5728\u8BFB\u53D6\u5DEE\u5F02", children: rows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "zenwb-git-l", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "zenwb-git-lnum", "aria-hidden": "true", children: " " }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "zenwb-git-lnum", "aria-hidden": "true", children: " " }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "zenwb-sk zenwb-git-sk-patch" + (r.k ? " " + r.k : ""), style: { width: r.w } })
  ] }, i)) });
}
function rowClass(row) {
  switch (row.kind) {
    case "file":
      return "zenwb-git-l zenwb-git-l-file";
    case "hunk":
      return "zenwb-git-l zenwb-git-l-hunk";
    case "add":
      return "zenwb-git-l zenwb-git-l-add";
    case "del":
      return "zenwb-git-l zenwb-git-l-del";
    case "meta":
      return "zenwb-git-l zenwb-git-l-meta";
    default:
      return "zenwb-git-l";
  }
}
function RowNumbers({ row }) {
  let oldTxt = "";
  let newTxt = "";
  if (row.kind === "add") {
    oldTxt = lineNumberText(row.oldNo, !!row.combined);
    newTxt = lineNumberText(row.newNo, !!row.combined);
  } else if (row.kind === "del") {
    oldTxt = lineNumberText(row.oldNo, !!row.combined);
    newTxt = lineNumberText(row.newNo, !!row.combined);
  } else if (row.kind === "ctx") {
    oldTxt = lineNumberText(row.oldNo, !!row.combined);
    newTxt = lineNumberText(row.newNo, !!row.combined);
  }
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "zenwb-git-lnum", "aria-hidden": "true", children: oldTxt }),
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "zenwb-git-lnum zenwb-git-lnum-new", "aria-hidden": "true", children: newTxt })
  ] });
}
function PatchView(props) {
  const { patch, path, error } = props;
  const [expanded, setExpanded] = (0, import_react4.useState)(!collapseDefaultFor(path));
  const [copied, setCopied] = (0, import_react4.useState)(false);
  const [copyErr, setCopyErr] = (0, import_react4.useState)(null);
  (0, import_react4.useEffect)(() => {
    setExpanded(!collapseDefaultFor(path));
    setCopied(false);
    setCopyErr(null);
  }, [path]);
  (0, import_react4.useEffect)(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1400);
    return () => clearTimeout(t);
  }, [copied]);
  const rows = patch === null || error ? [] : parsePatchRows(patch);
  const contentCount = rows.filter((r) => r.kind !== "file" && r.kind !== "meta").length;
  const counts = patchCounts(rows);
  const collapsedByDefault = collapseDefaultFor(path);
  const truncated = rows.length > PATCH_RENDER_LIMIT;
  const visible = expanded ? rows.slice(0, PATCH_RENDER_LIMIT) : [];
  async function copyPatch() {
    const txt = patch ?? "";
    setCopyErr(null);
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = txt;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const okCopy = document.execCommand("copy");
        ta.remove();
        if (okCopy) setCopied(true);
        else setCopyErr("\u590D\u5236\u5931\u8D25\uFF1A\u6D4F\u89C8\u5668\u62D2\u7EDD\u4E86\u526A\u8D34\u677F\u8BBF\u95EE");
      } catch {
        setCopyErr("\u590D\u5236\u5931\u8D25\uFF1A\u6D4F\u89C8\u5668\u62D2\u7EDD\u4E86\u526A\u8D34\u677F\u8BBF\u95EE");
      }
    }
  }
  if (error) {
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "zenwb-git-patch-err", role: "alert", children: error });
  }
  if (patch === null) return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(PatchSkeleton, {});
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "zenwb-git-patch-bar", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "zenwb-git-patch-counts", "aria-label": "\u65B0\u589E " + counts.additions + " \u884C\uFF0C\u5220\u9664 " + counts.deletions + " \u884C", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "zenwb-git-plus", children: [
          "+",
          counts.additions
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "zenwb-git-minus", children: [
          "\u2212",
          counts.deletions
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "zenwb-git-patch-spacer" }),
      copied ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "zenwb-git-copied", role: "status", children: "\u5DF2\u590D\u5236" }) : null,
      copyErr ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "zenwb-git-copied zenwb-git-copied-err", role: "alert", children: copyErr }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
        "button",
        {
          type: "button",
          className: "zenwb-iconbtn zenwb-git-copy" + (copied ? " zenwb-on" : ""),
          "aria-label": copied ? "\u5DF2\u590D\u5236 diff" : "\u590D\u5236 diff \u5230\u526A\u8D34\u677F",
          title: copied ? "\u5DF2\u590D\u5236" : "\u590D\u5236 diff",
          onClick: copyPatch,
          children: copied ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ZenCheckIco, {}) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ZenCopyIco, {})
        }
      )
    ] }),
    collapsedByDefault && !expanded ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("button", { type: "button", className: "zenwb-git-collapse-bar", onClick: () => setExpanded(true), children: [
      "\u6D4B\u8BD5/\u9501\u6587\u4EF6\uFF1A\u9ED8\u8BA4\u6298\u53E0 \xB7 \u5C55\u5F00\uFF08",
      contentCount,
      " \u884C\uFF09"
    ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
      collapsedByDefault ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "zenwb-git-collapse-bar", onClick: () => setExpanded(false), children: "\u6298\u53E0\uFF08\u6D4B\u8BD5/\u9501\u6587\u4EF6\uFF09" }) : null,
      rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "zenwb-git-patch-empty", children: "\u6B64\u6587\u4EF6\u6CA1\u6709\u6587\u672C\u5DEE\u5F02\uFF08\u53EF\u80FD\u662F\u4E8C\u8FDB\u5236\u3001\u6743\u9650\u53D8\u66F4\u6216\u4EC5\u6539\u540D\uFF09" }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "zenwb-git-patch", role: "group", "aria-label": "\u5DEE\u5F02\u5185\u5BB9", children: [
        visible.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: rowClass(r), title: r.kind === "meta" || r.kind === "hunk" ? r.text : void 0, children: [
          r.kind === "file" || r.kind === "meta" || r.kind === "hunk" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "zenwb-git-lnum", "aria-hidden": "true" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "zenwb-git-lnum zenwb-git-lnum-new", "aria-hidden": "true" })
          ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(RowNumbers, { row: r }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "zenwb-git-ltxt", children: r.text === "" ? " " : r.text })
        ] }, i)),
        truncated ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "zenwb-git-trunc", children: [
          "\u2026 \u5DF2\u622A\u65AD\uFF1A\u4EC5\u6E32\u67D3\u524D ",
          PATCH_RENDER_LIMIT,
          " \u884C\uFF08\u5171 ",
          rows.length,
          " \u884C\uFF09"
        ] }) : null
      ] })
    ] })
  ] });
}
var ZenCopyIco = () => /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("rect", { x: "5.2", y: "5.2", width: "7.6", height: "7.6", rx: "1.4" }),
  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M3.4 10.2V4.6c0-.8.6-1.4 1.4-1.4h5.6" })
] });
var ZenCheckIco = () => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("path", { d: "M3.2 8.4l3.2 3.2 6.4-7.2" }) });

// src/client/history.tsx
var import_jsx_runtime4 = require("react/jsx-runtime");
var LOG_PAGE = 30;
function HistoryView(props) {
  const { sessionId, resetKey, onBusy, onNotice, onFatal, backRef } = props;
  const [entries, setEntries] = (0, import_react5.useState)([]);
  const [done, setDone] = (0, import_react5.useState)(false);
  const [unborn, setUnborn] = (0, import_react5.useState)(false);
  const [loading, setLoading] = (0, import_react5.useState)(false);
  const [err, setErr] = (0, import_react5.useState)(null);
  const [commit, setCommit] = (0, import_react5.useState)(null);
  const [files, setFiles] = (0, import_react5.useState)(null);
  const [filesErr, setFilesErr] = (0, import_react5.useState)(null);
  const [filesLoading, setFilesLoading] = (0, import_react5.useState)(false);
  const [file, setFile] = (0, import_react5.useState)(null);
  const [patch, setPatch] = (0, import_react5.useState)(null);
  const [patchErr, setPatchErr] = (0, import_react5.useState)(null);
  const aliveRef = (0, import_react5.useRef)(true);
  const inflightRef = (0, import_react5.useRef)(/* @__PURE__ */ new Map());
  (0, import_react5.useEffect)(() => {
    aliveRef.current = true;
    const inflight = inflightRef.current;
    return () => {
      aliveRef.current = false;
      for (const ac of inflight.values()) ac.abort();
      inflight.clear();
    };
  }, []);
  function begin(kind) {
    inflightRef.current.get(kind)?.abort();
    const ac = new AbortController();
    inflightRef.current.set(kind, ac);
    return ac;
  }
  const loadPage = (0, import_react5.useCallback)(
    (reset) => {
      const ac = begin("log");
      setLoading(true);
      onBusy("log", true);
      const skip = reset ? 0 : entries.length;
      apiCall("git.log", { sessionId, skip }, { signal: ac.signal }).then((d) => {
        if (!aliveRef.current) return;
        if (!("entries" in d)) {
          setUnborn(false);
          setEntries([]);
          setDone(true);
          setErr("\u5F53\u524D\u5DE5\u4F5C\u533A\u4E0D\u662F Git \u4ED3\u5E93");
          return;
        }
        const list = d.entries ?? [];
        setUnborn(d.unborn === true);
        setEntries((prev) => reset ? list : [...prev, ...list]);
        setDone(list.length < (d.page || LOG_PAGE) || d.unborn === true);
        setErr(null);
        onFatal(null);
      }).catch((e) => {
        if (!aliveRef.current) return;
        if (e?.code === "client-abort") return;
        setErr(describeApiError(e));
      }).finally(() => {
        if (!aliveRef.current) return;
        setLoading(false);
        onBusy("log", false);
      });
    },
    [sessionId, entries.length, onBusy, onFatal]
  );
  (0, import_react5.useEffect)(() => {
    setCommit(null);
    setFiles(null);
    setFilesErr(null);
    setFile(null);
    setPatch(null);
    setPatchErr(null);
    setEntries([]);
    setDone(false);
    setUnborn(false);
    setErr(null);
    loadPage(true);
  }, [sessionId, resetKey]);
  const goBack = (0, import_react5.useCallback)(() => {
    if (file !== null) {
      setFile(null);
      setPatch(null);
      setPatchErr(null);
      return true;
    }
    if (commit !== null) {
      setCommit(null);
      setFiles(null);
      setFilesErr(null);
      return true;
    }
    return false;
  }, [file, commit]);
  (0, import_react5.useEffect)(() => {
    if (!backRef) return;
    backRef.current = goBack;
    return () => {
      backRef.current = null;
    };
  }, [backRef, goBack]);
  function openCommit(entry) {
    setCommit({ entry });
    setFile(null);
    setPatch(null);
    setPatchErr(null);
    setFiles(null);
    setFilesErr(null);
    setFilesLoading(true);
    onBusy("log", true);
    const ac = begin("commitFiles");
    apiCall("git.commitFiles", { sessionId, commit: entry.hash }, { signal: ac.signal }).then((d) => {
      if (!aliveRef.current) return;
      setFiles(d);
    }).catch((e) => {
      if (!aliveRef.current) return;
      if (e?.code === "client-abort") return;
      setFilesErr(describeApiError(e));
    }).finally(() => {
      if (!aliveRef.current) return;
      setFilesLoading(false);
      onBusy("log", false);
    });
  }
  function openFile(f) {
    if (!commit) return;
    setFile({ entry: commit.entry, file: f });
    setPatch(null);
    setPatchErr(null);
    onBusy("diff", true);
    const ac = begin("commitDiff");
    apiCall(
      "git.commitDiff",
      { sessionId, commit: commit.entry.hash, path: f.path },
      { signal: ac.signal }
    ).then((d) => {
      if (!aliveRef.current) return;
      setPatch(d.patch ?? "");
    }).catch((e) => {
      if (!aliveRef.current) return;
      if (e?.code === "client-abort") return;
      setPatchErr(describeApiError(e));
    }).finally(() => {
      if (!aliveRef.current) return;
      onBusy("diff", false);
    });
  }
  function backToFiles() {
    setFile(null);
    setPatch(null);
    setPatchErr(null);
  }
  function backToRoot() {
    setCommit(null);
    setFiles(null);
    setFilesErr(null);
    setFile(null);
    setPatch(null);
    setPatchErr(null);
    onNotice("");
  }
  if (file && commit) {
    return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "zenwb-hist-detail", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "zenwb-git-diff-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { type: "button", className: "zenwb-git-back", onClick: backToFiles, children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ZenBackIco, {}),
          "\u8FD4\u56DE\u6587\u4EF6\u5217\u8868"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "zenwb-git-diff-path", title: file.file.path, children: file.file.path }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "zenwb-git-side-tag", children: statusText(file.file.status) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "zenwb-hist-detail-commit", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "zenwb-git-commit-hash", children: commit.entry.hash }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "zenwb-git-commit-subj", title: commit.entry.subject, children: commit.entry.subject })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(PatchView, { patch, path: file.file.path, error: patchErr })
    ] });
  }
  if (commit) {
    const total = files?.files.length ?? 0;
    return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "zenwb-hist-detail", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "zenwb-git-diff-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { type: "button", className: "zenwb-git-back", onClick: backToRoot, children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(ZenBackIco, {}),
          "\u8FD4\u56DE\u5386\u53F2"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "zenwb-git-diff-path", title: commit.entry.subject, children: [
          commit.entry.hash,
          " \xB7 ",
          commit.entry.subject
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "zenwb-hist-meta", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
          commit.entry.author,
          " \xB7 ",
          commit.entry.date.slice(0, 10)
        ] }),
        files?.merge ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "zenwb-hist-merge-note", role: "note", children: "\u5408\u5E76\u63D0\u4EA4\uFF1A\u4E0E\u7B2C\u4E00\u7236\u63D0\u4EA4\u6BD4\u5BF9" }) : null
      ] }),
      filesLoading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "zenwb-hist-loading", "aria-busy": "true", children: "\u6B63\u5728\u8BFB\u53D6\u8BE5\u63D0\u4EA4\u7684\u6587\u4EF6\u2026" }) : filesErr ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "zenwb-hist-err", role: "alert", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { children: filesErr }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: "zenwb-btn", onClick: () => openCommit(commit.entry), children: "\u91CD\u8BD5" })
      ] }) : total === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "zenwb-hist-empty", children: "\u8BE5\u63D0\u4EA4\u6CA1\u6709\u6587\u4EF6\u53D8\u66F4\uFF08\u53EF\u80FD\u662F\u7A7A\u63D0\u4EA4\u6216\u5408\u5E76\u63D0\u4EA4\uFF09" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "zenwb-hist-files", role: "list", "aria-label": "\u8BE5\u63D0\u4EA4\u7684\u6587\u4EF6", children: files.files.map((f) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
        "button",
        {
          type: "button",
          className: "zenwb-hist-file",
          onClick: () => openFile(f),
          "aria-label": "\u67E5\u770B " + f.path + " \u5728\u672C\u6B21\u63D0\u4EA4\u4E2D\u7684\u5DEE\u5F02\uFF0C" + statusText(f.status),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "zenwb-git-badge zenwb-git-b-" + badgeClass(f.status), "aria-hidden": "true", children: f.status }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "zenwb-hist-file-name", title: f.path, children: f.path }),
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "zenwb-hist-file-stat", "aria-hidden": "true", children: f.additions === null ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "zenwb-hist-bin", children: "\u4E8C\u8FDB\u5236" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "zenwb-git-plus", children: [
                "+",
                f.additions
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "zenwb-git-minus", children: [
                "\u2212",
                f.deletions ?? 0
              ] })
            ] }) })
          ]
        }
      ) }, f.path)) })
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "zenwb-git-hist", children: loading && entries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "zenwb-hist-loading", "aria-busy": "true", "aria-label": "\u6B63\u5728\u52A0\u8F7D\u63D0\u4EA4\u5386\u53F2", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "zenwb-sk zenwb-git-sk-row" }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "zenwb-sk zenwb-git-sk-row", style: { width: "88%" } }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "zenwb-sk zenwb-git-sk-row", style: { width: "76%" } })
  ] }) : err ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "zenwb-hist-err", role: "alert", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { children: err }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { type: "button", className: "zenwb-btn", onClick: () => loadPage(true), children: "\u91CD\u8BD5" })
  ] }) : unborn ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "zenwb-hist-empty-cta", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "zenwb-hist-empty-title", children: "\u8FD8\u6CA1\u6709\u63D0\u4EA4" }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "zenwb-hist-empty-sub", children: "\u6682\u5B58\u53D8\u66F4\u5E76\u5B8C\u6210\u7B2C\u4E00\u6B21\u63D0\u4EA4\u540E\uFF0C\u8FD9\u91CC\u4F1A\u663E\u793A\u63D0\u4EA4\u5386\u53F2\u3002" })
  ] }) : entries.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "zenwb-hist-empty", children: "\u6CA1\u6709\u63D0\u4EA4\u8BB0\u5F55" }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "zenwb-git-commit-list", role: "list", "aria-label": "\u63D0\u4EA4\u5386\u53F2", children: entries.map((h) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
      "button",
      {
        type: "button",
        className: "zenwb-git-commit zenwb-commit-btn",
        onClick: () => openCommit(h),
        "aria-label": "\u67E5\u770B\u63D0\u4EA4 " + h.hash + "\uFF1A" + h.subject,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "zenwb-git-commit-top", children: [
            /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "zenwb-git-commit-hash", children: h.hash }),
            h.refs ? h.refs.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 3).map((r) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "zenwb-git-ref", children: r }, r)) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "zenwb-git-commit-subj", title: h.subject, children: h.subject }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: "zenwb-git-commit-meta", children: [
            h.author,
            " \xB7 ",
            h.date.slice(0, 10)
          ] })
        ]
      }
    ) }, h.hashFull ?? h.hash)) }),
    !done ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
      "button",
      {
        type: "button",
        className: "zenwb-git-more",
        disabled: loading,
        "aria-label": "\u52A0\u8F7D\u66F4\u65E9\u7684\u63D0\u4EA4",
        onClick: () => loadPage(false),
        children: loading ? "\u52A0\u8F7D\u4E2D\u2026" : "\u52A0\u8F7D\u66F4\u591A"
      }
    ) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "zenwb-git-more zenwb-git-end", children: "\u6CA1\u6709\u66F4\u65E9\u7684\u63D0\u4EA4\u4E86" })
  ] }) });
}
function statusText(status) {
  switch (status) {
    case "A":
      return "\u65B0\u589E";
    case "M":
      return "\u4FEE\u6539";
    case "D":
      return "\u5220\u9664";
    case "R":
      return "\u91CD\u547D\u540D";
    case "C":
      return "\u590D\u5236";
    case "T":
      return "\u7C7B\u578B\u53D8\u66F4";
    default:
      return String(status);
  }
}
function badgeClass(status) {
  if (status === "T") return "M";
  return status;
}
var ZenBackIco = () => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("path", { d: "M9.6 3.6 5.2 8l4.4 4.4" }) });

// src/client/sync-bar.tsx
var import_react6 = require("react");
var import_jsx_runtime5 = require("react/jsx-runtime");
var SLOW_HINT_MS = 1e4;
function SyncBar(props) {
  const {
    sessionId,
    upstream,
    detached,
    unborn,
    disabled,
    remotes = [],
    onOpError,
    onSynced,
    onBusy,
    backRef
  } = props;
  const [menuOpen, setMenuOpen] = (0, import_react6.useState)(false);
  const [busyAction, setBusyAction] = (0, import_react6.useState)(null);
  const [slow, setSlow] = (0, import_react6.useState)(false);
  const [pending, setPending] = (0, import_react6.useState)(null);
  const wrapRef = (0, import_react6.useRef)(null);
  const triggerRef = (0, import_react6.useRef)(null);
  const dismissRef = (0, import_react6.useRef)(null);
  const menuRef = (0, import_react6.useRef)(null);
  const slowTimerRef = (0, import_react6.useRef)(null);
  const aliveRef = (0, import_react6.useRef)(true);
  (0, import_react6.useEffect)(() => {
    if (pending === null) return;
    dismissRef.current?.focus();
  }, [pending]);
  (0, import_react6.useEffect)(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      if (slowTimerRef.current) clearTimeout(slowTimerRef.current);
    };
  }, []);
  (0, import_react6.useEffect)(() => {
    if (!menuOpen) return;
    function onDown(ev) {
      const target = ev.target;
      if (target && wrapRef.current?.contains(target)) return;
      setMenuOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen]);
  const escBack = (0, import_react6.useCallback)(() => {
    if (pending !== null && (pending.kind === "diverged" || pending.remotes.length > 0)) {
      setPending(null);
      triggerRef.current?.focus();
      return true;
    }
    if (menuOpen) {
      setMenuOpen(false);
      triggerRef.current?.focus();
      return true;
    }
    return false;
  }, [pending, menuOpen]);
  (0, import_react6.useEffect)(() => {
    if (!backRef) return;
    backRef.current = escBack;
    return () => {
      backRef.current = null;
    };
  }, [backRef, escBack]);
  const isBusy = busyAction !== null;
  const blocked = disabled || isBusy;
  function menuItems() {
    return Array.from(menuRef.current?.querySelectorAll('[role="menuitem"]') ?? []);
  }
  function onMenuKeyDown(ev) {
    if (ev.key === "Escape") {
      ev.preventDefault();
      ev.stopPropagation();
      setMenuOpen(false);
      triggerRef.current?.focus();
      return;
    }
    if (ev.key === "Tab") {
      setMenuOpen(false);
      return;
    }
    if (ev.key !== "ArrowDown" && ev.key !== "ArrowUp" && ev.key !== "Home" && ev.key !== "End") return;
    const items = menuItems();
    if (items.length === 0) return;
    ev.preventDefault();
    const active = document.activeElement;
    const idx = active ? items.indexOf(active) : -1;
    let next = 0;
    if (ev.key === "ArrowDown") next = idx < 0 ? 0 : (idx + 1) % items.length;
    else if (ev.key === "ArrowUp") next = idx <= 0 ? items.length - 1 : idx - 1;
    else if (ev.key === "Home") next = 0;
    else next = items.length - 1;
    items[next]?.focus();
  }
  (0, import_react6.useEffect)(() => {
    if (!menuOpen) return;
    const items = menuItems();
    items[0]?.focus();
  }, [menuOpen]);
  function runNet(action, method, payload, onOk) {
    if (blocked) return;
    setBusyAction(action);
    onBusy(true);
    setSlow(false);
    onOpError("", null);
    slowTimerRef.current = setTimeout(() => {
      if (aliveRef.current) setSlow(true);
    }, SLOW_HINT_MS);
    apiCall(method, { sessionId, ...payload }, { timeoutMs: NETWORK_TIMEOUT_MS }).then((value) => {
      if (!aliveRef.current) return;
      setPending(null);
      onOk(value);
    }).catch((e) => {
      if (!aliveRef.current) return;
      if (isApiError(e, "client-abort")) return;
      const text = describeApiError(e);
      const code = isApiError(e) ? e.code : null;
      if (code === "git-diverged") {
        setPending({
          kind: "diverged",
          ahead: Number(e.data?.ahead ?? 0) || 0,
          behind: Number(e.data?.behind ?? 0) || 0
        });
      } else if (code === "git-no-upstream") {
        setPending({ kind: "no-upstream", remotes: errorList(e, "remotes") });
      } else if (code === "git-conflict") {
        setPending(null);
      }
      onOpError(text, code);
    }).finally(() => {
      if (slowTimerRef.current) clearTimeout(slowTimerRef.current);
      if (!aliveRef.current) return;
      setBusyAction(null);
      setSlow(false);
      onBusy(false);
    });
  }
  function doFetch(remote) {
    setMenuOpen(false);
    runNet("fetch", "git.fetch", remote ? { remote } : {}, (v) => {
      onSynced(v?.message || "\u5DF2\u83B7\u53D6\u8FDC\u7AEF\u66F4\u65B0");
    });
  }
  function doPull(strategy, remote) {
    setMenuOpen(false);
    runNet("pull", "git.pull", { strategy, ...remote ? { remote } : {} }, (v) => {
      const outcome = v?.status ?? "up-to-date";
      onSynced(
        outcome === "up-to-date" ? "\u5DF2\u662F\u6700\u65B0\uFF0C\u65E0\u9700\u62C9\u53D6" : outcome === "fast-forward" ? "\u5DF2\u5FEB\u8FDB\u5230\u8FDC\u7AEF\u6700\u65B0" : outcome === "merged" ? "\u5DF2\u5408\u5E76\u8FDC\u7AEF\u66F4\u65B0" : "\u5DF2\u53D8\u57FA\u5230\u8FDC\u7AEF\u6700\u65B0"
      );
    });
  }
  function doPush(remote, setUpstream) {
    setMenuOpen(false);
    runNet("push", "git.push", { ...remote ? { remote } : {}, ...setUpstream ? { setUpstream: true } : {} }, (v) => {
      const where = v?.remote && v?.branch ? "\u5230 " + v.remote + "/" + v.branch : "";
      onSynced(v?.message || "\u5DF2\u63A8\u9001" + where);
    });
  }
  const ahead = upstream?.ahead ?? 0;
  const behind = upstream?.behind ?? 0;
  const hasUpstream = upstream !== null;
  const even = hasUpstream && ahead === 0 && behind === 0;
  const label = !hasUpstream ? "\u672A\u8BBE\u4E0A\u6E38" : even ? "\u5DF2\u540C\u6B65" : [ahead > 0 ? "\u9886\u5148 " + ahead : "", behind > 0 ? "\u843D\u540E " + behind : ""].filter(Boolean).join("\uFF0C");
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "zenwb-sync", ref: wrapRef, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
      "button",
      {
        ref: triggerRef,
        type: "button",
        className: "zenwb-sync-chip" + (menuOpen ? " zenwb-on" : "") + (hasUpstream ? "" : " zenwb-sync-none") + (busyAction ? " zenwb-busy" : ""),
        "aria-haspopup": "menu",
        "aria-expanded": menuOpen,
        "aria-label": busyAction ? syncBusyText(busyAction) : "\u540C\u6B65\uFF1A" + label + (hasUpstream ? "\uFF08\u4E0A\u6E38 " + upstream.name + "\uFF09" : "") + "\uFF0C\u70B9\u51FB\u9009\u62E9\u64CD\u4F5C",
        title: hasUpstream ? upstream.name : "\u8BE5\u5206\u652F\u6CA1\u6709\u4E0A\u6E38\u8FDC\u7AEF",
        disabled: blocked || detached || unborn,
        onClick: () => setMenuOpen((v) => !v),
        children: [
          busyAction ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "zenwb-sync-spin", "aria-hidden": "true" }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(SyncIco, {}),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "zenwb-sync-text", "aria-hidden": "true", children: busyAction ? syncBusyText(busyAction) : label }),
          hasUpstream && !even ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "zenwb-sync-counts", "aria-hidden": "true", children: [
            ahead > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "zenwb-git-ahead", children: [
              "\u2191",
              ahead
            ] }) : null,
            behind > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "zenwb-git-behind", children: [
              "\u2193",
              behind
            ] }) : null
          ] }) : null
        ]
      }
    ),
    menuOpen ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
      "div",
      {
        ref: menuRef,
        className: "zenwb-sync-menu",
        role: "menu",
        "aria-label": "\u540C\u6B65\u64CD\u4F5C",
        onKeyDown: onMenuKeyDown,
        children: [
          hasUpstream ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", role: "menuitem", className: "zenwb-menu-item", onClick: () => doPull("ff-only"), children: "\u62C9\u53D6\uFF08\u4EC5\u5FEB\u8FDB\uFF09" }),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "button",
              {
                type: "button",
                role: "menuitem",
                className: "zenwb-menu-item",
                onClick: () => doPull("merge"),
                children: "\u62C9\u53D6\u5E76\u5408\u5E76"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "button",
              {
                type: "button",
                role: "menuitem",
                className: "zenwb-menu-item",
                onClick: () => doPull("rebase"),
                children: "\u62C9\u53D6\u5E76\u53D8\u57FA"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "zenwb-menu-sep" })
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", role: "menuitem", className: "zenwb-menu-item", onClick: () => doFetch(), children: "\u83B7\u53D6\u8FDC\u7AEF\u66F4\u65B0" }),
          hasUpstream ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("button", { type: "button", role: "menuitem", className: "zenwb-menu-item", onClick: () => doPush(), children: "\u63A8\u9001" }) : remotes.length === 1 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
            "button",
            {
              type: "button",
              role: "menuitem",
              className: "zenwb-menu-item",
              onClick: () => doPush(remotes[0], true),
              title: "\u63A8\u9001\u5230 " + remotes[0] + " \u5E76\u8BBE\u7F6E\u4E3A\u4E0A\u6E38",
              children: [
                "\u63A8\u9001\u5E76\u8BBE\u7F6E\u4E0A\u6E38\uFF08",
                remotes[0],
                "\uFF09"
              ]
            }
          ) : remotes.length > 1 ? remotes.map((r) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
            "button",
            {
              type: "button",
              role: "menuitem",
              className: "zenwb-menu-item",
              onClick: () => doPush(r, true),
              children: [
                "\u63A8\u9001\u5230 ",
                r,
                " \u5E76\u8BBE\u7F6E\u4E0A\u6E38"
              ]
            },
            r
          )) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "zenwb-menu-note", children: "\u6CA1\u6709\u914D\u7F6E\u8FDC\u7AEF\uFF0C\u8BF7\u5148\u5728\u7EC8\u7AEF\u6DFB\u52A0 remote" })
        ]
      }
    ) : null,
    isBusy && slow ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "zenwb-sync-slow", role: "status", children: busyAction === "push" ? "\u9996\u6B21\u63A8\u9001\u53EF\u80FD\u9700\u8981\u8BA4\u8BC1\uFF08HTTPS \u51ED\u636E\u7BA1\u7406\u5668\u6216 ssh-agent\uFF09" : "\u8FD8\u5728\u7B49\u5F85\u8FDC\u7AEF\u54CD\u5E94\uFF0C\u53EF\u80FD\u662F\u7F51\u7EDC\u8F83\u6162\u6216\u9700\u8981\u8BA4\u8BC1\uFF08HTTPS \u51ED\u636E\u7BA1\u7406\u5668\u6216 ssh-agent\uFF09" }) : null,
    pending?.kind === "diverged" ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
      "div",
      {
        className: "zenwb-sync-prompt",
        role: "alertdialog",
        "aria-label": "\u8FDC\u7AEF\u4E0E\u672C\u5730\u5DF2\u5206\u53C9",
        "aria-describedby": "zenwb-diverged-body",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "zenwb-sync-prompt-body", id: "zenwb-diverged-body", children: [
            "\u672C\u5730\u9886\u5148 ",
            pending.ahead,
            "\u3001\u843D\u540E ",
            pending.behind,
            "\uFF0C\u65E0\u6CD5\u5FEB\u8FDB\u3002\u8BF7\u9009\u62E9\u5904\u7406\u65B9\u5F0F\uFF1A"
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "zenwb-sync-prompt-actions", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "button",
              {
                ref: dismissRef,
                type: "button",
                className: "zenwb-btn",
                disabled: isBusy,
                onClick: () => {
                  setPending(null);
                  triggerRef.current?.focus();
                },
                children: "\u7A0D\u540E\u518D\u8BF4"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "button",
              {
                type: "button",
                className: "zenwb-btn",
                disabled: isBusy,
                onClick: () => doPull("merge"),
                children: "\u5408\u5E76\u62C9\u53D6"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "button",
              {
                type: "button",
                className: "zenwb-btn zenwb-sync-primary",
                disabled: isBusy,
                onClick: () => doPull("rebase"),
                children: busyAction === "pull" ? "\u53D8\u57FA\u4E2D\u2026" : "\u53D8\u57FA\u62C9\u53D6"
              }
            )
          ] })
        ]
      }
    ) : null,
    pending?.kind === "no-upstream" && pending.remotes.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(
      "div",
      {
        className: "zenwb-sync-prompt",
        role: "alertdialog",
        "aria-label": "\u672A\u8BBE\u7F6E\u4E0A\u6E38\u8FDC\u7AEF",
        "aria-describedby": "zenwb-upstream-body",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "zenwb-sync-prompt-body", id: "zenwb-upstream-body", children: "\u8BE5\u5206\u652F\u6CA1\u6709\u4E0A\u6E38\uFF0C\u8BF7\u9009\u62E9\u8981\u63A8\u9001\u5230\u54EA\u4E2A\u8FDC\u7AEF\uFF1A" }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "zenwb-sync-prompt-actions", children: [
            /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "button",
              {
                ref: dismissRef,
                type: "button",
                className: "zenwb-btn",
                disabled: isBusy,
                onClick: () => {
                  setPending(null);
                  triggerRef.current?.focus();
                },
                children: "\u53D6\u6D88"
              }
            ),
            pending.remotes.map((r) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
              "button",
              {
                type: "button",
                className: "zenwb-btn zenwb-sync-primary",
                disabled: isBusy,
                onClick: () => doPush(r, true),
                children: r
              },
              r
            ))
          ] })
        ]
      }
    ) : null
  ] });
}
function syncBusyText(action) {
  if (action === "fetch") return "\u83B7\u53D6\u4E2D\u2026";
  if (action === "pull") return "\u62C9\u53D6\u4E2D\u2026";
  return "\u63A8\u9001\u4E2D\u2026";
}
var SyncIco = () => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d: "M2.6 6.2A5.6 5.6 0 0 1 13 5" }),
  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d: "M13.4 9.8A5.6 5.6 0 0 1 3 11" }),
  /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("path", { d: "M12.6 2.4v3.2h-3.2M3.4 13.6v-3.2h3.2" })
] });

// src/client/rows.ts
var CONFLICT_XY = ["UU", "AA", "DD", "AU", "UA", "DU", "UD"];
function isConflictEntry(e) {
  if (e.conflict === true) return true;
  return CONFLICT_XY.includes(e.xy);
}
function badgeOf(xy, side, conflict) {
  if (conflict) return "!";
  if (xy === "??") return "??";
  return xy[side] ?? " ";
}
function groupStatusEntries(entries) {
  const conflicts = [];
  const staged = [];
  const unstaged = [];
  const untracked = [];
  for (const e of entries ?? []) {
    if (typeof e?.path !== "string" || typeof e?.xy !== "string") continue;
    const conflict = isConflictEntry(e);
    const origPath = e.origPath ?? null;
    if (conflict) {
      conflicts.push({
        path: e.path,
        badge: "!",
        staged: false,
        untracked: false,
        conflict: true,
        origPath
      });
      continue;
    }
    if (e.xy === "??") {
      untracked.push({ path: e.path, badge: "??", staged: false, untracked: true, conflict: false, origPath });
      continue;
    }
    if (e.xy[0] !== " " && e.xy[0] !== "?") {
      staged.push({
        path: e.path,
        badge: badgeOf(e.xy, 0, false),
        staged: true,
        untracked: false,
        conflict: false,
        origPath
      });
    }
    if (e.xy[1] !== " " && e.xy[1] !== "?") {
      unstaged.push({
        path: e.path,
        badge: badgeOf(e.xy, 1, false),
        staged: false,
        untracked: false,
        conflict: false,
        origPath
      });
    }
  }
  return { conflicts, staged, unstaged, untracked };
}
function filterRows(rows, query) {
  const q = query.trim().toLowerCase();
  if (q === "") return rows;
  return rows.filter(
    (r) => r.path.toLowerCase().includes(q) || (r.origPath ?? "").toLowerCase().includes(q)
  );
}
function stageAllTargets(rows) {
  return [...rows.unstaged, ...rows.untracked].map((r) => r.path);
}
function unstageAllTargets(rows) {
  return rows.staged.map((r) => r.path);
}

// src/client/git-body.tsx
var import_jsx_runtime6 = require("react/jsx-runtime");
var REFRESH_MIN_INTERVAL_MS = 3e3;
var GitFiFile = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M4.2 2h4.6l3.6 3.6v7.8c0 .9-.7 1.6-1.6 1.6H4.2c-.9 0-1.6-.7-1.6-1.6V3.6c0-.9.7-1.6 1.6-1.6z" }),
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M8.6 2.2v3.6h3.6" })
] });
var GitFiImg = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("rect", { x: "2", y: "3", width: "12", height: "10", rx: "1.6" }),
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("circle", { cx: "5.7", cy: "6.4", r: "1.1" }),
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M2.9 11.5l3.3-3.5 2.5 2.6 1.9-1.8 2.5 2.6" })
] });
var GitFiDoc = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M4.2 2h4.6l3.6 3.6v7.8c0 .9-.7 1.6-1.6 1.6H4.2c-.9 0-1.6-.7-1.6-1.6V3.6c0-.9.7-1.6 1.6-1.6z" }),
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M5.6 8h4.8M5.6 10.6h4.8" })
] });
var GitFiCode = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M5.8 4.2 2.4 8l3.4 3.8" }),
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M10.2 4.2 13.6 8l-3.4 3.8" })
] });
var GitFiZip = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M4.2 2h4.6l3.6 3.6v7.8c0 .9-.7 1.6-1.6 1.6H4.2c-.9 0-1.6-.7-1.6-1.6V3.6c0-.9.7-1.6 1.6-1.6z" }),
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M7.4 2.2v1.6M7.4 5v1.6M7.4 7.8v1.6" })
] });
var GitActPlus = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M8 3.2v9.6M3.2 8h9.6" }) });
var GitActMinus = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M3.2 8h9.6" }) });
var GitActUndo = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M7 3.5H4.2c-.9 0-1.6.7-1.6 1.6v1.2c0 .9.7 1.6 1.6 1.6H9.8" }),
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M6.2 2.2 3.6 4.8l2.6 2.6" })
] });
var GitActCheck = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M3.2 8.4l3.2 3.2 6.4-7.2" }) });
var GitRefreshIco = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M13.2 8A5.2 5.2 0 1 1 8 2.8c2 0 3.7 1.1 4.6 2.8" }),
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M12.9 1.8v3.8h-3.8" })
] });
var GitCheckHeroIco = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("svg", { viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M4.5 12.5l5 5 10-11" }) });
var GitSearchIco = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("circle", { cx: "7", cy: "7", r: "4.2" }),
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M10.2 10.2 13.4 13.4" })
] });
var GitWarnIco = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: [
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M8 2.6 14.2 13.4H1.8z" }),
  /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M8 6.4v3.2M8 11.6v.1" })
] });
var GitBackIco = () => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("svg", { viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("path", { d: "M9.6 3.6 5.2 8l4.4 4.4" }) });
var IMG_EXT = /* @__PURE__ */ new Set(["png", "jpg", "jpeg", "gif", "webp", "bmp", "ico", "svg", "avif"]);
var DOC_EXT = /* @__PURE__ */ new Set(["md", "markdown", "txt", "pdf", "doc", "docx"]);
var CODE_EXT = /* @__PURE__ */ new Set(["ts", "tsx", "js", "jsx", "mjs", "cjs", "py", "rs", "go", "c", "h", "cpp", "hpp", "java", "kt", "swift", "rb", "php", "cs", "vue", "svelte", "json", "jsonc", "yaml", "yml", "toml", "ini", "cfg", "sh", "bat", "ps1", "sql", "html", "css", "scss", "less", "xml", "lua", "dart"]);
var ZIP_EXT = /* @__PURE__ */ new Set(["zip", "gz", "tar", "rar", "7z", "bz2", "xz", "zst"]);
function baseName(p) {
  const i = p.lastIndexOf("/");
  return i >= 0 ? p.slice(i + 1) : p;
}
function dirName(p) {
  const i = p.lastIndexOf("/");
  return i > 0 ? p.slice(0, i) : "";
}
function gitFileIcon(name) {
  const ext = name.includes(".") ? name.slice(name.lastIndexOf(".") + 1).toLowerCase() : "";
  if (IMG_EXT.has(ext)) return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-fi zenwb-fi-img", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(GitFiImg, {}) });
  if (DOC_EXT.has(ext)) return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-fi zenwb-fi-doc", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(GitFiDoc, {}) });
  if (CODE_EXT.has(ext)) return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-fi zenwb-fi-code", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(GitFiCode, {}) });
  if (ZIP_EXT.has(ext)) return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-fi zenwb-fi-zip", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(GitFiZip, {}) });
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-fi zenwb-fi-file", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(GitFiFile, {}) });
}
function GitSkeleton() {
  const rows = ["96%", "78%", "88%", "64%", "91%", "73%"];
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "zenwb-git-sk", "aria-busy": "true", "aria-label": "\u6B63\u5728\u52A0\u8F7D Git \u72B6\u6001", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-sk zenwb-git-sk-head" }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-sk zenwb-git-sk-sec" }),
    rows.slice(0, 3).map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-sk zenwb-git-sk-row", style: { width: w } }, i)),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-sk zenwb-git-sk-sec" }),
    rows.slice(3).map((w, i) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-sk zenwb-git-sk-row", style: { width: w } }, i))
  ] });
}
function FileRow({ row, active, actions, onOpen, disabled, conflictTag }) {
  const dir = dirName(row.path);
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("li", { className: "zenwb-git-row" + (active ? " zenwb-on" : "") + (row.conflict ? " zenwb-git-row-conflict" : ""), children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      "span",
      {
        className: "zenwb-git-badge " + (row.conflict ? "zenwb-git-b-conflict" : "zenwb-git-b-" + (row.badge === "??" ? "U" : row.badge)),
        "aria-hidden": "true",
        children: conflictTag ? "\u51B2\u7A81" : row.badge
      }
    ),
    gitFileIcon(baseName(row.path)),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
      "button",
      {
        type: "button",
        className: "zenwb-git-row-name",
        title: row.path,
        "aria-label": "\u67E5\u770B " + row.path + " \u7684\u5DEE\u5F02",
        "aria-expanded": active,
        onClick: onOpen,
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-git-row-basename", children: baseName(row.path) }),
          dir ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "zenwb-git-row-dir", children: [
            " ",
            dir
          ] }) : null,
          row.origPath ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "zenwb-git-row-orig", title: "\u539F\u540D " + row.origPath, children: [
            " ",
            "\u2190 ",
            row.origPath
          ] }) : null
        ]
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-git-row-actions", children: actions.map((a) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      "button",
      {
        type: "button",
        className: "zenwb-git-act" + (a.danger ? " zenwb-git-act-danger" : ""),
        title: a.label,
        "aria-label": a.aria,
        disabled,
        onClick: (e) => {
          e.stopPropagation();
          a.run();
        },
        children: a.icon
      },
      a.key
    )) })
  ] });
}
function ChangeDiffView(props) {
  const { sel, patch, patchErr, onBack, onResolveConflict, resolving } = props;
  const sideText = sel.conflict ? "\u51B2\u7A81" : sel.untracked ? "\u65B0\u6587\u4EF6" : sel.staged ? "\u5DF2\u6682\u5B58" : "\u5DE5\u4F5C\u533A";
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "zenwb-git-diff", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "zenwb-git-diff-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { type: "button", className: "zenwb-git-back", onClick: onBack, "aria-label": "\u8FD4\u56DE\u6587\u4EF6\u5217\u8868", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(GitBackIco, {}),
        "\u8FD4\u56DE"
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-git-diff-path", title: sel.path, children: sel.path }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-git-side-tag", children: sideText }),
      sel.conflict && onResolveConflict ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "button",
        {
          type: "button",
          className: "zenwb-btn zenwb-git-resolve",
          disabled: resolving,
          onClick: onResolveConflict,
          "aria-label": "\u5C06 " + sel.path + " \u6807\u8BB0\u4E3A\u5DF2\u89E3\u51B3\u5E76\u6682\u5B58",
          children: resolving ? "\u5904\u7406\u4E2D\u2026" : "\u6807\u8BB0\u5DF2\u89E3\u51B3"
        }
      ) : null
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(PatchView, { patch, path: sel.path, error: patchErr })
  ] });
}
function GitBody(props) {
  const sessionId = props?.sessionId;
  const escRef = props?.escRef;
  const [status, setStatus] = (0, import_react7.useState)(null);
  const [fatal, setFatal] = (0, import_react7.useState)(null);
  const [fatalCode, setFatalCode] = (0, import_react7.useState)(null);
  const [opError, setOpError] = (0, import_react7.useState)(null);
  const [busy, setBusy] = (0, import_react7.useState)(() => /* @__PURE__ */ new Set());
  const [view, setView] = (0, import_react7.useState)("changes");
  const [sel, setSel] = (0, import_react7.useState)(null);
  const [patch, setPatch] = (0, import_react7.useState)(null);
  const [patchErr, setPatchErr] = (0, import_react7.useState)(null);
  const [msg, setMsg] = (0, import_react7.useState)("");
  const [commitErr, setCommitErr] = (0, import_react7.useState)(null);
  const [notice, setNotice] = (0, import_react7.useState)("");
  const [query, setQuery] = (0, import_react7.useState)("");
  const [confirmReq, setConfirmReq] = (0, import_react7.useState)(null);
  const [confirmOpen, setConfirmOpen] = (0, import_react7.useState)(false);
  const [initBusy, setInitBusy] = (0, import_react7.useState)(false);
  const [branchMenuOpen, setBranchMenuOpen] = (0, import_react7.useState)(false);
  const [historyResetKey, setHistoryResetKey] = (0, import_react7.useState)("init");
  const [resolvingPath, setResolvingPath] = (0, import_react7.useState)(null);
  const inflightRef = (0, import_react7.useRef)(/* @__PURE__ */ new Map());
  const aliveRef = (0, import_react7.useRef)(true);
  const lastRefreshRef = (0, import_react7.useRef)(0);
  const msgRef = (0, import_react7.useRef)(null);
  const searchRef = (0, import_react7.useRef)(null);
  const tabsRef = (0, import_react7.useRef)(null);
  const noticeTimerRef = (0, import_react7.useRef)(null);
  const historyBackRef = (0, import_react7.useRef)(null);
  const syncBackRef = (0, import_react7.useRef)(null);
  function begin(kind) {
    inflightRef.current.get(kind)?.abort();
    const ac = new AbortController();
    inflightRef.current.set(kind, ac);
    return ac;
  }
  function setBusyKind(kind, on) {
    setBusy((prev) => {
      const next = new Set(prev);
      if (on) next.add(kind);
      else next.delete(kind);
      return next;
    });
  }
  const isBusy = (0, import_react7.useCallback)((kind) => busy.has(kind), [busy]);
  const announce = (0, import_react7.useCallback)((text) => {
    setNotice(text);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    if (text !== "") {
      noticeTimerRef.current = setTimeout(() => setNotice(""), 2600);
    }
  }, []);
  const showError = (0, import_react7.useCallback)((e) => {
    const code = isApiError(e) ? e.code : null;
    setFatalCode(code);
    setFatal(describeApiError(e));
  }, []);
  (0, import_react7.useEffect)(() => {
    aliveRef.current = true;
    const inflight = inflightRef.current;
    return () => {
      aliveRef.current = false;
      for (const ac of inflight.values()) ac.abort();
      inflight.clear();
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, [sessionId]);
  const resetSelections = (0, import_react7.useCallback)(() => {
    setSel(null);
    setPatch(null);
    setPatchErr(null);
    setHistoryResetKey("w" + Date.now());
  }, []);
  const refresh = (0, import_react7.useCallback)(
    (opts) => {
      const now = Date.now();
      if (!opts?.force && now - lastRefreshRef.current < REFRESH_MIN_INTERVAL_MS) return;
      lastRefreshRef.current = now;
      const ac = begin("status");
      setBusyKind("status", true);
      apiCall("git.status", { sessionId }, { signal: ac.signal }).then((s) => {
        if (!aliveRef.current) return;
        setStatus(s);
        setFatal(null);
        setFatalCode(null);
      }).catch((e) => {
        if (!aliveRef.current) return;
        if (isApiError(e, "client-abort")) return;
        showError(e);
      }).finally(() => {
        if (aliveRef.current) setBusyKind("status", false);
      });
    },
    [sessionId, showError]
  );
  (0, import_react7.useEffect)(() => {
    setStatus(null);
    setFatal(null);
    setFatalCode(null);
    setSel(null);
    setPatch(null);
    setPatchErr(null);
    setMsg("");
    setCommitErr(null);
    setQuery("");
    setOpError(null);
    setResolvingPath(null);
    setBusy(/* @__PURE__ */ new Set());
    setBranchMenuOpen(false);
    lastRefreshRef.current = 0;
    if (sessionId) refresh({ force: true });
  }, [sessionId, refresh]);
  (0, import_react7.useEffect)(() => {
    if (!sessionId) return;
    function onVisible() {
      if (document.visibilityState === "visible") refresh();
    }
    function onFocus() {
      refresh();
    }
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onFocus);
    };
  }, [sessionId, refresh]);
  const rows = (0, import_react7.useMemo)(() => groupStatusEntries(status?.entries), [status]);
  const filtered = (0, import_react7.useMemo)(
    () => ({
      conflicts: filterRows(rows.conflicts, query),
      staged: filterRows(rows.staged, query),
      unstaged: filterRows(rows.unstaged, query),
      untracked: filterRows(rows.untracked, query)
    }),
    [rows, query]
  );
  const totalFiltered = filtered.conflicts.length + filtered.staged.length + filtered.unstaged.length + filtered.untracked.length;
  const [branchRemotes, setBranchRemotes] = (0, import_react7.useState)([]);
  const needRemotes = status !== null && status.isRepo === true && status.upstream === null;
  (0, import_react7.useEffect)(() => {
    if (!needRemotes || !sessionId) {
      setBranchRemotes([]);
      return;
    }
    const ac = new AbortController();
    apiCall("git.branch", { sessionId }, { signal: ac.signal }).then((d) => {
      if (!aliveRef.current) return;
      setBranchRemotes(Array.isArray(d?.remotes) ? d.remotes : []);
    }).catch(() => {
    });
    return () => ac.abort();
  }, [needRemotes, sessionId]);
  const refreshAndAnnounce = (0, import_react7.useCallback)(
    (text) => {
      announce(text);
      setOpError(null);
      refresh({ force: true });
    },
    [announce, refresh]
  );
  const mutate = (0, import_react7.useCallback)(
    (method, payload, okText, opts) => {
      const ac = begin("mutate");
      setBusyKind("mutate", true);
      setCommitErr(null);
      apiCall(method, { sessionId, ...payload }, { signal: ac.signal, timeoutMs: opts?.timeoutMs }).then(() => {
        if (!aliveRef.current) return;
        resetSelections();
        opts?.after?.();
        refreshAndAnnounce(okText);
      }).catch((e) => {
        if (!aliveRef.current) return;
        if (isApiError(e, "client-abort")) return;
        const text = describeApiError(e);
        const code = isApiError(e) ? e.code : null;
        if (code === "git-conflict" || code === "git-diverged" || code === "git-non-fast-forward" || code === "git-no-upstream" || code === "git-auth" || code === "git-locked") {
          setOpError({ text, code });
        } else {
          setCommitErr(text);
        }
        announce(text);
        refresh({ force: true });
      }).finally(() => {
        if (aliveRef.current) setBusyKind("mutate", false);
      });
    },
    [sessionId, resetSelections, refreshAndAnnounce, refresh, announce]
  );
  const askConfirm = (0, import_react7.useCallback)((req) => {
    setConfirmReq(req);
    setConfirmOpen(true);
  }, []);
  function closeConfirm() {
    setConfirmOpen(false);
    setConfirmReq(null);
  }
  function runConfirmed() {
    const req = confirmReq;
    closeConfirm();
    if (!req) return;
    try {
      const r = req.run();
      if (r && typeof r.catch === "function") {
        r.catch(() => {
        });
      }
    } catch {
    }
  }
  function discard(row) {
    askConfirm({
      title: row.untracked ? "\u5220\u9664\u672A\u8DDF\u8E2A\u6587\u4EF6\uFF1F" : "\u4E22\u5F03\u672A\u6682\u5B58\u7684\u4FEE\u6539\uFF1F",
      body: row.untracked ? row.path + "\n\n\u8BE5\u6587\u4EF6\u672A\u7EB3\u5165\u7248\u672C\u63A7\u5236\uFF0C\u5220\u9664\u540E\u65E0\u6CD5\u901A\u8FC7 git \u6062\u590D\u3002" : row.path + "\n\n\u5C06\u4E22\u5F03\u6B64\u6587\u4EF6\u5728\u5DE5\u4F5C\u533A\u7684\u5168\u90E8\u672A\u6682\u5B58\u4FEE\u6539\uFF0C\u5DF2\u6682\u5B58\u7684\u5185\u5BB9\u4FDD\u7559\u3002",
      confirmLabel: row.untracked ? "\u5220\u9664\u6587\u4EF6" : "\u4E22\u5F03\u4FEE\u6539",
      danger: true,
      run: () => mutate(
        "git.discard",
        { paths: [row.path], untracked: row.untracked },
        row.untracked ? "\u5DF2\u5220\u9664 " + baseName(row.path) : "\u5DF2\u4E22\u5F03 " + baseName(row.path) + " \u7684\u4FEE\u6539"
      )
    });
  }
  function stageRow(row) {
    if (row.conflict) return;
    mutate("git.stage", { paths: [row.path] }, "\u5DF2\u6682\u5B58 " + baseName(row.path));
  }
  function unstageRow(row) {
    mutate("git.unstage", { paths: [row.path] }, "\u5DF2\u53D6\u6D88\u6682\u5B58 " + baseName(row.path));
  }
  function resolveConflict(row) {
    const ac = begin("mutate");
    setResolvingPath(row.path);
    setBusyKind("mutate", true);
    const payload = { paths: [row.path], allowConflict: true };
    apiCall("git.stage", { sessionId, ...payload }, { signal: ac.signal }).then(() => {
      if (!aliveRef.current) return;
      resetSelections();
      refreshAndAnnounce("\u5DF2\u6807\u8BB0 " + baseName(row.path) + " \u4E3A\u5DF2\u89E3\u51B3");
    }).catch((e) => {
      if (!aliveRef.current) return;
      if (isApiError(e, "client-abort")) return;
      announce(describeApiError(e));
    }).finally(() => {
      if (aliveRef.current) {
        setResolvingPath(null);
        setBusyKind("mutate", false);
      }
    });
  }
  function stageAll() {
    const paths = stageAllTargets(rows);
    if (paths.length === 0) return;
    mutate("git.stage", { paths }, "\u5DF2\u6682\u5B58 " + paths.length + " \u4E2A\u6587\u4EF6");
  }
  function unstageAll() {
    const paths = unstageAllTargets(rows);
    if (paths.length === 0) return;
    mutate("git.unstage", { paths }, "\u5DF2\u53D6\u6D88\u6682\u5B58 " + paths.length + " \u4E2A\u6587\u4EF6");
  }
  function openDiff(row) {
    const next = {
      path: row.path,
      staged: row.staged,
      untracked: row.untracked,
      badge: row.badge,
      conflict: row.conflict,
      origPath: row.origPath
    };
    setSel(next);
    setPatch(null);
    setPatchErr(null);
    setBusyKind("diff", true);
    const ac = begin("diff");
    apiCall(
      "git.diff",
      { sessionId, path: row.path, staged: row.staged, untracked: row.untracked },
      { signal: ac.signal }
    ).then((d) => {
      if (!aliveRef.current) return;
      setPatch(d.patch ?? "");
    }).catch((e) => {
      if (!aliveRef.current) return;
      if (isApiError(e, "client-abort")) return;
      setPatchErr(describeApiError(e));
    }).finally(() => {
      if (aliveRef.current) setBusyKind("diff", false);
    });
  }
  function commit() {
    if (msg.trim() === "" || rows.staged.length === 0) return;
    const count = rows.staged.length;
    const ac = begin("commit");
    setBusyKind("mutate", true);
    setCommitErr(null);
    apiCall("git.commit", { sessionId, message: msg }, { signal: ac.signal }).then(() => {
      if (!aliveRef.current) return;
      setMsg("");
      resetSelections();
      if (view === "history") setHistoryResetKey("c" + Date.now());
      refreshAndAnnounce("\u5DF2\u63D0\u4EA4 " + count + " \u4E2A\u6587\u4EF6");
      msgRef.current?.blur();
    }).catch((e) => {
      if (!aliveRef.current) return;
      if (isApiError(e, "client-abort")) return;
      const text = describeApiError(e);
      setCommitErr(text);
      announce(text);
    }).finally(() => {
      if (aliveRef.current) setBusyKind("mutate", false);
    });
  }
  function initRepo() {
    setInitBusy(true);
    const ac = begin("init");
    apiCall("git.init", { sessionId }, { signal: ac.signal }).then((d) => {
      if (!aliveRef.current) return;
      announce("\u5DF2\u521D\u59CB\u5316\u4ED3\u5E93" + (d?.branch ? "\uFF08\u5206\u652F " + d.branch + "\uFF09" : ""));
      refresh({ force: true });
    }).catch((e) => {
      if (!aliveRef.current) return;
      if (isApiError(e, "client-abort")) return;
      showError(e);
    }).finally(() => {
      if (aliveRef.current) setInitBusy(false);
    });
  }
  function onSwitched(branch) {
    resetSelections();
    announce("\u5DF2\u5207\u6362\u5230\u5206\u652F " + branch);
    refresh({ force: true });
  }
  const VIEWS = [
    { id: "changes", label: "\u53D8\u66F4" },
    { id: "history", label: "\u5386\u53F2" }
  ];
  function onTabsKeyDown(e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const idx = VIEWS.findIndex((v) => v.id === view);
    let next = idx;
    if (e.key === "ArrowRight") next = (idx + 1) % VIEWS.length;
    else if (e.key === "ArrowLeft") next = (idx - 1 + VIEWS.length) % VIEWS.length;
    else if (e.key === "Home") next = 0;
    else next = VIEWS.length - 1;
    const target = VIEWS[next];
    setView(target.id);
    tabsRef.current?.querySelector('[data-view="' + target.id + '"]')?.focus();
  }
  const escBack = (0, import_react7.useCallback)(() => {
    if (syncBackRef.current !== null && syncBackRef.current()) return true;
    if (branchMenuOpen) return true;
    if (historyBackRef.current !== null && historyBackRef.current()) return true;
    if (sel !== null) {
      setSel(null);
      setPatch(null);
      setPatchErr(null);
      return true;
    }
    if (query !== "") {
      setQuery("");
      return true;
    }
    return false;
  }, [branchMenuOpen, sel, query]);
  (0, import_react7.useEffect)(() => {
    if (escRef) escRef.current = escBack;
    return () => {
      if (escRef) escRef.current = null;
    };
  }, [escRef, escBack]);
  if (!sessionId || sessionId === "__git-studio-hero__") {
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git-empty", children: "\u8BF7\u5148\u6253\u5F00\u4E00\u4E2A\u5BF9\u8BDD" }) });
  }
  if (fatal !== null && status === null) {
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "zenwb-git-fatal", role: "alert", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-git-fatal-ico", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(GitWarnIco, {}) }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git-fatal-title", children: fatalCode === "client-timeout" ? "\u54CD\u5E94\u8D85\u65F6" : "Git \u9762\u677F\u51FA\u9519" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git-fatal-body", children: fatal }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "zenwb-btn", onClick: () => refresh({ force: true }), children: "\u91CD\u8BD5" })
    ] }) });
  }
  if (status === null) {
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(GitSkeleton, {}) });
  }
  if (!status.isRepo) {
    return /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "zenwb-git-empty-state", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git-empty-title", children: "\u6B64\u5DE5\u4F5C\u533A\u4E0D\u662F Git \u4ED3\u5E93" }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "zenwb-git-empty-sub", children: [
        "\u521D\u59CB\u5316\u540E\u4F1A\u521B\u5EFA ",
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("code", { children: ".git" }),
        " \u76EE\u5F55\uFF0C\u4E0D\u4F1A\u6539\u52A8\u73B0\u6709\u6587\u4EF6\u3002\u5206\u652F\u540D\u7531\u4F60\u7684 git \u914D\u7F6E\u51B3\u5B9A\u3002"
      ] }),
      fatal ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git-fatal-body", role: "alert", children: fatal }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        "button",
        {
          type: "button",
          className: "zenwb-btn zenwb-git-init-btn",
          disabled: initBusy,
          onClick: initRepo,
          children: initBusy ? "\u6B63\u5728\u521D\u59CB\u5316\u2026" : "\u521D\u59CB\u5316\u4ED3\u5E93"
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "zenwb-git-sec-act", onClick: () => refresh({ force: true }), children: "\u91CD\u65B0\u68C0\u6D4B" })
    ] }) });
  }
  const stagedCount = rows.staged.length;
  const unstagedTotal = rows.unstaged.length + rows.untracked.length;
  const conflictCount = rows.conflicts.length;
  const isClean = stagedCount === 0 && unstagedTotal === 0 && conflictCount === 0;
  const hasStaged = stagedCount > 0;
  const mutating = isBusy("mutate");
  const refreshing = isBusy("status");
  const detached = status.detached === true || status.branch === "HEAD";
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "zenwb-git", children: [
    /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "zenwb-git-head", children: [
      detached ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-git-branch zenwb-git-branch-detached", title: "\u5F53\u524D\u5904\u4E8E\u5206\u79BB\u5934\u72B6\u6001", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-git-branch-name", children: "HEAD\uFF08\u5206\u79BB\uFF09" }) }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        BranchMenu,
        {
          sessionId,
          current: status.branch ?? "HEAD",
          disabled: mutating,
          onSwitched,
          onError: (m) => announce(m),
          onOpenChange: setBranchMenuOpen
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
        SyncBar,
        {
          sessionId,
          upstream: status.upstream ?? null,
          detached,
          unborn: status.unborn === true,
          disabled: mutating,
          remotes: branchRemotes,
          backRef: syncBackRef,
          onOpError: (text, code) => {
            setOpError(text === "" ? null : { text, code });
            if (text !== "") announce(text);
          },
          onSynced: (text) => {
            resetSelections();
            announce(text);
            refresh({ force: true });
          },
          onBusy: (on) => setBusyKind("sync", on)
        },
        sessionId
      ),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "zenwb-git-head-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "div",
          {
            ref: tabsRef,
            className: "zenwb-git-seg",
            role: "tablist",
            "aria-label": "Git \u89C6\u56FE",
            onKeyDown: onTabsKeyDown,
            children: VIEWS.map((v) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "button",
              {
                type: "button",
                role: "tab",
                "data-view": v.id,
                id: "zenwb-tab-" + v.id,
                "aria-selected": view === v.id,
                "aria-controls": "zenwb-panel-" + v.id,
                tabIndex: view === v.id ? 0 : -1,
                className: "zenwb-git-vw" + (view === v.id ? " zenwb-on" : ""),
                onClick: () => setView(v.id),
                children: v.label
              },
              v.id
            ))
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            className: "zenwb-iconbtn zenwb-git-refresh" + (refreshing ? " zenwb-busy" : ""),
            title: refreshing ? "\u5237\u65B0\u4E2D\u2026" : "\u5237\u65B0\u72B6\u6001",
            "aria-label": "\u5237\u65B0 Git \u72B6\u6001",
            disabled: refreshing,
            onClick: () => refresh({ force: true }),
            children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(GitRefreshIco, {})
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git-status", role: "status", "aria-live": "polite", "aria-atomic": "true", children: notice }),
    opError !== null ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "zenwb-git-opbar zenwb-git-opbar-error", role: "alert", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-git-opbar-text", children: opError.text }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "zenwb-git-opbar-actions", children: [
        opError.code === "git-non-fast-forward" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            className: "zenwb-git-sec-act",
            onClick: () => {
              setOpError(null);
              refresh({ force: true });
            },
            children: "\u77E5\u9053\u4E86"
          }
        ) : null,
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            className: "zenwb-git-sec-act",
            "aria-label": "\u5173\u95ED\u8FD9\u6761\u63D0\u793A",
            onClick: () => setOpError(null),
            children: "\u5173\u95ED"
          }
        )
      ] })
    ] }) : null,
    status.truncated ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git-note", role: "note", children: "\u53D8\u66F4\u8D85\u8FC7 2000 \u6761\uFF1A\u4EC5\u663E\u793A\u524D 2000 \u6761\uFF0C\u53EF\u5728\u7EC8\u7AEF\u67E5\u770B\u5B8C\u6574\u5217\u8868\u3002" }) : null,
    status.operation ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "zenwb-git-opbar", role: "note", children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
        opText(status.operation),
        "\u8FDB\u884C\u4E2D",
        conflictCount > 0 ? "\uFF0C\u6709 " + conflictCount + " \u4E2A\u51B2\u7A81\u6587\u4EF6" : ""
      ] }),
      conflictCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
        "button",
        {
          type: "button",
          className: "zenwb-git-sec-act",
          onClick: () => askConfirm({
            title: "\u4E2D\u6B62" + opText(status.operation) + "\uFF1F",
            body: "\u5C06\u6267\u884C git " + abortCmd(status.operation) + " --abort\uFF0C\u5DE5\u4F5C\u533A\u56DE\u5230\u64CD\u4F5C\u524D\u7684\u72B6\u6001\u3002\u672A\u63D0\u4EA4\u7684\u672C\u5730\u4FEE\u6539\u4F1A\u4FDD\u7559\u3002",
            confirmLabel: "\u4E2D\u6B62" + opText(status.operation),
            danger: true,
            run: () => mutate("git.opAbort", { op: status.operation }, "\u5DF2\u4E2D\u6B62" + opText(status.operation))
          }),
          children: [
            "\u4E2D\u6B62",
            opText(status.operation)
          ]
        }
      ) : null
    ] }) : null,
    view === "history" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { role: "tabpanel", id: "zenwb-panel-history", "aria-labelledby": "zenwb-tab-history", className: "zenwb-tabpanel", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      HistoryView,
      {
        sessionId,
        resetKey: historyResetKey,
        onBusy: (kind, on) => setBusyKind(kind, on),
        onNotice: announce,
        onFatal: () => {
        },
        backRef: historyBackRef
      }
    ) }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { role: "tabpanel", id: "zenwb-panel-changes", "aria-labelledby": "zenwb-tab-changes", className: "zenwb-tabpanel", children: sel !== null ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      ChangeDiffView,
      {
        sel,
        patch,
        patchErr,
        onBack: () => {
          setSel(null);
          setPatch(null);
          setPatchErr(null);
        },
        onResolveConflict: sel.conflict ? () => resolveConflict({
          path: sel.path,
          badge: sel.badge,
          staged: sel.staged,
          untracked: sel.untracked,
          conflict: true,
          origPath: sel.origPath ?? null
        }) : void 0,
        resolving: resolvingPath === sel.path
      }
    ) : /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "zenwb-git-search", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-git-search-ico", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(GitSearchIco, {}) }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "input",
          {
            ref: searchRef,
            type: "search",
            className: "zenwb-git-search-input",
            placeholder: "\u641C\u7D22\u53D8\u66F4\u6587\u4EF6\u2026",
            "aria-label": "\u641C\u7D22\u53D8\u66F4\u6587\u4EF6",
            value: query,
            onChange: (e) => setQuery(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                setQuery("");
                searchRef.current?.blur();
              }
            }
          }
        ),
        query !== "" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            className: "zenwb-git-search-clear",
            "aria-label": "\u6E05\u9664\u641C\u7D22",
            onClick: () => {
              setQuery("");
              searchRef.current?.focus();
            },
            children: "\xD7"
          }
        ) : null
      ] }),
      isClean && query === "" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "zenwb-git-clean-hero", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-git-clean-hero-ico", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(GitCheckHeroIco, {}) }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git-clean-hero-title", children: "\u5DE5\u4F5C\u533A\u5E72\u51C0" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git-clean-hero-sub", children: status.unborn ? "\u4ED3\u5E93\u8FD8\u662F\u7A7A\u7684\u3002\u65B0\u5EFA\u6216\u4FEE\u6539\u6587\u4EF6\u540E\uFF0C\u53D8\u66F4\u4F1A\u663E\u793A\u5728\u8FD9\u91CC\u3002" : "\u6CA1\u6709\u53EF\u63D0\u4EA4\u7684\u66F4\u6539\u3002\u6682\u5B58\u65B0\u7684\u4FEE\u6539\u540E\uFF0C\u8FD9\u91CC\u4F1A\u51FA\u73B0\u63D0\u4EA4\u6846\u3002" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { type: "button", className: "zenwb-btn", onClick: () => setView("history"), children: "\u67E5\u770B\u63D0\u4EA4\u5386\u53F2" })
      ] }) : query !== "" && totalFiltered === 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "zenwb-git-search-empty", children: [
        "\u6CA1\u6709\u5339\u914D\u7684\u6587\u4EF6",
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          "button",
          {
            type: "button",
            className: "zenwb-git-sec-act",
            onClick: () => {
              setQuery("");
              searchRef.current?.focus();
            },
            children: "\u6E05\u9664\u641C\u7D22"
          }
        )
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "zenwb-git-changes", children: [
        filtered.conflicts.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "zenwb-git-sec zenwb-git-sec-conflict", "aria-labelledby": "zenwb-sec-conflict", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("h3", { className: "zenwb-git-sec-title", id: "zenwb-sec-conflict", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "zenwb-git-conflict-title", children: [
              /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-git-conflict-dot", "aria-hidden": "true" }),
              "\u51B2\u7A81 \xB7 ",
              filtered.conflicts.length
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-git-sec-hint", children: "\u89E3\u51B3\u51B2\u7A81\u540E\u70B9\u300C\u6807\u8BB0\u4E3A\u5DF2\u89E3\u51B3\u300D" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("ul", { className: "zenwb-git-list", role: "list", "aria-label": "\u51B2\u7A81\u6587\u4EF6", children: filtered.conflicts.map((r) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            FileRow,
            {
              row: r,
              conflictTag: true,
              active: sel?.path === r.path && !!sel.conflict,
              disabled: mutating,
              onOpen: () => openDiff(r),
              actions: [
                {
                  key: "view",
                  label: "\u67E5\u770B\u5DEE\u5F02",
                  aria: "\u67E5\u770B\u51B2\u7A81\u6587\u4EF6 " + r.path + " \u7684\u5DEE\u5F02",
                  icon: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(GitFiFile, {}),
                  run: () => openDiff(r)
                },
                {
                  key: "resolve",
                  label: "\u6807\u8BB0\u4E3A\u5DF2\u89E3\u51B3",
                  aria: "\u5C06 " + r.path + " \u6807\u8BB0\u4E3A\u5DF2\u89E3\u51B3",
                  icon: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(GitActCheck, {}),
                  run: () => resolveConflict(r)
                }
              ]
            },
            "c " + r.path
          )) })
        ] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "zenwb-git-sec", "aria-labelledby": "zenwb-sec-staged", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("h3", { className: "zenwb-git-sec-title", id: "zenwb-sec-staged", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
              "\u6682\u5B58\u7684\u66F4\u6539 \xB7 ",
              filtered.staged.length
            ] }),
            rows.staged.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
              "button",
              {
                type: "button",
                className: "zenwb-git-sec-act",
                disabled: mutating,
                onClick: unstageAll,
                children: "\u5168\u90E8\u53D6\u6D88\u6682\u5B58"
              }
            ) : null
          ] }),
          filtered.staged.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git-sec-empty", children: query !== "" ? "\u6CA1\u6709\u5339\u914D\u7684\u5DF2\u6682\u5B58\u6587\u4EF6" : "\u6682\u65E0\u6682\u5B58 \u2014 \u5728\u4E0B\u65B9\u6587\u4EF6\u884C\u70B9\u300C\uFF0B\u300D\u6216\u300C\u5168\u90E8\u6682\u5B58\u300D" }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("ul", { className: "zenwb-git-list", role: "list", "aria-label": "\u5DF2\u6682\u5B58\u7684\u6587\u4EF6", children: filtered.staged.map((r) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            FileRow,
            {
              row: r,
              active: sel?.path === r.path && !!sel.staged,
              disabled: mutating,
              onOpen: () => openDiff(r),
              actions: [
                {
                  key: "unstage",
                  label: "\u53D6\u6D88\u6682\u5B58",
                  aria: "\u53D6\u6D88\u6682\u5B58 " + r.path,
                  icon: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(GitActMinus, {}),
                  run: () => unstageRow(r)
                }
              ]
            },
            "s " + r.path
          )) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("section", { className: "zenwb-git-sec", "aria-labelledby": "zenwb-sec-unstaged", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("h3", { className: "zenwb-git-sec-title", id: "zenwb-sec-unstaged", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
              "\u66F4\u6539 \xB7 ",
              filtered.unstaged.length + filtered.untracked.length
            ] }),
            unstagedTotal > 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
              "button",
              {
                type: "button",
                className: "zenwb-git-sec-act",
                disabled: mutating,
                onClick: stageAll,
                title: conflictCount > 0 ? "\u51B2\u7A81\u6587\u4EF6\u4E0D\u4F1A\u88AB\u6682\u5B58" : void 0,
                children: [
                  "\u5168\u90E8\u6682\u5B58",
                  conflictCount > 0 ? "\uFF08\u4E0D\u542B\u51B2\u7A81\uFF09" : ""
                ]
              }
            ) : null
          ] }),
          filtered.unstaged.length === 0 && filtered.untracked.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git-sec-empty", children: query !== "" ? "\u6CA1\u6709\u5339\u914D\u7684\u6587\u4EF6" : "\u6CA1\u6709\u672A\u6682\u5B58\u7684\u4FEE\u6539" }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("ul", { className: "zenwb-git-list", role: "list", "aria-label": "\u672A\u6682\u5B58\u7684\u66F4\u6539", children: [
            ...filtered.unstaged.map((r) => ({ row: r, untracked: false })),
            ...filtered.untracked.map((r) => ({ row: r, untracked: true }))
          ].map(({ row: r, untracked }) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            FileRow,
            {
              row: r,
              active: sel?.path === r.path && !sel.staged,
              disabled: mutating,
              onOpen: () => openDiff(r),
              actions: [
                {
                  key: "stage",
                  label: "\u6682\u5B58",
                  aria: "\u6682\u5B58 " + r.path,
                  icon: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(GitActPlus, {}),
                  run: () => stageRow(r)
                },
                {
                  key: "discard",
                  label: untracked ? "\u5220\u9664\u672A\u8DDF\u8E2A\u6587\u4EF6" : "\u4E22\u5F03\u4FEE\u6539",
                  aria: (untracked ? "\u5220\u9664\u672A\u8DDF\u8E2A\u6587\u4EF6 " : "\u4E22\u5F03\u4FEE\u6539 ") + r.path,
                  danger: true,
                  icon: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(GitActUndo, {}),
                  run: () => discard(r)
                }
              ]
            },
            (untracked ? "u " : "w ") + r.path
          )) })
        ] }),
        !isClean ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "zenwb-git-commitbox", children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "zenwb-git-commitbox-head", children: [
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("label", { className: "zenwb-git-commitbox-label", htmlFor: "zenwb-commit-msg", children: "\u63D0\u4EA4\u4FE1\u606F" }),
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "zenwb-git-commitbox-count", children: hasStaged ? "\u5C06\u63D0\u4EA4 " + stagedCount + " \u4E2A\u6587\u4EF6" : "\u6682\u5B58\u540E\u53EF\u63D0\u4EA4" })
          ] }),
          !hasStaged ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git-stage-hint", children: "\u63D0\u4EA4\u524D\u9700\u5148\u6682\u5B58\u6587\u4EF6 \u2014 \u70B9\u6587\u4EF6\u884C\u300C\uFF0B\u300D\uFF0C\u6216\u300C\u5168\u90E8\u6682\u5B58\u300D\u3002" }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "textarea",
            {
              id: "zenwb-commit-msg",
              ref: msgRef,
              className: "zenwb-git-msg",
              placeholder: hasStaged ? "\u63CF\u8FF0\u8FD9\u6B21\u6539\u52A8\uFF08Ctrl+Enter \u63D0\u4EA4\uFF09" : "\u6682\u5B58\u6587\u4EF6\u540E\u5728\u6B64\u8F93\u5165\u63D0\u4EA4\u4FE1\u606F\u2026",
              "aria-describedby": "zenwb-commit-hint",
              value: msg,
              rows: 2,
              disabled: !hasStaged || mutating,
              onChange: (e) => setMsg(e.target.value),
              onKeyDown: (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                  e.preventDefault();
                  commit();
                }
              }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { id: "zenwb-commit-hint", className: "zenwb-visually-hidden", children: "\u63D0\u4EA4\u4FE1\u606F\u4E0D\u80FD\u4E3A\u7A7A\u3002\u6309 Ctrl \u52A0 Enter \u6216\u70B9\u51FB\u63D0\u4EA4\u6309\u94AE\u5B8C\u6210\u63D0\u4EA4\u3002" }),
          commitErr ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "zenwb-git-commit-err", role: "alert", children: commitErr }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
            "button",
            {
              type: "button",
              className: "zenwb-btn zenwb-git-commit-btn",
              disabled: mutating || msg.trim() === "" || !hasStaged,
              title: mutating ? "\u6267\u884C\u4E2D\u2026" : !hasStaged ? "\u9700\u5148\u6682\u5B58\u6587\u4EF6" : msg.trim() === "" ? "\u8BF7\u8F93\u5165\u63D0\u4EA4\u4FE1\u606F" : "\u63D0\u4EA4 " + stagedCount + " \u4E2A\u6587\u4EF6",
              onClick: commit,
              children: mutating ? "\u63D0\u4EA4\u4E2D\u2026" : hasStaged ? "\u63D0\u4EA4\uFF08" + stagedCount + "\uFF09" : "\u63D0\u4EA4"
            }
          )
        ] }) : null
      ] })
    ] }) }),
    /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      ConfirmDialog,
      {
        open: confirmOpen,
        title: confirmReq?.title ?? "",
        body: confirmReq?.body ?? null,
        confirmLabel: confirmReq?.confirmLabel ?? "\u786E\u8BA4",
        cancelLabel: confirmReq?.cancelLabel,
        danger: confirmReq?.danger ?? true,
        onCancel: closeConfirm,
        onConfirm: runConfirmed
      }
    )
  ] });
}
function opText(op) {
  switch (op) {
    case "merge":
      return "\u5408\u5E76";
    case "rebase":
      return "\u53D8\u57FA";
    case "cherry-pick":
      return "\u62E3\u9009";
    case "revert":
      return "\u56DE\u9000";
    default:
      return op;
  }
}
function abortCmd(op) {
  if (op === "cherry-pick") return "cherry-pick";
  if (op === "revert") return "revert";
  if (op === "rebase") return "rebase";
  return "merge";
}

// src/client/index.tsx
var import_jsx_runtime7 = require("react/jsx-runtime");
var FLOAT_W = 440;
var FLOAT_H = 620;
var FLOAT_TOP = 72;
var FLOAT_RIGHT = 24;
var MIN_W = 280;
var MIN_H = 320;
var inject = ["slots"];
var openSessions = /* @__PURE__ */ new Set();
var openListeners = /* @__PURE__ */ new Set();
function notifyOpen() {
  for (const fn of openListeners) fn();
}
function subscribeOpen(fn) {
  openListeners.add(fn);
  return () => openListeners.delete(fn);
}
function openPanel(sessionId) {
  if (openSessions.has(sessionId)) return;
  openSessions.add(sessionId);
  notifyOpen();
}
function closePanel(sessionId) {
  if (!openSessions.delete(sessionId)) return;
  notifyOpen();
}
function defaultRect() {
  const vw = typeof window === "undefined" ? 1280 : window.innerWidth;
  const vh = typeof window === "undefined" ? 800 : window.innerHeight;
  const width = Math.min(FLOAT_W, Math.max(MIN_W, vw - FLOAT_RIGHT * 2));
  const height = Math.min(FLOAT_H, Math.max(MIN_H, vh - FLOAT_TOP - 16));
  return {
    x: Math.max(8, vw - width - FLOAT_RIGHT),
    y: FLOAT_TOP,
    width,
    height
  };
}
function sessionOf(props) {
  return typeof props?.sessionId === "string" && props.sessionId ? props.sessionId : void 0;
}
function apply(ctx) {
  ensureWorkbenchStyles();
  ctx.effect(
    () => ctx.slots.inject(
      "conversation.session.header.utilities",
      () => ctx.slots.register(
        { name: "conversation.session.header.utilities", id: "git-studio-toggle", order: 40 },
        (props) => HeaderButton(props)
      )
    ),
    "git-studio: header git toggle"
  );
  ctx.effect(
    () => ctx.slots.inject(
      "shell.overlay",
      () => ctx.slots.register(
        { name: "shell.overlay", id: "git-studio-fallback-toggle", order: 1, label: "Git \u5165\u53E3\uFF08\u7A7A\u6001\uFF09" },
        () => {
          let sessions = void 0;
          try {
            sessions = ctx.get("sessions");
          } catch {
          }
          return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(RootGitToggle, { sessions });
        }
      )
    ),
    "git-studio: fallback git toggle"
  );
}
function RootGitToggle({ sessions }) {
  const mount = useShellMount();
  const currentId = (snapshot) => {
    const byId = snapshot?.byId;
    if (!byId) return void 0;
    for (const id of Object.keys(byId)) {
      const row = byId[id];
      if (row && (row.retainedBy?.mainView ?? 0) > 0) return row.id;
    }
    return void 0;
  };
  const [current, setCurrent] = (0, import_react8.useState)(
    () => sessions?.list ? currentId(sessions.list.getSnapshot()) : void 0
  );
  (0, import_react8.useEffect)(() => {
    if (!sessions?.list?.subscribe) return;
    return sessions.list.subscribe(() => {
      setCurrent(currentId(sessions.list.getSnapshot()));
    });
  }, [sessions]);
  if (!mount || mount.id !== "zenith-header-extra-fallback") return null;
  if (!current) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(HeaderButton, { sessionId: current });
}
function guardShellDoubleClick(e) {
  if (e?.detail === 2) e?.stopPropagation?.();
}
function HeaderButton(props) {
  const sessionId = sessionOf(props);
  const [open, setOpen] = (0, import_react8.useState)(() => !!sessionId && openSessions.has(sessionId));
  const mount = useShellMount();
  const [showPanel, setShowPanel] = (0, import_react8.useState)(() => !!sessionId && openSessions.has(sessionId));
  (0, import_react8.useEffect)(
    () => subscribeOpen(() => {
      setOpen(!!sessionId && openSessions.has(sessionId));
      setShowPanel(!!sessionId && openSessions.has(sessionId));
    }),
    [sessionId]
  );
  function toggle(e) {
    e?.stopPropagation?.();
    if (!sessionId) return;
    if (openSessions.has(sessionId)) closePanel(sessionId);
    else openPanel(sessionId);
  }
  const button = /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_dsh_client_ui_primitives.Tooltip, { label: open ? "\u5173\u95ED Git \u9762\u677F" : "\u6253\u5F00 Git \u9762\u677F", side: "bottom", delayMs: 500, children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
    "button",
    {
      type: "button",
      className: "zenwb-githead" + (open ? " zenwb-on" : ""),
      "aria-label": open ? "\u5173\u95ED Git \u9762\u677F" : "\u6253\u5F00 Git \u9762\u677F",
      "aria-pressed": open,
      "data-git-studio-panel": "",
      onMouseDown: guardShellDoubleClick,
      onDoubleClick: (e) => e.stopPropagation(),
      onClick: toggle,
      children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(import_dsh_client_ui_primitives.IconBranchOutlineRegular, {})
    }
  ) });
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(import_jsx_runtime7.Fragment, { children: [
    mount ? (0, import_react_dom.createPortal)(button, mount) : /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("span", { className: "zenwb-githead-host", children: button }),
    showPanel && sessionId ? /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
      GitFloatPanel,
      {
        sessionId,
        onClose: () => {
          closePanel(sessionId);
        }
      }
    ) : null
  ] });
}
function GitFloatPanel({ sessionId, onClose }) {
  const [rect, setRect] = (0, import_react8.useState)(defaultRect);
  const drag = (0, import_react8.useRef)(
    null
  );
  const panelRef = (0, import_react8.useRef)(null);
  const titleRef = (0, import_react8.useRef)(null);
  const escRef = (0, import_react8.useRef)(null);
  const returnFocusRef = (0, import_react8.useRef)(null);
  (0, import_react8.useEffect)(() => {
    returnFocusRef.current = document.activeElement ?? null;
    titleRef.current?.focus();
    return () => {
      const target = returnFocusRef.current;
      returnFocusRef.current = null;
      if (target && document.contains(target)) target.focus();
      else document.querySelector("[data-git-studio-panel]")?.focus?.();
    };
  }, []);
  (0, import_react8.useEffect)(() => {
    function onKeyDown(ev) {
      if (ev.key !== "Escape" || ev.defaultPrevented) return;
      const root = panelRef.current;
      if (!root) return;
      const active = document.activeElement;
      const inside = !!active && root.contains(active);
      if (!inside) return;
      if (escRef.current && escRef.current()) {
        ev.preventDefault();
        return;
      }
      ev.preventDefault();
      onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);
  (0, import_react8.useEffect)(() => {
    function onResize() {
      setRect((r) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const width = Math.min(r.width, Math.max(MIN_W, vw - 8));
        const height = Math.min(r.height, Math.max(MIN_H, vh - 8));
        const x = Math.min(Math.max(0, r.x), Math.max(0, vw - Math.min(80, width)));
        const y = Math.min(Math.max(0, r.y), Math.max(0, vh - 40));
        return { x, y, width, height };
      });
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  (0, import_react8.useEffect)(() => {
    function onMove(ev) {
      const d = drag.current;
      if (!d) return;
      ev.preventDefault();
      const dx = ev.clientX - d.x;
      const dy = ev.clientY - d.y;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (d.mode === "move") {
        const x = Math.min(Math.max(0, d.r.x + dx), Math.max(0, vw - 80));
        const y = Math.min(Math.max(0, d.r.y + dy), Math.max(0, vh - 40));
        setRect({ ...d.r, x, y });
      } else {
        const width = Math.min(Math.max(MIN_W, d.r.width + dx), vw - 8);
        const height = Math.min(Math.max(MIN_H, d.r.height + dy), vh - 8);
        setRect({ ...d.r, width, height });
      }
    }
    function onUp() {
      if (drag.current) {
        drag.current = null;
        document.body.removeAttribute("data-zenwb-float-drag");
      }
    }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);
  function startDrag(e, mode) {
    if (e.button !== 0) return;
    const t = e.target;
    if (mode === "move" && t?.closest?.("button,a,input,textarea,select")) return;
    e.preventDefault();
    e.stopPropagation();
    drag.current = { mode, x: e.clientX, y: e.clientY, r: rect };
    document.body.setAttribute("data-zenwb-float-drag", mode);
  }
  const panel = /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
    "div",
    {
      ref: panelRef,
      className: "zenwb-float",
      "data-zenwb-float": "",
      style: {
        left: rect.x,
        top: rect.y,
        width: rect.width,
        height: rect.height
      },
      role: "dialog",
      "aria-modal": "false",
      "aria-labelledby": "zenwb-float-title",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime7.jsxs)(
          "div",
          {
            className: "zenwb-float-bar",
            onMouseDown: (e) => startDrag(e, "move"),
            onDoubleClick: (e) => e.stopPropagation(),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "div",
                {
                  id: "zenwb-float-title",
                  ref: titleRef,
                  className: "zenwb-float-title",
                  tabIndex: -1,
                  "aria-label": "Git \u9762\u677F",
                  children: "Git"
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
                "button",
                {
                  type: "button",
                  className: "zenwb-float-close",
                  "aria-label": "\u5173\u95ED Git \u9762\u677F",
                  title: "\u5173\u95ED\uFF08Esc\uFF09",
                  onMouseDown: (e) => e.stopPropagation(),
                  onClick: (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onClose();
                  },
                  children: "\xD7"
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)("div", { className: "zenwb-float-body", children: /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(GitBody, { sessionId, escRef }) }),
        /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(
          "div",
          {
            className: "zenwb-float-resize",
            "aria-hidden": "true",
            onMouseDown: (e) => startDrag(e, "resize")
          }
        )
      ]
    }
  );
  return (0, import_react_dom.createPortal)(panel, document.body);
}

return module.exports;
} });
