/**
 * 工作台样式（自旧 client/index.tsx 的样式数组抽取，经括号配平与孤立行自检）。
 *
 * 迁移背景：Git 面板改为原生右侧栏标签类型后入口重写，样式需保留 ——
 * 其中 `.zenwb-btn` / `.zenwb-fi*` / `.zenwb-iconbtn` / `.zenwb-sk*` /
 * `.zenwb-on` / `.zenwb-busy` / `.zenwb-menu-item` 等共享小类仍被 Git 视图与
 * 标签菜单使用。全部颜色取自 DSW 别名变量（--dsw-alias-*），随壳层主题切换。
 *
 * ⚠ 本文件由 extract-styles.mjs 生成；手改样式请改抽取源或直接改此处并保持自检通过。
 */

export const WORKBENCH_CSS = `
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

/**
 * 手改区（不被抽取器覆盖的部分）。
 *
 * 头部开关按钮：悬浮面板的主入口。落位优先 portal 进 `dsh-zenith-shell` 的
 * `#zenith-header-extra`（见 shell-mount.ts），因此几何/配色**照 shell 的窗口
 * 控件**（`.zenith-btn`：28px 圆钮、`--dsw-alias-label-secondary`、无色底），
 * 而不是照原生 utilities —— 它最终是排在那簇按钮中间的。图标本体来自官方
 * primitives 的 IconBranchOutline16，这里只兜尺寸与描边色。
 */
export const WORKBENCH_CSS_EXTRA = `
.zenwb-githead{width:28px;height:28px;box-sizing:border-box;padding:6px;flex:none;display:inline-flex;align-items:center;justify-content:center;
  border:none;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);
  cursor:pointer;font-family:inherit;line-height:1;transition:color .15s ease,background .15s ease}
.zenwb-githead svg{width:15px;height:15px;flex:none;display:block;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;fill:none}
.zenwb-githead:hover:not(:disabled){color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}
.zenwb-githead:disabled{opacity:.4;cursor:default}
.zenwb-githead.zenwb-on{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}
/* shell 不可用时的回退宿主：抵消 utilities 的 8px 间隙，使本按钮与原生的
   右栏收起开关间距自然（此时没有 shell 簇，只能留在原生工具区）。 */
.zenwb-githead-host{display:inline-flex;align-items:center;flex:none;margin-left:-8px}
/**
 * 独立 Git 浮窗（方案 A）：不经 sidebar-right / openTab。
 * fixed + 标题栏拖动 + 右下角缩放；颜色只用 DSW 别名。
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

/**
 * v0.2 新增：分支菜单、搜索、冲突区、两列行号、提交详情、模态确认框、
 * 窄屏 sheet。颜色一律走 `--dsw-alias-*`（方案 R10：禁止硬编码色值）。
 */
export const WORKBENCH_CSS_V02 = `
/* ── 焦点可见（全局硬要求，键盘用户必须看得见自己在哪） ── */
.zenwb-float button:focus-visible,.zenwb-float input:focus-visible,.zenwb-float textarea:focus-visible,
.zenwb-git button:focus-visible,.zenwb-git input:focus-visible,.zenwb-git textarea:focus-visible{
  outline:2px solid var(--dsw-alias-state-business-primary,#6b9e7a);outline-offset:1px}
.zenwb-float-title:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary,#6b9e7a);outline-offset:-2px}
.zenwb-visually-hidden{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;
  clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}

/* ── 头部：分支菜单 ── */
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

/* ── 上游同步计数（只读；P1 才加操作按钮） ── */
.zenwb-git-upstream{flex:none;display:inline-flex;align-items:center;gap:5px;height:26px;box-sizing:border-box;
  padding:0 8px;border-radius:999px;font-size:11px;line-height:1;white-space:nowrap;
  border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);
  color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.zenwb-git-upstream-none{border-style:dashed;color:var(--dsw-alias-label-tertiary,#8a8a99)}
.zenwb-git-upstream-even{color:var(--dsw-alias-label-secondary)}
.zenwb-git-ahead{color:var(--dsw-alias-state-business-primary,#6b9e7a);font-weight:600}
.zenwb-git-behind{color:var(--dsw-alias-state-warning-primary,#c7a04a);font-weight:600}

/* ── P1 同步区（计数胶囊 + 菜单 + 分叉/无上游选择） ── */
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

/* 操作错误横幅（状态型失败的常驻提示） */
.zenwb-git-opbar-error{background:color-mix(in srgb, var(--dsw-alias-state-error-primary,#c75f5f) 12%, transparent);
  align-items:flex-start;flex-wrap:wrap}
.zenwb-git-opbar-text{flex:1;min-width:0;white-space:pre-wrap;word-break:break-word}
.zenwb-git-opbar-actions{display:inline-flex;gap:4px;flex:none}

/* ── 面板级播报区（有内容才占位，避免空行） ── */
.zenwb-git-status{flex:none;font-size:11px;line-height:1.5;color:var(--dsw-alias-label-secondary);
  padding:0 10px;max-height:0;overflow:hidden;transition:max-height .15s ease,padding .15s ease}
.zenwb-git-status:not(:empty){max-height:60px;padding:5px 10px}
.zenwb-git-opbar{flex:none;display:flex;align-items:center;gap:8px;justify-content:space-between;
  margin:6px 10px 0;padding:6px 8px;border-radius:7px;font-size:11px;line-height:1.45;
  background:color-mix(in srgb, var(--dsw-alias-state-warning-primary,#c7a04a) 14%, transparent);
  color:var(--dsw-alias-label-primary)}

/* ── 搜索 ── */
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

/* ── 文件列表（ul/li，行内 name 是 button） ── */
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
/* 触屏/窄屏没有 hover：操作按钮常驻，否则点不到 */
@media (hover:none),(max-width:520px){
  .zenwb-git-row-actions{opacity:1}
}
.zenwb-git-resolve{flex:none;height:24px;padding:0 10px;font-size:11px}

/* ── 两列行号 ── */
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

/* ── 空态 / 错误态 ── */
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

/* ── 历史视图（两级钻取） ── */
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

/* ── 模态确认框（唯一做焦圈的组件） ── */
/* 遮罩：主题没有独立的 overlay token，用 label-primary 与透明混出中性压暗层，
   浅色主题下自动变深灰，深色主题下变浅灰，不依赖硬编码色值（§4.10 / R10） */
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

/* ── 窄屏（≤520px）：浮窗降级为全屏 sheet ── */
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
/* ── 平板（521–900px）：收紧侧距，避免横向溢出 ── */
@media (min-width:521px) and (max-width:900px){
  .zenwb-git-branch{max-width:44%}
}
/* ── 减少动效 ── */
@media (prefers-reduced-motion:reduce){
  .zenwb-sk::after{animation:none}
  .zenwb-spin,.zenwb-git-refresh.zenwb-busy svg{animation:none}
  .zenwb-git-status{transition:none}
  .zenwb-git-act:active{transform:none}
}
/* ── 高对比度偏好：行号与次要文字加深，保证 4.5:1 ── */
@media (prefers-contrast:more){
  .zenwb-git-lnum,.zenwb-git-sec-empty,.zenwb-git-commit-meta,.zenwb-hist-meta{
    color:var(--dsw-alias-label-secondary)}
}
`.trim();

/** 幂等注入样式表（重复调用不重复插入）。 */
export function ensureWorkbenchStyles(): void {
  if (typeof document === "undefined") return;
  if (document.getElementById("zenwb-style")) return;
  const style = document.createElement("style");
  style.id = "zenwb-style";
  style.textContent = WORKBENCH_CSS + "\n" + WORKBENCH_CSS_EXTRA + "\n" + WORKBENCH_CSS_V02;
  document.head.appendChild(style);
}
