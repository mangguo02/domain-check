import { HTML_CSS } from './style';
import { HTML_JS } from './script';

// 方案 1 松石专业：左栏导航 + 九宫格 / 列表可切换。
// 左栏锁死，右栏只有域名卡片列表可滚动；统计卡、分组栏、工具栏固定。
// blogURL 为空时不渲染博客链接（没有用户博客）。
export function HTML_TEMPLATE (siteName, siteIcon, bgimgURL, githubURL, blogURL, blogName) {
    const ghIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 1.695.765 1.14 1.095 2.295 0 1.605-.015 1.155-.015 2.355 0 .315.21.69.825.57A12.02 12.02 0 0 0 24 12c0-6.627-5.373-12-12-12z"/></svg>`;

    return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${siteName}</title>
    <link id="faviconLink" rel="icon" href="${siteIcon}" type="image/png">
    <script>
    // 主题在 CSS 绘制前应用，避免闪烁；默认松石专业
    (function(){try{var t=localStorage.getItem('dc-theme');if(t){document.documentElement.setAttribute('data-theme',t);}}catch(e){}})();
    </script>
    <style>
        ${HTML_CSS}
    </style>
</head>
<body>
    <div class="app" id="app">
        <aside class="side">
            <div class="brand"><div class="logo">域</div><div><b>域名哨兵</b><span>DOMAIN WATCH</span></div></div>
            <nav class="nav">
                <a class="on" data-nav="all">监控总览 <span class="cnt" id="navTotal">0</span></a>
                <a data-nav="warn">即将到期 <span class="cnt warn" id="navWarn">0</span></a>
                <a data-nav="notify">通知设置</a>
                <a data-nav="log">检测日志</a>
                <a data-nav="settings">设置</a>
            </nav>
            <div class="side-foot"><span class="gh-label">项目地址</span><a class="gh-link" href="${githubURL}" target="_blank" rel="noopener" aria-label="项目地址（GitHub）" title="项目地址 · GitHub">${ghIcon}</a></div>
        </aside>
        <div class="main">
            <div class="head">
                <div><h2 id="pageTitle">监控总览</h2><p id="pageSub"></p></div>
                <div class="head-btns">
                    <button class="btn btn-ghost" id="checkNowBtn" type="button">立即检测</button>
                    <button class="btn btn-accent" id="addBtn" type="button">+ 添加域名</button>
                </div>
            </div>
            <div class="stat-grid">
                <div class="stat on" data-sfilter="all" role="button" tabindex="0" title="点击查看全部域名"><span>总览</span><strong id="statTotal">0</strong></div>
                <div class="stat" data-sfilter="ok" role="button" tabindex="0" title="点击只看状态正常的域名"><span>正常</span><strong id="statOk">0</strong></div>
                <div class="stat alert" data-sfilter="warn" role="button" tabindex="0" title="点击只看将到期的域名"><span>将到期</span><strong id="statWarn">0</strong></div>
                <div class="stat danger" data-sfilter="bad" role="button" tabindex="0" title="点击只看已到期的域名"><span>已到期</span><strong id="statBad">0</strong></div>
            </div>
            <div class="groups" id="groupsBar" aria-label="域名分组">
                <button class="g-manage-left" id="gmanageBtn" type="button" title="点击打开分组管理">分组管理</button>
            </div>
            <div class="toolbar">
                <input class="search" id="searchBox" type="search" placeholder="搜索域名…" aria-label="搜索域名">
                <div class="view-toggle" role="group" aria-label="展示方式">
                    <button type="button" id="viewGridBtn" class="on" aria-pressed="true">九宫格</button>
                    <button type="button" id="viewListBtn" aria-pressed="false">列表</button>
                </div>
            </div>
            <div class="grid" id="grid"></div>
            <div class="empty-note" id="emptyNote" style="display:none">没有符合条件的域名，换个分组、筛选或搜索词试试。</div>
        </div>

        <!-- 编辑弹出层：点卡片右上角「编辑」，在其右下方弹出 -->
        <div class="edit-pop" id="editPop" role="dialog" aria-labelledby="editTitle">
            <div class="pop-head"><h3 id="editTitle">编辑域名</h3><button type="button" class="pop-close" id="editClose" aria-label="关闭编辑">×</button></div>
            <div class="f-row"><label for="f-name">域名名称</label><input id="f-name" type="text" placeholder="例如 example.com" autocomplete="off"><p class="f-hint" id="f-name-hint" style="display:none">一级域名可不填日期，保存时自动用 WHOIS 查询注册和到期时间。</p></div>
            <div class="f-2col">
                <div class="f-row"><label for="f-regdate">注册时间</label><input id="f-regdate" type="date"></div>
                <div class="f-row"><label for="f-exp">到期时间</label><input id="f-exp" type="date"></div>
            </div>
            <div class="f-row"><label for="f-period">续期周期（填后自动计算到期时间）</label><div class="period-wrap"><input id="f-period" type="number" min="0" placeholder="例如：1，填后会自动计算到期时间"><select id="f-period-unit" aria-label="续期周期单位"><option value="year">年</option><option value="month">月</option></select></div><p class="f-hint" id="f-period-hint">改注册时间或续期周期，到期时间会自动跟着变；直接改到期时间，也会反算续期周期。</p></div>
            <div class="f-row"><label for="f-notify">到期前提前通知（天）</label><input id="f-notify" type="number" min="0" max="365" placeholder="例如 30"><p class="f-hint">设定提前天数后，进入这个天数内每天通知一次。留空则用全局默认天数。</p></div>
            <div class="f-row"><label for="f-site">注册官网地址</label><input id="f-site" type="url" placeholder="例如 https://www.cloudflare.com" autocomplete="off"></div>
            <div class="f-2col">
                <div class="f-row"><label for="f-group">分组选择</label><select id="f-group"></select></div>
                <div class="f-row"><label for="f-newgroup-edit">或新建分组</label><input id="f-newgroup-edit" type="text" placeholder="填了就用新分组" autocomplete="off"></div>
            </div>
            <div class="f-row"><label for="f-note">备注说明</label><textarea id="f-note" rows="2" placeholder="例如：主站域名，到期前一个月续费"></textarea></div>
            <div class="m-err" id="editErr"></div>
            <div class="m-actions"><button class="btn btn-ghost" type="button" id="editCancel">取消</button><button class="btn btn-accent" type="button" id="editSave">保存</button></div>
            <button class="pop-del" type="button" id="editDel" style="display:none">删除此域名</button>
        </div>

        <!-- 分组管理弹窗 -->
        <div class="modal-wrap" id="gmWrap" role="dialog" aria-modal="true" aria-labelledby="gmTitle">
            <div class="modal">
                <h3 id="gmTitle">分组管理</h3>
                <p class="m-sub">可以改名、删除分组；删掉的分组里的域名会自动回到「未分组」，不会被删掉。</p>
                <div id="gmList"></div>
                <div class="f-row" style="margin-top:16px"><label for="f-newgroup">新建分组</label><div style="display:flex;gap:8px"><input id="f-newgroup" type="text" placeholder="输入新分组名" autocomplete="off" style="flex:1"><button class="btn btn-accent" type="button" id="gmAdd" style="padding:10px 16px">新建</button></div></div>
                <div class="m-err" id="gmErr"></div>
                <div class="m-actions"><button class="btn btn-accent" type="button" id="gmClose">完成</button></div>
            </div>
        </div>

        <!-- 通知设置弹窗：逐个改每域名通知天数 -->
        <div class="modal-wrap" id="notifyWrap" role="dialog" aria-modal="true" aria-labelledby="notifyTitle">
            <div class="modal">
                <h3 id="notifyTitle">通知设置</h3>
                <p class="m-sub">每个域名进入自己的提前通知天数后，每天通知一次，直到续期完成。下面可以直接改每个域名的通知时间（天），保存后卡片上的「通知时间」会跟着变。</p>
                <div id="notifyList"></div>
                <div class="m-err" id="notifyErr"></div>
                <div class="m-actions"><button class="btn btn-ghost" type="button" id="notifyCancel">取消</button><button class="btn btn-accent" type="button" id="notifySave">保存</button></div>
            </div>
        </div>

        <!-- 检测日志弹窗 -->
        <div class="modal-wrap" id="logWrap" role="dialog" aria-modal="true" aria-labelledby="logTitle">
            <div class="modal">
                <h3 id="logTitle">检测日志</h3>
                <p class="m-sub">下面是最近一次检测时每个域名的结果。定时检测每天两次（北京时间 9:00、21:00）。</p>
                <div id="logList"></div>
                <div class="m-actions"><button class="btn btn-accent" type="button" id="logClose">关闭</button></div>
            </div>
        </div>

        <!-- 设置弹窗：配色 / 访问密码 / TG 通知 / 数据管理 -->
        <div class="modal-wrap" id="settingsWrap" role="dialog" aria-modal="true" aria-labelledby="settingsTitle">
            <div class="modal">
                <h3 id="settingsTitle">设置</h3>
                <p class="m-sub">配色、访问密码、TG 通知与数据管理都在这里。</p>

                <div class="set-sec">
                    <h4>配色设置</h4>
                    <p class="m-sub">点一下立即生效，刷新后保持所选配色。</p>
                    <div class="theme-grid" id="themeGrid">
                        <button type="button" class="theme-opt" data-theme-opt="teal"><span class="sw"><i style="background:#0F766E"></i><i style="background:#F6F8F6"></i><i style="background:#0E3B34"></i></span><span><b>松石专业</b><span>默认 · 浅绿纸感底 + 深青</span></span></button>
                        <button type="button" class="theme-opt" data-theme-opt="mist"><span class="sw"><i style="background:#2E7CD6"></i><i style="background:#10151D"></i><i style="background:#171E29"></i></span><span><b>雾蓝暗色</b><span>深蓝灰底 + 雾蓝点缀</span></span></button>
                        <button type="button" class="theme-opt" data-theme-opt="paper"><span class="sw"><i style="background:#B4532A"></i><i style="background:#FBF7EF"></i><i style="background:#2B2118"></i></span><span><b>暖纸极简</b><span>纸感底 + 衬线标题</span></span></button>
                        <button type="button" class="theme-opt" data-theme-opt="deep"><span class="sw"><i style="background:#A78BFA"></i><i style="background:#16121F"></i><i style="background:#1E1729"></i></span><span><b>紫夜暗色</b><span>深紫底 + 紫罗兰点缀</span></span></button>
                    </div>
                </div>

                <div class="set-sec">
                    <h4>修改访问密码</h4>
                    <p class="m-sub">本站只有一位管理员、一个共享访问密码，没有多用户账号体系。修改后新密码立即生效；部署环境变量里的 PASSWORD 永远可以登录，作为兜底，防止改密后把自己锁在外面。</p>
                    <div class="f-row"><label for="set-newpass">新密码</label><input id="set-newpass" type="password" placeholder="6–64 个字符" autocomplete="new-password"></div>
                    <div class="f-row"><label for="set-confirmpass">确认新密码</label><input id="set-confirmpass" type="password" placeholder="再输入一次新密码" autocomplete="new-password"></div>
                    <div class="m-err" id="set-pass-err"></div>
                    <div class="set-ok" id="set-pass-ok">访问密码已修改，正在重新加载……</div>
                    <div class="set-actions"><button class="btn btn-accent" type="button" id="setPassSave">保存新密码</button></div>
                </div>

                <div class="set-sec">
                    <h4>TG 通知设置</h4>
                    <p class="m-sub">部署环境变量里的 TGID / TGTOKEN 是部署时定好的，这里改不了；这里填的是 KV 里的覆盖值，填了就优先用这里的，清空（留空保存）则回退到环境变量。Bot Token 只保存不回显。</p>
                    <p class="set-status" id="tgStatus">正在读取 TG 配置状态……</p>
                    <div class="f-row"><label for="set-tgchat">TG Chat ID</label><input id="set-tgchat" type="text" placeholder="例如 123456789" autocomplete="off"></div>
                    <div class="f-row"><label for="set-tgtoken">Bot Token</label><input id="set-tgtoken" type="password" placeholder="留空表示保持原值" autocomplete="off"></div>
                    <div class="m-err" id="set-tg-err"></div>
                    <div class="set-ok" id="set-tg-ok">TG 配置已保存。</div>
                    <div class="set-actions">
                        <button class="btn btn-accent" type="button" id="setTgSave">保存 TG 配置</button>
                        <button class="btn btn-ghost" type="button" id="setTgTest">发送测试通知</button>
                    </div>
                </div>

                <div class="set-sec">
                    <h4>数据管理</h4>
                    <p class="m-sub">导出会下载全部域名数据的 JSON 文件；导入会替换全部现有数据，请先导出备份。</p>
                    <div class="set-actions">
                        <button class="btn btn-ghost" type="button" id="exportDataBtn">导出数据</button>
                        <button class="btn btn-ghost" type="button" id="importDataBtn">导入数据</button>
                    </div>
                    <input type="file" id="importFileInput" accept=".json" style="display:none">
                </div>

                <div class="m-actions"><button class="btn btn-accent" type="button" id="settingsClose">完成</button></div>
            </div>
        </div>

        <div class="toast" id="toast"></div>
    </div>

    <script>${HTML_JS}</script>
</body>
</html>
    `;
}
