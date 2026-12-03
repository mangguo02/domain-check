export const HTML_CSS = `
/* ===== 域名哨兵 · 方案 1 松石专业（默认主题） =====
   配色通过 CSS 变量切换：松石专业 / 雾蓝暗色 / 暖纸极简 / 深空暗色。
   主题由设置面板切换，存在 localStorage（dc-theme），刷新后保持。 */
*{box-sizing:border-box}
:root,[data-theme="teal"]{
  --page-bg:#F6F8F6; --side-bg:#0E3B34; --side-ink:#D9ECE6; --side-dim:#8FB8AE;
  --side-active-bg:rgba(255,255,255,.12); --side-hover-bg:rgba(255,255,255,.08);
  --side-cnt-bg:rgba(255,255,255,.16); --side-cnt-ink:#D9ECE6;
  --accent:#0F766E; --accent-hover:#0B5F58; --accent-soft:#E0F2EC; --accent-ink:#0B5F58;
  --accent-on:#fff;
  --ink:#1C2A24; --muted:#64746B; --line:#E1E8E1; --line-strong:#D3DAD3;
  --card:#fff; --input-bg:#fff; --input-border:#D3DAD3; --input-ink:#1C2A24;
  --chip-bg:#fff; --chip-ink:#44564E; --chip-border:#D3DAD3;
  --ghost-bg:#fff; --ghost-border:#D3DAD3; --ghost-ink:#33463D;
  --modal-bg:#fff; --overlay:rgba(18,32,25,.55);
  --shadow:0 24px 60px rgba(15,40,30,.28);
  --bar-track:#E4EBE4;
  --fill-ok:#0F766E; --fill-warn:#F59E0B; --fill-bad:#DC2626;
  --stat-alert-bg:#FFFBEB; --stat-alert-border:#F5C97B;
  --stat-danger-bg:#FFF5F5; --stat-danger-border:#F3B4B4;
  --danger:#B91C1C; --danger-border:#F3B4B4; --danger-bg:#FFF5F5;
  --warn:#F59E0B;
  --font-head:inherit;
}
[data-theme="mist"]{
  --page-bg:#10151D; --side-bg:#0B0F16; --side-ink:#C3D2E2; --side-dim:#8FA1B5;
  --side-active-bg:#22314A; --side-hover-bg:#171E29;
  --side-cnt-bg:#22314A; --side-cnt-ink:#9CC3F5;
  --accent:#2E7CD6; --accent-hover:#2568B5; --accent-soft:#22314A; --accent-ink:#9CC3F5;
  --accent-on:#fff;
  --ink:#DCE5EE; --muted:#8FA1B5; --line:#26313F; --line-strong:#2C3A4C;
  --card:#171E29; --input-bg:#0B0F16; --input-border:#2C3A4C; --input-ink:#E6EEF6;
  --chip-bg:#171E29; --chip-ink:#A9BACB; --chip-border:#2C3A4C;
  --ghost-bg:#171E29; --ghost-border:#2C3A4C; --ghost-ink:#C3D2E2;
  --modal-bg:#171E29; --overlay:rgba(5,9,14,.72);
  --shadow:0 24px 60px rgba(0,0,0,.5);
  --bar-track:#26313F;
  --fill-ok:#2E7CD6; --fill-warn:#F5B544; --fill-bad:#F26D6D;
  --stat-alert-bg:rgba(245,181,68,.08); --stat-alert-border:#8a6d1f;
  --stat-danger-bg:rgba(242,109,109,.08); --stat-danger-border:#5A3038;
  --danger:#F26D6D; --danger-border:#5A3038; --danger-bg:#2A1A1E;
  --warn:#F5B544;
  --font-head:inherit;
}
[data-theme="paper"]{
  --page-bg:#FBF7EF; --side-bg:#2B2118; --side-ink:#F5EEDF; --side-dim:#B8A88F;
  --side-active-bg:rgba(255,255,255,.12); --side-hover-bg:rgba(255,255,255,.07);
  --side-cnt-bg:rgba(255,255,255,.16); --side-cnt-ink:#F5EEDF;
  --accent:#B4532A; --accent-hover:#8A3E1F; --accent-soft:#F1E6D2; --accent-ink:#8A3E1F;
  --accent-on:#FFF7ED;
  --ink:#2B2118; --muted:#7A6A58; --line:#E7DCC8; --line-strong:#D8CBB6;
  --card:#FFFDF8; --input-bg:#FFFDF8; --input-border:#D8CBB6; --input-ink:#2B2118;
  --chip-bg:transparent; --chip-ink:#5C4B38; --chip-border:#D8CBB6;
  --ghost-bg:transparent; --ghost-border:#D8CBB6; --ghost-ink:#5C4B38;
  --modal-bg:#FFFDF8; --overlay:rgba(43,33,24,.5);
  --shadow:0 24px 60px rgba(43,33,24,.28);
  --bar-track:#EDE4D2;
  --fill-ok:#B4532A; --fill-warn:#B45309; --fill-bad:#B91C1C;
  --stat-alert-bg:#FDF6E3; --stat-alert-border:#E3C98F;
  --stat-danger-bg:#FDF0EA; --stat-danger-border:#E5B7A6;
  --danger:#B91C1C; --danger-border:#E5B7A6; --danger-bg:#FDF0EA;
  --warn:#B45309;
  --font-head:Georgia,"Songti SC","STSong",serif;
}
[data-theme="deep"]{
  --page-bg:#0A0E14; --side-bg:#0D131C; --side-ink:#C9D6E8; --side-dim:#7C8AA0;
  --side-active-bg:#182234; --side-hover-bg:#111827;
  --side-cnt-bg:#182234; --side-cnt-ink:#7DD3FC;
  --accent:#38BDF8; --accent-hover:#0EA5E9; --accent-soft:#12283A; --accent-ink:#7DD3FC;
  --accent-on:#082F49;
  --ink:#E5EAF1; --muted:#8B98AB; --line:#1E293B; --line-strong:#2A3648;
  --card:#111827; --input-bg:#0A0E14; --input-border:#2A3648; --input-ink:#E5EAF1;
  --chip-bg:#111827; --chip-ink:#A9B8CC; --chip-border:#2A3648;
  --ghost-bg:#111827; --ghost-border:#2A3648; --ghost-ink:#C9D6E8;
  --modal-bg:#111827; --overlay:rgba(2,6,12,.7);
  --shadow:0 24px 60px rgba(0,0,0,.55);
  --bar-track:#1E293B;
  --fill-ok:#38BDF8; --fill-warn:#F59E0B; --fill-bad:#F87171;
  --stat-alert-bg:rgba(245,158,11,.08); --stat-alert-border:#7c5410;
  --stat-danger-bg:rgba(248,113,113,.08); --stat-danger-border:#5A2323;
  --danger:#F87171; --danger-border:#5A2323; --danger-bg:#2A1414;
  --warn:#F59E0B;
  --font-head:inherit;
}

html,body{height:100%}
body{margin:0;font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;background:var(--page-bg);color:var(--ink);line-height:1.6;font-size:14px}
button{font:inherit;cursor:pointer;min-height:40px}
input,select,textarea{font:inherit}
a{color:var(--accent)}

/* ===== 整体布局：左栏锁死，右栏只有卡片列表滚动 ===== */
.app{display:flex;height:100vh;height:100dvh;background:var(--page-bg);color:var(--ink)}
.side{width:228px;flex:none;background:var(--side-bg);color:var(--side-ink);display:flex;flex-direction:column;padding:20px 16px;gap:6px;overflow:hidden}
.brand{display:flex;gap:10px;align-items:center;padding:2px 4px 16px;border-bottom:1px solid rgba(255,255,255,.14);margin-bottom:12px}
.logo{width:38px;height:38px;border-radius:10px;background:#2DD4BF;color:#062E29;display:grid;place-items:center;font-weight:900;font-size:18px;flex:none}
[data-theme="mist"] .logo{background:#2E7CD6;color:#fff}
[data-theme="paper"] .logo{background:#B4532A;color:#FFF7ED}
[data-theme="deep"] .logo{background:#38BDF8;color:#082F49}
.brand b{color:#fff;font-size:16px;display:block;line-height:1.2;font-family:var(--font-head)}
.brand span{font-size:11.5px;color:var(--side-dim)}
.nav a{display:flex;justify-content:space-between;align-items:center;color:var(--side-ink);text-decoration:none;padding:10px 11px;border-radius:9px;font-weight:600;cursor:pointer}
.nav a.on{background:var(--side-active-bg);color:#fff}
.nav a:hover{background:var(--side-hover-bg);color:#fff}
.nav .cnt{background:var(--side-cnt-bg);color:var(--side-cnt-ink);font-size:11px;padding:1px 7px;border-radius:999px}
.nav .cnt.warn{background:var(--warn);color:#231400}
.side-foot{margin-top:auto;border-top:1px solid rgba(255,255,255,.14);padding-top:14px;font-size:12.5px;color:var(--side-dim);line-height:1.6;display:flex;align-items:center;gap:10px}
.gh-label{font-size:13.5px;font-weight:600;color:var(--side-ink);white-space:nowrap}
.gh-link{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:10px;background:rgba(255,255,255,.10);color:#7DD3C8;text-decoration:none}
[data-theme="mist"] .gh-link{color:#7FB3F0}
[data-theme="paper"] .gh-link{color:#E8B48F}
[data-theme="deep"] .gh-link{color:#7DD3FC}
.gh-link:hover{background:rgba(255,255,255,.20);color:#fff}
.gh-link svg{width:22px;height:22px;fill:currentColor;display:block}

.main{flex:1;min-width:0;padding:22px 24px 26px;display:flex;flex-direction:column;overflow:hidden}
.head{display:flex;justify-content:space-between;gap:14px;align-items:flex-start;flex-wrap:wrap;flex:none}
.head h2{margin:0;font-size:22px;letter-spacing:-.01em;font-family:var(--font-head)}
.head p{margin:3px 0 0;color:var(--muted);font-size:13.5px}
.head-btns{display:flex;gap:8px;flex-wrap:wrap}
.btn{border:none;border-radius:9px;padding:9px 16px;font-weight:700;font-size:13.5px}
.btn-accent{background:var(--accent);color:var(--accent-on)}
.btn-accent:hover{background:var(--accent-hover)}
.btn-ghost{background:var(--ghost-bg);border:1px solid var(--ghost-border);color:var(--ghost-ink)}
.btn-ghost:hover{border-color:var(--accent);color:var(--accent)}

/* ===== 统计卡：名称 + 数字同一行，可点筛选 ===== */
.stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:18px 0 16px;flex:none}
.stat{background:var(--card);border:1px solid var(--line);border-radius:13px;padding:14px 15px;display:flex;align-items:baseline;gap:9px;cursor:pointer;min-width:0}
.stat span{font-size:12.5px;color:var(--muted);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stat strong{display:inline;margin-top:0;font-size:24px;line-height:1.15}
.stat:hover{border-color:var(--accent)}
.stat.on{border-color:var(--accent);box-shadow:inset 0 0 0 1.5px var(--accent)}
.stat:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.stat.alert{border-color:var(--stat-alert-border);background:var(--stat-alert-bg)}
.stat.danger{border-color:var(--stat-danger-border);background:var(--stat-danger-bg)}

/* ===== 分组栏：最左是「分组管理」 ===== */
.groups{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px;padding:11px 13px;background:var(--card);border:1px solid var(--line);border-radius:12px;flex:none}
.g-manage-left{margin-left:0;margin-right:2px;padding-left:0;background:none;border:none;color:var(--chip-ink);font-size:12.5px;font-weight:700;letter-spacing:.06em;white-space:nowrap;min-height:34px}
.g-manage-left:hover{color:var(--accent);text-decoration:underline;text-underline-offset:3px}
.gchip{border-radius:999px;padding:6px 12px;font-size:13px;font-weight:600;border:1px solid var(--chip-border);background:var(--chip-bg);color:var(--chip-ink);min-height:34px}
.gchip .gcnt{opacity:.75;font-size:11.5px;margin-left:3px}
.gchip:hover{border-color:var(--accent);color:var(--accent)}
.gchip.on{background:var(--accent);border-color:var(--accent);color:var(--accent-on)}
.gchip.add{border-style:dashed;color:var(--accent);background:transparent}
.gchip.add:hover{border-color:var(--accent)}

/* ===== 工具栏：搜索 + 九宫格/列表切换 ===== */
.toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;flex:none}
.search{flex:1;min-width:160px;padding:9px 12px;border-radius:9px;font-size:14px;border:1px solid var(--input-border);background:var(--input-bg);color:var(--input-ink)}
.search:focus{outline:2px solid var(--accent);border-color:var(--accent)}
.view-toggle{display:flex;background:var(--card);border:1px solid var(--line-strong);border-radius:999px;padding:3px;gap:2px;margin-left:auto}
.view-toggle button{border:none;background:transparent;border-radius:999px;padding:6px 14px;font-size:13px;font-weight:700;color:var(--muted);min-height:32px}
.view-toggle button.on{background:var(--accent);color:var(--accent-on)}

/* ===== 卡片：分组左上 · 编辑右上 · 域名后跟状态 · 注册/到期在下 · 进度条 · 通知行在最下 ===== */
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:14px;overflow-y:auto;flex:1 1 auto;min-height:0;align-content:start;padding-right:4px}
.grid.list{grid-template-columns:1fr;gap:10px}
.card{background:var(--card);border:1px solid var(--line);border-radius:13px;padding:16px;display:flex;flex-direction:column}
.card:hover{border-color:var(--accent);box-shadow:0 6px 18px rgba(15,118,110,.10)}
.card-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
.gtag{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:6px;background:var(--accent-soft);color:var(--accent-ink);font-size:12px;font-weight:600;width:fit-content}
.gtag::before{content:"";width:6px;height:6px;border-radius:2px;background:var(--accent)}
.btn-edit{flex:none;min-height:32px;padding:5px 13px;font-size:12.5px;background:var(--accent-soft);border:1px solid var(--line);color:var(--accent-ink);border-radius:9px;font-weight:700}
.btn-edit:hover{border-color:var(--accent)}
.domain-line{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin-top:12px}
.domain-line h3{margin:0;font-size:16.5px;word-break:break-all}
.badge{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap}
.badge::before{content:"";width:7px;height:7px;border-radius:50%;background:currentColor}
.b-ok{background:#DCFCE7;color:#166534}.b-warn{background:#FEF3C7;color:#92400E}.b-bad{background:#FEE2E2;color:#991B1B}
.site-line{margin-top:10px;font-size:12.5px;color:var(--muted)}
.site-line a{font-weight:700;text-decoration:none;word-break:break-all;color:var(--accent)}
.site-line a:hover{text-decoration:underline}
.note-line{margin:7px 0 0;font-size:12.5px;line-height:1.55;color:var(--chip-ink)}
.meta{display:flex;justify-content:space-between;gap:8px;margin-top:13px;padding-top:12px;border-top:1px dashed var(--line);font-size:12.5px;color:var(--muted)}
.meta b{color:var(--ink);display:block;font-size:13.5px;font-variant-numeric:tabular-nums}
.usage{margin-top:12px}
.u-top{display:flex;align-items:center;gap:9px}
.u-bar{flex:1;height:9px;border-radius:99px;overflow:hidden;background:var(--bar-track)}
.u-fill{display:block;height:100%;border-radius:99px}
.u-fill.f-ok{background:var(--fill-ok)}.u-fill.f-warn{background:var(--fill-warn)}.u-fill.f-bad{background:var(--fill-bad)}
.u-pct{font-size:12.5px;font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap}
.u-txt{margin-top:6px;font-size:12.5px;color:var(--muted)}
.renew-line{margin-top:10px;font-size:12.5px;line-height:1.65;color:var(--muted)}
.renew-line b{color:var(--accent)}
.empty-note{padding:22px;text-align:center;font-size:14px;color:var(--muted);grid-column:1/-1;background:var(--card);border:1px solid var(--line);border-radius:13px}
/* 列表视图：同一张卡横向排布 */
.grid.list .card{flex-direction:row;flex-wrap:wrap;align-items:center;column-gap:14px;row-gap:6px;padding:13px 16px}
.grid.list .card-top{flex:1 1 100%}
.grid.list .domain-line{margin-top:0}
.grid.list .meta{margin-top:0;padding-top:0;border-top:none;gap:22px}
.grid.list .meta b{display:inline;margin-left:6px}
.grid.list .usage{flex:1 1 100%;margin-top:2px}
.grid.list .renew-line{flex:1 1 100%;margin-top:2px}
.grid.list .site-line,.grid.list .note-line{margin-top:0}

/* ===== 编辑弹出层：点卡片右上角「编辑」，在其右下方弹出 ===== */
.edit-pop{display:none;position:fixed;z-index:200;width:min(368px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;border-radius:14px;padding:16px 17px;box-shadow:var(--shadow);background:var(--modal-bg);border:1px solid var(--line-strong);color:var(--ink)}
.edit-pop.open{display:block}
.pop-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.pop-head h3{margin:0;font-size:16.5px}
.pop-close{border:none;background:transparent;font-size:20px;line-height:1;min-height:32px;width:32px;border-radius:8px;color:inherit}
.pop-close:hover{background:rgba(127,127,127,.16)}
.edit-pop .m-sub{margin:5px 0 13px;font-size:12.5px;color:var(--muted)}
.f-row{margin-bottom:11px}
.f-row label{display:block;font-size:13px;font-weight:700;color:var(--chip-ink);margin-bottom:6px}
.f-row input,.f-row select,.f-row textarea{width:100%;padding:10px 12px;border-radius:9px;border:1px solid var(--input-border);background:var(--input-bg);color:var(--input-ink);font-size:14px}
.f-row input:focus,.f-row select:focus,.f-row textarea:focus{outline:2px solid var(--accent);border-color:var(--accent)}
.f-row textarea{resize:vertical;min-height:58px}
.f-2col{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.period-wrap{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.period-wrap input,.period-wrap select{min-width:0}
.f-hint{margin:6px 0 0;font-size:12px;line-height:1.5;color:var(--muted)}
.m-actions{display:flex;gap:8px;margin-top:14px}
.m-actions .btn{flex:1}
.m-err{display:none;font-size:13px;color:var(--danger);margin-top:10px}
.pop-del{width:100%;margin-top:10px;background:transparent;border:1px solid var(--danger-border);color:var(--danger);border-radius:9px;padding:9px 10px;font-weight:700;font-size:13px;min-height:38px}
.pop-del:hover{background:var(--danger-bg)}
.pop-del.armed{background:var(--danger);border-color:var(--danger);color:#fff}

/* ===== 居中弹窗：分组管理 / 通知设置 / 检测日志 / 设置 ===== */
.modal-wrap{display:none;position:fixed;inset:0;background:var(--overlay);z-index:300;padding:18px;overflow:auto}
.modal-wrap.open{display:flex;align-items:flex-start;justify-content:center}
.modal{background:var(--modal-bg);border:1px solid var(--line-strong);border-radius:16px;width:100%;max-width:520px;padding:22px;color:var(--ink);box-shadow:var(--shadow);margin:auto}
.modal h3{margin:0 0 4px;font-size:18px}
.modal .m-sub{margin:0 0 16px;font-size:13px;color:var(--muted)}
.modal .f-row{margin-bottom:13px}
.modal .f-row input,.modal .f-row select,.modal .f-row textarea{background:var(--input-bg);border-color:var(--input-border);color:var(--input-ink)}
.modal .f-row input:focus,.modal .f-row select:focus,.modal .f-row textarea:focus{outline:2px solid var(--accent);border-color:var(--accent)}
.modal .f-row label{color:var(--chip-ink)}
.gm-row{display:flex;gap:8px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}
.gm-row:first-of-type{border-top:none}
.gm-row input{flex:1;padding:8px 10px;border-radius:8px;border:1px solid var(--input-border);background:var(--input-bg);color:var(--input-ink);font-size:14px;min-width:0}
.gm-row .gm-cnt{font-size:12px;color:var(--muted);white-space:nowrap}
.gm-del{background:none;border:1px solid var(--danger-border);color:var(--danger);border-radius:8px;padding:7px 11px;font-size:12.5px;font-weight:700;min-height:36px}
.gm-del:hover{background:var(--danger-bg)}
.nt-row{display:flex;gap:8px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}
.nt-row:first-of-type{border-top:none}
.nt-row .nt-name{flex:1;font-weight:600;word-break:break-all;min-width:0}
.nt-row input{width:92px;padding:8px 10px;border-radius:8px;border:1px solid var(--input-border);background:var(--input-bg);color:var(--input-ink);font-size:14px}
.nt-row input:focus{outline:2px solid var(--accent);border-color:var(--accent)}
.nt-row .nt-unit{font-size:12.5px;color:var(--muted);white-space:nowrap}
.log-row{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--line);font-size:13.5px}
.log-row:first-of-type{border-top:none}
.log-row .lg-name{flex:1;font-weight:600;word-break:break-all;min-width:0}
.log-row .lg-days{color:var(--muted);white-space:nowrap;font-variant-numeric:tabular-nums}
.log-head{font-size:12.5px;color:var(--muted);padding-bottom:2px}

/* ===== 设置面板 ===== */
.set-sec{border-top:1px solid var(--line);padding:16px 0 4px;margin-top:4px}
.set-sec:first-of-type{border-top:none;padding-top:0;margin-top:0}
.set-sec h4{margin:0 0 4px;font-size:15px}
.set-sec .m-sub{margin:0 0 12px}
.theme-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.theme-opt{display:flex;gap:10px;align-items:center;text-align:left;background:var(--card);border:1.5px solid var(--line-strong);border-radius:12px;padding:11px 12px;color:var(--ink);min-height:56px}
.theme-opt:hover{border-color:var(--accent)}
.theme-opt.on{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
.theme-opt .sw{display:flex;gap:3px;flex:none}
.theme-opt .sw i{width:16px;height:16px;border-radius:5px;display:block;border:1px solid rgba(0,0,0,.12)}
.theme-opt b{display:block;font-size:13.5px;line-height:1.25}
.theme-opt span{display:block;font-size:11.5px;color:var(--muted);line-height:1.35}
.set-status{font-size:13px;color:var(--muted);background:var(--accent-soft);border-radius:9px;padding:9px 12px;margin:0 0 12px;line-height:1.6}
.set-status b{color:var(--ink)}
.set-ok{display:none;font-size:13px;color:var(--accent-ink);margin-top:10px}
.set-ok.show{display:block}
.set-actions{display:flex;gap:8px;flex-wrap:wrap}
.set-actions .btn{flex:1;min-width:140px}

/* ===== 轻提示 ===== */
.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--ink);color:var(--page-bg);padding:10px 18px;border-radius:999px;font-size:13.5px;font-weight:600;z-index:400;box-shadow:var(--shadow);display:none;max-width:calc(100vw - 32px);text-align:center}
.toast.show{display:block}

@media(max-width:860px){
  .app{flex-direction:column;height:auto;min-height:100vh;min-height:100dvh}
  .side{width:auto;padding:14px 16px}
  .nav{display:flex;flex-wrap:wrap}
  .nav a{padding:8px 10px}
  .side-foot{display:none}
  .main{overflow:visible;padding:18px 16px 22px}
  .grid{overflow:visible;flex:none;padding-right:0}
  .grid{grid-template-columns:1fr 1fr}
}
@media(max-width:640px){
  .grid{grid-template-columns:1fr}
  .stat-grid{gap:8px}
  .stat{padding:11px 10px;gap:6px;border-radius:11px}
  .stat span{font-size:11.5px}
  .stat strong{font-size:20px}
  .view-toggle{margin-left:0}
  .f-2col{grid-template-columns:1fr}
  .period-wrap{grid-template-columns:1fr}
  .theme-grid{grid-template-columns:1fr}
}
`;
