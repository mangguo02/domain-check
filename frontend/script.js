export const HTML_JS = `

const DOMAINS_API = '/api/domains';
const CONFIG_API = '/api/config';
const SETTINGS_API = '/api/settings';
const CHECKLOG_API = '/api/check-log';
const CRON_API = '/cron';
let allDomains = [];
let currentGroup = 'all';
let curStatus = 'all';
let currentSearchTerm = '';
let globalConfig = { daysThreshold: 30 };
let lastOperatedDomain = null;
let editingDomain = null;
let knownGroups = [];
try {
    knownGroups = JSON.parse(localStorage.getItem('dc-known-groups') || '[]');
    if (!Array.isArray(knownGroups)) knownGroups = [];
} catch (e) { knownGroups = []; }
function saveKnownGroups() {
    try { localStorage.setItem('dc-known-groups', JSON.stringify(knownGroups)); } catch (e) {}
}

function esc(s) {
    return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
}

let toastTimer = null;
function showToast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 3200);
}

function formatDate(date) {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + month + '-' + day;
}

function isValidDomainFormat(domain) {
    const domainRegex = /^(?!-)(?!.*--)([a-zA-Z0-9-]{1,63}\\.)+[a-zA-Z]{2,}$/;
    return domainRegex.test(domain.toLowerCase());
}

function getDomainLevel(domain) {
    const parts = domain.split('.');
    if (parts.length <= 2) return '一级域名';
    return '二级域名';
}
function isPrimaryDomain(domain) {
    return getDomainLevel(domain) === '一级域名';
}

// 到期日距今天数（UTC 按天算，与后端 cron 一致）
function daysUntil(dateStr) {
    if (!dateStr) return null;
    const t = Date.parse(dateStr);
    if (isNaN(t)) return null;
    const now = new Date();
    const todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((t - todayUTC) / 86400000);
}

// 状态只按域名到期判断：已到期 / 将到期（30 天内，取全局 DAYS）/ 正常（严格正常）
function deriveStatus(domain) {
    const days = daysUntil(domain.expirationDate);
    if (days === null) return { status: 'unknown', label: '日期未填', cls: 'b-warn', days: null };
    if (days < 0) return { status: 'bad', label: '已过期 ' + Math.abs(days) + ' 天', cls: 'b-bad', days: days };
    if (days === 0) return { status: 'bad', label: '已到期', cls: 'b-bad', days: days };
    if (days <= globalConfig.daysThreshold) return { status: 'warn', label: '即将到期', cls: 'b-warn', days: days };
    return { status: 'ok', label: '正常', cls: 'b-ok', days: days };
}

function usageInfo(domain) {
    if (!domain.registrationDate || !domain.expirationDate) return null;
    const reg = Date.parse(domain.registrationDate);
    const exp = Date.parse(domain.expirationDate);
    if (isNaN(reg) || isNaN(exp)) return null;
    const total = Math.round((exp - reg) / 86400000);
    if (total <= 0) return null;
    const days = daysUntil(domain.expirationDate);
    if (days === null) return null;
    let used = total - days;
    if (used < 0) used = 0;
    if (used > total) used = total;
    const pct = Math.round(used / total * 1000) / 10;
    return { pct: pct, used: used, total: total, days: days };
}

function periodText(domain) {
    const v = parseInt(domain.renewalPeriod, 10);
    if (!v || v <= 0) return '未设置';
    return v + ' ' + (domain.renewalUnit === 'month' ? '月' : '年');
}

function notifyDaysOf(domain) {
    const n = parseInt(domain.notifyDays, 10);
    if (Number.isFinite(n)) return n;
    return globalConfig.daysThreshold;
}

function getGroup(domain) {
    const g = (domain.groups || '').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return x; })[0];
    return g || '未分组';
}

// 全部分组名：域名里的分组 + 本地记录的空分组（新建分组后、还没域名时也显示）
function allGroupNames() {
    const set = {};
    allDomains.forEach(function (d) { set[getGroup(d)] = true; });
    knownGroups.forEach(function (g) { if (g) set[g] = true; });
    const names = Object.keys(set).filter(function (g) { return g !== '未分组'; });
    names.sort(function (a, b) { return a.localeCompare(b, 'zh-CN'); });
    return names;
}

function groupCounts() {
    const map = { '未分组': 0 };
    allGroupNames().forEach(function (g) { map[g] = 0; });
    allDomains.forEach(function (d) {
        const g = getGroup(d);
        if (!(g in map)) map[g] = 0;
        map[g]++;
    });
    return map;
}

async function fetchConfig() {
    try {
        const response = await fetch(CONFIG_API);
        if (response.ok) {
            const config = await response.json();
            globalConfig = { daysThreshold: config.days || 30 };
        }
    } catch (error) {
        console.error('获取配置信息失败:', error);
    }
}

async function fetchDomains() {
    try {
        const response = await fetch(DOMAINS_API);
        if (response.redirected) { location.reload(); return; }
        if (!response.ok) throw new Error('获取域名失败');
        const data = await response.json();
        allDomains = data.map(function (d) { return d; }).sort(function (a, b) {
            if (lastOperatedDomain) {
                if (a.domain === lastOperatedDomain) return -1;
                if (b.domain === lastOperatedDomain) return 1;
            }
            const statusA = deriveStatus(a).status;
            const statusB = deriveStatus(b).status;
            const prio = function (s) {
                if (s === 'bad') return 1;
                if (s === 'warn') return 2;
                if (s === 'ok') return 3;
                return 4;
            };
            const pa = prio(statusA), pb = prio(statusB);
            if (pa !== pb) return pa - pb;
            if (pa === 3) {
                const ia = isPrimaryDomain(a.domain), ib = isPrimaryDomain(b.domain);
                if (ia && !ib) return -1;
                if (!ia && ib) return 1;
            }
            return (a.domain || '').localeCompare(b.domain || '');
        });
        lastOperatedDomain = null;
        refresh();
    } catch (error) {
        console.error('获取域名失败:', error);
        showToast('无法加载域名数据，请检查登录状态后刷新。');
    }
}

function renderStats() {
    let total = allDomains.length, ok = 0, warn = 0, bad = 0;
    allDomains.forEach(function (d) {
        const s = deriveStatus(d).status;
        if (s === 'ok') ok++;
        else if (s === 'warn') warn++;
        else if (s === 'bad') bad++;
    });
    document.getElementById('statTotal').textContent = total;
    document.getElementById('statOk').textContent = ok;
    document.getElementById('statWarn').textContent = warn;
    document.getElementById('statBad').textContent = bad;
    document.getElementById('navTotal').textContent = total;
    document.getElementById('navWarn').textContent = warn;
    document.getElementById('pageSub').textContent = '共 ' + total + ' 个域名 · 每天 9:00 / 21:00 自动检测';
    document.querySelectorAll('.stat[data-sfilter]').forEach(function (s) {
        s.classList.toggle('on', s.getAttribute('data-sfilter') === curStatus);
    });
}

function renderGroups() {
    const bar = document.getElementById('groupsBar');
    bar.querySelectorAll('.gchip').forEach(function (n) { n.remove(); });
    const counts = groupCounts();
    const all = document.createElement('button');
    all.type = 'button';
    all.className = 'gchip' + (currentGroup === 'all' ? ' on' : '');
    all.innerHTML = '全部组<span class="gcnt">' + allDomains.length + '</span>';
    all.addEventListener('click', function () { currentGroup = 'all'; renderGroups(); applyFilters(); });
    bar.appendChild(all);
    allGroupNames().concat(['未分组']).forEach(function (g) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'gchip' + (currentGroup === g ? ' on' : '');
        b.textContent = g;
        const cnt = document.createElement('span');
        cnt.className = 'gcnt';
        cnt.textContent = counts[g] || 0;
        b.appendChild(cnt);
        b.addEventListener('click', function () { currentGroup = g; renderGroups(); applyFilters(); });
        bar.appendChild(b);
    });
    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'gchip add';
    add.textContent = '+ 新建分组';
    add.addEventListener('click', function () { openGroupManage(true); });
    bar.appendChild(add);
}

function createDomainCard(domain) {
    const info = deriveStatus(domain);
    const grp = getGroup(domain);
    const site = (domain.systemURL && domain.systemURL !== '未知') ? domain.systemURL : '';
    const siteHost = site ? site.replace(/^https?:\\/\\//, '') : '未填写';
    const siteHtml = site
        ? '<a href="' + esc(site) + '" target="_blank" rel="noopener">' + esc(siteHost) + '</a>'
        : '未填写';
    const noteHtml = (domain.remark && String(domain.remark).trim())
        ? '<p class="note-line">备注：<span>' + esc(domain.remark) + '</span></p>'
        : '';
    const usage = usageInfo(domain);
    let usageHtml = '';
    if (usage) {
        const remainTxt = usage.days < 0 ? '已过期 ' + Math.abs(usage.days) + ' 天' : '剩余 ' + usage.days + ' 天';
        usageHtml = '<div class="usage"><div class="u-top"><div class="u-bar"><i class="u-fill f-' + info.status + '" style="width:' + usage.pct + '%"></i></div><span class="u-pct">' + usage.pct + '%</span></div><div class="u-txt">已使用 ' + usage.used + ' 天 | ' + remainTxt + '</div></div>';
    }
    return '<article class="card" data-domain="' + esc(domain.domain) + '" data-status="' + info.status + '" data-group="' + esc(grp) + '">'
        + '<div class="card-top"><span class="gtag">' + esc(grp) + '</span><button class="btn-edit" type="button" data-edit="' + esc(domain.domain) + '">编辑</button></div>'
        + '<div class="domain-line"><h3>' + esc(domain.domain) + '</h3><span class="badge ' + info.cls + '">' + esc(info.label) + '</span></div>'
        + '<div class="site-line">注册官网 ' + siteHtml + '</div>'
        + noteHtml
        + '<div class="meta"><span>注册时间<b>' + esc(domain.registrationDate || '未填写') + '</b></span><span>到期时间<b>' + esc(domain.expirationDate || '未填写') + '</b></span></div>'
        + usageHtml
        + '<div class="renew-line">续期周期<b>' + esc(periodText(domain)) + '</b>· 通知时间<span>' + notifyDaysOf(domain) + '</span> 天</div>'
        + '</article>';
}

function renderCards() {
    const grid = document.getElementById('grid');
    if (allDomains.length === 0) {
        grid.innerHTML = '';
    } else {
        grid.innerHTML = allDomains.map(createDomainCard).join('');
    }
    grid.querySelectorAll('.btn-edit').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
            const domain = allDomains.find(function (d) { return d.domain === btn.getAttribute('data-edit'); });
            if (domain) openEdit(domain, e.currentTarget);
        });
    });
    applyFilters();
}

function applyFilters() {
    const grid = document.getElementById('grid');
    const empty = document.getElementById('emptyNote');
    const q = currentSearchTerm.toLowerCase();
    let shown = 0;
    grid.querySelectorAll('.card').forEach(function (card) {
        const domainName = card.getAttribute('data-domain') || '';
        const domain = allDomains.find(function (d) { return d.domain === domainName; }) || {};
        const okS = (curStatus === 'all' || card.getAttribute('data-status') === curStatus);
        const okG = (currentGroup === 'all' || card.getAttribute('data-group') === currentGroup);
        let okQ = true;
        if (q) {
            okQ = domainName.toLowerCase().indexOf(q) > -1
                || (getGroup(domain) || '').toLowerCase().indexOf(q) > -1
                || (domain.remark || '').toLowerCase().indexOf(q) > -1;
        }
        const show = okS && okG && okQ;
        card.style.display = show ? '' : 'none';
        if (show) shown++;
    });
    empty.style.display = shown ? 'none' : 'block';
}

function refresh() {
    renderStats();
    renderGroups();
    renderCards();
}

function setStatus(f) {
    curStatus = f;
    document.querySelectorAll('.nav a[data-nav]').forEach(function (a) {
        const k = a.getAttribute('data-nav');
        if (k === 'all' || k === 'warn') a.classList.toggle('on', k === f);
    });
    document.getElementById('pageTitle').textContent = f === 'warn' ? '即将到期' : '监控总览';
    renderStats();
    applyFilters();
}

function setView(v) {
    const grid = document.getElementById('grid');
    grid.classList.toggle('list', v === 'list');
    document.getElementById('viewGridBtn').classList.toggle('on', v === 'grid');
    document.getElementById('viewListBtn').classList.toggle('on', v === 'list');
    document.getElementById('viewGridBtn').setAttribute('aria-pressed', v === 'grid' ? 'true' : 'false');
    document.getElementById('viewListBtn').setAttribute('aria-pressed', v === 'list' ? 'true' : 'false');
    try { localStorage.setItem('dc-view', v); } catch (e) {}
}

/* ===== 编辑弹出层 ===== */
const editPop = document.getElementById('editPop');
const fName = document.getElementById('f-name');
const fRegDate = document.getElementById('f-regdate');
const fExp = document.getElementById('f-exp');
const fPeriod = document.getElementById('f-period');
const fPeriodUnit = document.getElementById('f-period-unit');
const fNotify = document.getElementById('f-notify');
const fSite = document.getElementById('f-site');
const fGroup = document.getElementById('f-group');
const fNewGroup = document.getElementById('f-newgroup-edit');
const fNote = document.getElementById('f-note');
const editErr = document.getElementById('editErr');
const editTitle = document.getElementById('editTitle');
const fHint = document.getElementById('f-period-hint');
const fNameHint = document.getElementById('f-name-hint');
const fDel = document.getElementById('editDel');
let delArmed = false, delTimer = null;
let syncing = false;

function fmtDate(d) {
    const m = ('0' + (d.getMonth() + 1)).slice(-2), day = ('0' + d.getDate()).slice(-2);
    return d.getFullYear() + '-' + m + '-' + day;
}
function addPeriodToDate(dateStr, val, unit) {
    const d = new Date(dateStr + 'T00:00:00');
    if (isNaN(d)) return '';
    if (unit === 'month') d.setMonth(d.getMonth() + val); else d.setFullYear(d.getFullYear() + val);
    return fmtDate(d);
}
function calcPeriod(regStr, expStr) {
    if (!regStr || !expStr) return null;
    const r = new Date(regStr + 'T00:00:00'), e = new Date(expStr + 'T00:00:00');
    if (isNaN(r) || isNaN(e) || e <= r) return null;
    const months = (e.getFullYear() - r.getFullYear()) * 12 + (e.getMonth() - r.getMonth());
    const cands = [months, months - 1, months + 1];
    for (let i = 0; i < cands.length; i++) {
        const mm = cands[i];
        if (mm <= 0) continue;
        const diffDays = Math.abs(Math.round((new Date(addPeriodToDate(regStr, mm, 'month') + 'T00:00:00') - e) / 86400000));
        if (diffDays <= 3) {
            if (mm % 12 === 0) return { val: mm / 12, unit: 'year' };
            return { val: mm, unit: 'month' };
        }
    }
    return null;
}
function updateHint() {
    if (!fHint) return;
    if (fRegDate.value && fExp.value) {
        const pv = parseInt(fPeriod.value, 10);
        fHint.textContent = '当前：注册 ' + fRegDate.value + (pv > 0 ? (' + 续期周期 ' + pv + ' ' + (fPeriodUnit.value === 'month' ? '月' : '年')) : '') + ' → 到期 ' + fExp.value + '；通知时间 ' + (fNotify.value || String(globalConfig.daysThreshold)) + ' 天。';
    } else {
        fHint.textContent = '改注册时间或续期周期，到期时间会自动跟着变；直接改到期时间，也会反算续期周期。';
    }
}
function syncExpFromPeriod() {
    if (syncing) return;
    const v = parseInt(fPeriod.value, 10);
    if (!fRegDate.value || !v || v <= 0) { updateHint(); return; }
    syncing = true;
    fExp.value = addPeriodToDate(fRegDate.value, v, fPeriodUnit.value);
    syncing = false;
    updateHint();
}
function syncPeriodFromExp() {
    if (syncing) return;
    if (!fRegDate.value || !fExp.value) { updateHint(); return; }
    const pp = calcPeriod(fRegDate.value, fExp.value);
    if (pp) { syncing = true; fPeriod.value = pp.val; fPeriodUnit.value = pp.unit; syncing = false; }
    updateHint();
}
fRegDate.addEventListener('change', function () { if (parseInt(fPeriod.value, 10) > 0) syncExpFromPeriod(); else syncPeriodFromExp(); });
fPeriod.addEventListener('input', syncExpFromPeriod);
fPeriodUnit.addEventListener('change', syncExpFromPeriod);
fExp.addEventListener('change', syncPeriodFromExp);
fNotify.addEventListener('input', updateHint);
fName.addEventListener('input', function () {
    const v = fName.value.trim();
    fNameHint.style.display = (v && isPrimaryDomain(v)) ? 'block' : 'none';
});

function fillGroupOptions(sel) {
    fGroup.innerHTML = '';
    allGroupNames().concat(['未分组']).forEach(function (g) {
        const o = document.createElement('option');
        o.value = g; o.textContent = g;
        fGroup.appendChild(o);
    });
    fGroup.value = sel || '未分组';
}

function placePop(anchor) {
    editPop.classList.add('open');
    const pw = editPop.offsetWidth, ph = editPop.offsetHeight;
    const r = anchor ? anchor.getBoundingClientRect() : { bottom: 90, right: window.innerWidth - 24, top: 50 };
    const left = Math.max(12, Math.min(r.right - pw, window.innerWidth - pw - 12));
    let top = r.bottom + 8;
    if (top + ph > window.innerHeight - 12) top = Math.max(12, r.top - ph - 8);
    editPop.style.left = left + 'px';
    editPop.style.top = top + 'px';
}

function resetDel() {
    delArmed = false;
    if (delTimer) clearTimeout(delTimer);
    fDel.classList.remove('armed');
    fDel.textContent = '删除此域名';
    fDel.style.display = editingDomain ? '' : 'none';
}

function openEdit(domain, anchor) {
    editingDomain = domain || null;
    editErr.style.display = 'none';
    editTitle.textContent = domain ? ('编辑域名 · ' + domain.domain) : '添加域名';
    fName.value = domain ? domain.domain : '';
    fExp.value = domain ? (domain.expirationDate || '') : '';
    fRegDate.value = domain ? (domain.registrationDate || '') : '';
    fSite.value = domain ? (domain.systemURL && domain.systemURL !== '未知' ? domain.systemURL : '') : '';
    fNote.value = domain ? (domain.remark || '') : '';
    fNewGroup.value = '';
    if (domain) {
        let cp = domain.renewalPeriod, cu = domain.renewalUnit;
        if (!cp) { const calc = calcPeriod(fRegDate.value, fExp.value); if (calc) { cp = calc.val; cu = calc.unit; } }
        fPeriod.value = cp || '';
        fPeriodUnit.value = cu || 'year';
        const nd = parseInt(domain.notifyDays, 10);
        fNotify.value = Number.isFinite(nd) ? String(nd) : '';
        fNotify.placeholder = '默认 ' + globalConfig.daysThreshold + ' 天';
    } else {
        fPeriod.value = '';
        fPeriodUnit.value = 'year';
        fNotify.value = '';
        fNotify.placeholder = '默认 ' + globalConfig.daysThreshold + ' 天';
    }
    resetDel();
    updateHint();
    fNameHint.style.display = 'none';
    fillGroupOptions(domain ? getGroup(domain) : (currentGroup !== 'all' ? currentGroup : '未分组'));
    placePop(anchor);
    fName.focus();
}

function closeEdit() { editPop.classList.remove('open'); }
document.getElementById('editCancel').addEventListener('click', closeEdit);
document.getElementById('editClose').addEventListener('click', closeEdit);
document.addEventListener('click', function (e) {
    if (editPop.classList.contains('open') && !editPop.contains(e.target) && !e.target.closest('.btn-edit') && e.target.id !== 'addBtn') closeEdit();
});
document.getElementById('addBtn').addEventListener('click', function (e) { openEdit(null, e.currentTarget); });

fDel.addEventListener('click', async function () {
    if (!editingDomain) return;
    if (!delArmed) {
        delArmed = true;
        fDel.classList.add('armed');
        fDel.textContent = '再点一次，确认删除 ' + editingDomain.domain;
        delTimer = setTimeout(resetDel, 3200);
        return;
    }
    const delDomain = editingDomain.domain;
    editingDomain = null;
    resetDel();
    closeEdit();
    try {
        const response = await fetch(DOMAINS_API, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify([delDomain]),
        });
        if (response.redirected) { location.reload(); return; }
        if (!response.ok) throw new Error('删除失败');
        showToast('域名 ' + delDomain + ' 已删除');
        await fetchDomains();
    } catch (error) {
        console.error('删除域名失败:', error);
        showToast('删除失败：' + error.message);
    }
});

document.getElementById('editSave').addEventListener('click', async function () {
    const name = fName.value.trim().toLowerCase();
    if (!name || !isValidDomainFormat(name)) {
        editErr.textContent = '请填一个完整的域名，例如 example.com';
        editErr.style.display = 'block';
        return;
    }
    const dup = allDomains.some(function (d) { return (!editingDomain || d.domain !== editingDomain.domain) && d.domain.toLowerCase() === name; });
    if (dup) {
        editErr.textContent = '这个域名已经在监控列表里了。';
        editErr.style.display = 'block';
        return;
    }
    const perVal = fPeriod.value.trim();
    if (perVal !== '' && (isNaN(parseInt(perVal, 10)) || parseInt(perVal, 10) < 0)) {
        editErr.textContent = '续期周期请填 0 以上的数字，或留空。';
        editErr.style.display = 'block';
        return;
    }
    const notVal = fNotify.value.trim();
    if (notVal !== '' && (isNaN(parseInt(notVal, 10)) || parseInt(notVal, 10) < 0 || parseInt(notVal, 10) > 365)) {
        editErr.textContent = '到期前提前通知天数请填 0 到 365 之间的数字。';
        editErr.style.display = 'block';
        return;
    }
    let grpVal = fGroup.value;
    const ng = fNewGroup.value.trim();
    if (ng) {
        if (knownGroups.indexOf(ng) < 0 && ng !== '未分组') { knownGroups.push(ng); saveKnownGroups(); }
        grpVal = ng;
    }
    let siteVal = fSite.value.trim();
    if (siteVal && !/^https?:\\/\\//i.test(siteVal)) siteVal = 'https://' + siteVal;
    // 注意：不传 system 键，编辑时后端保留已存的注册商字段
    const payload = {
        originalDomain: editingDomain ? editingDomain.domain : name,
        domain: name,
        registrationDate: fRegDate.value || '',
        expirationDate: fExp.value || '',
        renewalPeriod: perVal === '' ? null : parseInt(perVal, 10),
        renewalUnit: fPeriodUnit.value || 'year',
        systemURL: siteVal,
        groups: grpVal === '未分组' ? '' : grpVal,
        remark: fNote.value.trim(),
        notifyDays: notVal === '' ? null : parseInt(notVal, 10),
    };
    try {
        const response = await fetch(DOMAINS_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (response.redirected) { location.reload(); return; }
        let responseData = {};
        try { responseData = await response.json(); } catch (e) {}
        if (response.status === 409) {
            editErr.textContent = '域名已存在，请勿重复添加。';
            editErr.style.display = 'block';
            return;
        }
        if (response.status === 422) {
            editErr.textContent = responseData.error || '信息不完整，请检查必填项';
            editErr.style.display = 'block';
            return;
        }
        if (!response.ok) throw new Error(responseData.error || response.statusText || '保存失败');
        closeEdit();
        showToast('域名 ' + name + ' 保存成功');
        lastOperatedDomain = name;
        await fetchDomains();
    } catch (error) {
        console.error('保存域名失败:', error);
        editErr.textContent = '保存失败：' + error.message;
        editErr.style.display = 'block';
    }
});

/* ===== 分组管理 ===== */
const gmWrap = document.getElementById('gmWrap');
const gmList = document.getElementById('gmList');
const gmErr = document.getElementById('gmErr');
const gmNewInput = document.getElementById('f-newgroup');

async function putAllDomains(list) {
    const response = await fetch(DOMAINS_API, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(list),
    });
    if (response.redirected) { location.reload(); throw new Error('登录已过期'); }
    if (!response.ok) {
        let msg = response.statusText;
        try { const d = await response.json(); msg = d.error || msg; } catch (e) {}
        throw new Error(msg);
    }
}

function renderGroupManage() {
    gmList.innerHTML = '';
    const counts = groupCounts();
    const groups = allGroupNames();
    groups.forEach(function (g) {
        const row = document.createElement('div');
        row.className = 'gm-row';
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.value = g;
        inp.setAttribute('aria-label', '分组名');
        inp.addEventListener('change', async function () {
            const nv = inp.value.trim();
            if (!nv || nv === g) { inp.value = g; return; }
            if (groups.indexOf(nv) > -1 || nv === '未分组') {
                gmErr.textContent = '已经有叫「' + nv + '」的分组了。';
                gmErr.style.display = 'block';
                inp.value = g;
                return;
            }
            gmErr.style.display = 'none';
            try {
                const updated = allDomains.map(function (d) {
                    if (getGroup(d) === g) return Object.assign({}, d, { groups: nv });
                    return d;
                });
                await putAllDomains(updated);
                const ki = knownGroups.indexOf(g);
                if (ki > -1) knownGroups[ki] = nv;
                saveKnownGroups();
                if (currentGroup === g) currentGroup = nv;
                await fetchDomains();
                renderGroupManage();
            } catch (error) {
                gmErr.textContent = '改名失败：' + error.message;
                gmErr.style.display = 'block';
                inp.value = g;
            }
        });
        const cnt = document.createElement('span');
        cnt.className = 'gm-cnt';
        cnt.textContent = (counts[g] || 0) + ' 个域名';
        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'gm-del';
        del.textContent = '删除分组';
        del.addEventListener('click', async function () {
            try {
                const updated = allDomains.map(function (d) {
                    if (getGroup(d) === g) return Object.assign({}, d, { groups: '' });
                    return d;
                });
                await putAllDomains(updated);
                knownGroups = knownGroups.filter(function (x) { return x !== g; });
                saveKnownGroups();
                if (currentGroup === g) currentGroup = 'all';
                await fetchDomains();
                renderGroupManage();
                showToast('分组「' + g + '」已删除，域名已回到未分组');
            } catch (error) {
                gmErr.textContent = '删除失败：' + error.message;
                gmErr.style.display = 'block';
            }
        });
        row.appendChild(inp);
        row.appendChild(cnt);
        row.appendChild(del);
        gmList.appendChild(row);
    });
    if (!groups.length) {
        const p = document.createElement('p');
        p.style.cssText = 'color:var(--muted);font-size:13px;margin:4px 0';
        p.textContent = '还没有自定义分组，在下面新建一个。';
        gmList.appendChild(p);
    }
}

function openGroupManage(focusNew) {
    gmErr.style.display = 'none';
    gmNewInput.value = '';
    renderGroupManage();
    gmWrap.classList.add('open');
    if (focusNew) gmNewInput.focus();
}
document.getElementById('gmanageBtn').addEventListener('click', function () { openGroupManage(false); });
document.getElementById('gmClose').addEventListener('click', function () { gmWrap.classList.remove('open'); });
gmWrap.addEventListener('click', function (e) { if (e.target === gmWrap) gmWrap.classList.remove('open'); });
document.getElementById('gmAdd').addEventListener('click', function () {
    const nv = gmNewInput.value.trim();
    if (!nv) {
        gmErr.textContent = '先输入新分组的名字。';
        gmErr.style.display = 'block';
        return;
    }
    if (allGroupNames().indexOf(nv) > -1 || nv === '未分组') {
        gmErr.textContent = '已经有叫「' + nv + '」的分组了。';
        gmErr.style.display = 'block';
        return;
    }
    gmErr.style.display = 'none';
    knownGroups.push(nv);
    saveKnownGroups();
    gmNewInput.value = '';
    refresh();
    renderGroupManage();
});

/* ===== 左栏导航：通知设置 / 检测日志 ===== */
const notifyWrap = document.getElementById('notifyWrap');
const notifyList = document.getElementById('notifyList');
const notifyErr = document.getElementById('notifyErr');

function renderNotifyList() {
    notifyList.innerHTML = '';
    allDomains.forEach(function (d) {
        const row = document.createElement('div');
        row.className = 'nt-row';
        const nm = document.createElement('span');
        nm.className = 'nt-name';
        nm.textContent = d.domain;
        const inp = document.createElement('input');
        inp.type = 'number';
        inp.min = '0';
        inp.max = '365';
        inp.value = notifyDaysOf(d);
        inp.setAttribute('aria-label', d.domain + ' 的通知时间（天）');
        inp.setAttribute('data-for', d.domain);
        const unit = document.createElement('span');
        unit.className = 'nt-unit';
        unit.textContent = '天前起每天通知';
        row.appendChild(nm);
        row.appendChild(inp);
        row.appendChild(unit);
        notifyList.appendChild(row);
    });
    if (!allDomains.length) {
        const p = document.createElement('p');
        p.style.cssText = 'color:var(--muted);font-size:13px;margin:4px 0';
        p.textContent = '还没有域名，先添加一个域名再来设置通知。';
        notifyList.appendChild(p);
    }
}
function openNotify() {
    notifyErr.style.display = 'none';
    renderNotifyList();
    notifyWrap.classList.add('open');
}
document.getElementById('notifyCancel').addEventListener('click', function () { notifyWrap.classList.remove('open'); });
notifyWrap.addEventListener('click', function (e) { if (e.target === notifyWrap) notifyWrap.classList.remove('open'); });
document.getElementById('notifySave').addEventListener('click', async function () {
    const byName = {};
    allDomains.forEach(function (d) { byName[d.domain] = d; });
    let bad = '';
    const updated = allDomains.map(function (d) { return Object.assign({}, d); });
    notifyList.querySelectorAll('input[data-for]').forEach(function (inp) {
        const v = parseInt(inp.value, 10);
        if (isNaN(v) || v < 0 || v > 365) { bad = inp.getAttribute('data-for'); return; }
        const target = updated.find(function (d) { return d.domain === inp.getAttribute('data-for'); });
        if (target) target.notifyDays = v;
    });
    if (bad) {
        notifyErr.textContent = '「' + bad + '」的通知时间要填 0 到 365 之间的天数。';
        notifyErr.style.display = 'block';
        return;
    }
    try {
        await putAllDomains(updated);
        notifyWrap.classList.remove('open');
        showToast('通知设置已保存');
        await fetchDomains();
    } catch (error) {
        notifyErr.textContent = '保存失败：' + error.message;
        notifyErr.style.display = 'block';
    }
});

const logWrap = document.getElementById('logWrap');
const logList = document.getElementById('logList');
async function openLog() {
    logList.innerHTML = '';
    try {
        const response = await fetch(CHECKLOG_API);
        if (response.redirected) { location.reload(); return; }
        const log = await response.json();
        if (!log || !log.checkedAt) {
            const p = document.createElement('p');
            p.style.cssText = 'color:var(--muted);font-size:13px;margin:4px 0';
            p.textContent = '还没有检测记录，点「立即检测」跑一次。';
            logList.appendChild(p);
        } else {
            const head = document.createElement('div');
            head.className = 'log-head';
            head.textContent = '最近一次检测：' + log.checkedAt + ' · 共 ' + (log.total || 0) + ' 个域名';
            logList.appendChild(head);
            (log.results || []).forEach(function (r) {
                const row = document.createElement('div');
                row.className = 'log-row';
                const nm = document.createElement('span');
                nm.className = 'lg-name';
                nm.textContent = r.domain;
                const bd = document.createElement('span');
                let cls = 'b-ok', label = '正常';
                if (r.status === 'warn') { cls = 'b-warn'; label = '即将到期'; }
                else if (r.status === 'bad') { cls = 'b-bad'; label = r.daysRemaining < 0 ? ('已过期 ' + Math.abs(r.daysRemaining) + ' 天') : '已到期'; }
                else if (r.status === 'unknown') { cls = 'b-warn'; label = '日期未填'; }
                bd.className = 'badge ' + cls;
                bd.textContent = label;
                const dy = document.createElement('span');
                dy.className = 'lg-days';
                dy.textContent = (r.daysRemaining === null || r.daysRemaining === undefined)
                    ? '到期日未填'
                    : (r.daysRemaining < 0 ? '已过期 ' + Math.abs(r.daysRemaining) + ' 天' : '剩余 ' + r.daysRemaining + ' 天');
                row.appendChild(nm);
                row.appendChild(bd);
                row.appendChild(dy);
                logList.appendChild(row);
            });
        }
    } catch (error) {
        const p = document.createElement('p');
        p.style.cssText = 'color:var(--muted);font-size:13px;margin:4px 0';
        p.textContent = '检测日志读取失败：' + error.message;
        logList.appendChild(p);
    }
    logWrap.classList.add('open');
}
document.getElementById('logClose').addEventListener('click', function () { logWrap.classList.remove('open'); });
logWrap.addEventListener('click', function (e) { if (e.target === logWrap) logWrap.classList.remove('open'); });

document.querySelectorAll('.nav a[data-nav]').forEach(function (a) {
    a.addEventListener('click', function (e) {
        e.preventDefault();
        const k = a.getAttribute('data-nav');
        if (k === 'all') setStatus('all');
        else if (k === 'warn') setStatus('warn');
        else if (k === 'notify') openNotify();
        else if (k === 'log') openLog();
        else if (k === 'settings') openSettings();
    });
});

/* ===== 立即检测 ===== */
document.getElementById('checkNowBtn').addEventListener('click', async function () {
    const btn = document.getElementById('checkNowBtn');
    btn.disabled = true;
    btn.textContent = '检测中…';
    try {
        const response = await fetch(CRON_API);
        const data = await response.json();
        if (data.success) {
            showToast(data.message || '检测完成');
        } else {
            showToast('检测失败：' + (data.error || '未知错误'));
        }
        await fetchDomains();
    } catch (error) {
        showToast('检测失败：' + error.message);
    } finally {
        btn.disabled = false;
        btn.textContent = '立即检测';
    }
});

/* ===== 设置面板 ===== */
const settingsWrap = document.getElementById('settingsWrap');
let settingsCache = null;

function applyTheme(name) {
    const valid = ['teal', 'mist', 'paper', 'deep'];
    const theme = valid.indexOf(name) > -1 ? name : 'teal';
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('dc-theme', theme); } catch (e) {}
    document.querySelectorAll('.theme-opt[data-theme-opt]').forEach(function (b) {
        b.classList.toggle('on', b.getAttribute('data-theme-opt') === theme);
    });
    return theme;
}
document.querySelectorAll('.theme-opt[data-theme-opt]').forEach(function (b) {
    b.addEventListener('click', function () {
        applyTheme(b.getAttribute('data-theme-opt'));
        showToast('配色已切换');
    });
});

async function loadSettingsStatus() {
    const statusEl = document.getElementById('tgStatus');
    try {
        const response = await fetch(SETTINGS_API);
        if (response.redirected) { location.reload(); return; }
        const data = await response.json();
        settingsCache = data;
        let tgLine;
        if (data.tgConfigured) {
            tgLine = 'TG 通知：<b>已配置</b>' + (data.tgChatIdMasked ? '（Chat ID ' + esc(data.tgChatIdMasked) + '）' : '') + ' · 配置来源：' + (data.tgFromKV ? '设置面板（KV 覆盖）' : '环境变量');
        } else {
            tgLine = 'TG 通知：<b>未配置</b>（环境变量和设置面板里都没有填，通知发不出去）';
        }
        statusEl.innerHTML = tgLine + '<br>默认通知天数（环境变量 DAYS）：<b>' + (data.days || 30) + ' 天</b>（没给域名单独设天数时用这个）';
    } catch (error) {
        statusEl.textContent = 'TG 配置状态读取失败：' + error.message;
    }
}

async function openSettings() {
    document.getElementById('set-pass-err').style.display = 'none';
    document.getElementById('set-pass-ok').classList.remove('show');
    document.getElementById('set-tg-err').style.display = 'none';
    document.getElementById('set-tg-ok').classList.remove('show');
    document.getElementById('set-tgtoken').value = '';
    document.getElementById('set-tgchat').value = '';
    const stored = (function () { try { return localStorage.getItem('dc-theme') || 'teal'; } catch (e) { return 'teal'; } })();
    applyTheme(stored);
    settingsWrap.classList.add('open');
    await loadSettingsStatus();
}
document.getElementById('settingsClose').addEventListener('click', function () { settingsWrap.classList.remove('open'); });
settingsWrap.addEventListener('click', function (e) { if (e.target === settingsWrap) settingsWrap.classList.remove('open'); });

document.getElementById('setPassSave').addEventListener('click', async function () {
    const errEl = document.getElementById('set-pass-err');
    const okEl = document.getElementById('set-pass-ok');
    errEl.style.display = 'none';
    okEl.classList.remove('show');
    const np = document.getElementById('set-newpass').value;
    const cp = document.getElementById('set-confirmpass').value;
    if (!np || !cp) {
        errEl.textContent = '请填写新密码并再次确认。';
        errEl.style.display = 'block';
        return;
    }
    if (np !== cp) {
        errEl.textContent = '两次输入的新密码不一致。';
        errEl.style.display = 'block';
        return;
    }
    if (np.length < 6 || np.length > 64) {
        errEl.textContent = '新密码长度需在 6 到 64 个字符之间。';
        errEl.style.display = 'block';
        return;
    }
    try {
        const response = await fetch(SETTINGS_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ newPassword: np, confirmPassword: cp }),
        });
        const data = await response.json().catch(function () { return {}; });
        if (!response.ok) throw new Error(data.error || response.statusText);
        document.getElementById('set-newpass').value = '';
        document.getElementById('set-confirmpass').value = '';
        okEl.classList.add('show');
        setTimeout(function () { location.reload(); }, 1200);
    } catch (error) {
        errEl.textContent = '修改失败：' + error.message;
        errEl.style.display = 'block';
    }
});

document.getElementById('setTgSave').addEventListener('click', async function () {
    const errEl = document.getElementById('set-tg-err');
    const okEl = document.getElementById('set-tg-ok');
    errEl.style.display = 'none';
    okEl.classList.remove('show');
    const chatId = document.getElementById('set-tgchat').value.trim();
    const token = document.getElementById('set-tgtoken').value.trim();
    if (!chatId && !token) {
        errEl.textContent = '请至少填写 Chat ID 或 Bot Token。';
        errEl.style.display = 'block';
        return;
    }
    try {
        const response = await fetch(SETTINGS_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tgChatId: chatId, tgBotToken: token }),
        });
        const data = await response.json().catch(function () { return {}; });
        if (!response.ok) throw new Error(data.error || response.statusText);
        document.getElementById('set-tgtoken').value = '';
        okEl.classList.add('show');
        await loadSettingsStatus();
    } catch (error) {
        errEl.textContent = '保存失败：' + error.message;
        errEl.style.display = 'block';
    }
});

document.getElementById('setTgTest').addEventListener('click', async function () {
    const errEl = document.getElementById('set-tg-err');
    const okEl = document.getElementById('set-tg-ok');
    errEl.style.display = 'none';
    okEl.classList.remove('show');
    const btn = document.getElementById('setTgTest');
    btn.disabled = true;
    btn.textContent = '发送中…';
    try {
        const response = await fetch(SETTINGS_API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'test' }),
        });
        const data = await response.json().catch(function () { return {}; });
        if (!response.ok) throw new Error(data.error || response.statusText);
        okEl.textContent = '测试通知已发送，请查看 Telegram。';
        okEl.classList.add('show');
    } catch (error) {
        errEl.textContent = '发送失败：' + error.message;
        errEl.style.display = 'block';
    } finally {
        btn.disabled = false;
        btn.textContent = '发送测试通知';
    }
});

/* ===== 导出 / 导入 ===== */
async function exportData() {
    try {
        const response = await fetch(DOMAINS_API);
        if (response.redirected) { location.reload(); return; }
        if (!response.ok) throw new Error('获取数据失败');
        const data = await response.json();
        const jsonString = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const date = new Date().toISOString().split('T')[0];
        a.download = 'domain_list_backup_' + date + '.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('域名数据已导出为 JSON 文件');
    } catch (error) {
        console.error('导出数据失败:', error);
        showToast('导出数据失败：' + error.message);
    }
}
document.getElementById('exportDataBtn').addEventListener('click', exportData);
document.getElementById('importDataBtn').addEventListener('click', function () {
    const fileInput = document.getElementById('importFileInput');
    fileInput.click();
    fileInput.onchange = async function (event) {
        const file = event.target.files[0];
        if (!file) return;
        if (!confirm('确定要导入文件 ' + file.name + ' 吗？\\n警告：这将替换所有现有域名数据！')) {
            fileInput.value = '';
            return;
        }
        try {
            const text = await file.text();
            const domainsToImport = JSON.parse(text);
            if (!Array.isArray(domainsToImport)) throw new Error('JSON 文件格式错误，期望一个域名数组。');
            await putAllDomains(domainsToImport);
            showToast('数据导入成功，共导入 ' + domainsToImport.length + ' 个域名');
            await fetchDomains();
        } catch (error) {
            console.error('导入失败:', error);
            showToast('导入失败：' + error.message);
        } finally {
            fileInput.value = '';
        }
    };
});

/* ===== 统计卡 / 搜索 / 视图切换 / 初始化 ===== */
document.querySelectorAll('.stat[data-sfilter]').forEach(function (st) {
    function go() { setStatus(st.getAttribute('data-sfilter')); }
    st.addEventListener('click', go);
    st.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
});

let searchTimeout;
document.getElementById('searchBox').addEventListener('input', function (e) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(function () {
        currentSearchTerm = e.target.value.trim();
        applyFilters();
    }, 300);
});

document.getElementById('viewGridBtn').addEventListener('click', function () { setView('grid'); });
document.getElementById('viewListBtn').addEventListener('click', function () { setView('list'); });

window.addEventListener('load', async function () {
    let savedView = 'grid';
    try { savedView = localStorage.getItem('dc-view') || 'grid'; } catch (e) {}
    setView(savedView === 'list' ? 'list' : 'grid');
    await fetchConfig();
    await fetchDomains();
});

`;
