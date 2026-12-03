// src/cron.js

import { getConfig, sendtgMessage, getTgConfig } from './utils';
import { getDomainsFromKV } from './api/domains';

// 封装获取域名列表的函数
export async function getDomainsList(env) {
    try {
        return await getDomainsFromKV(env);
    } catch (e) {
        console.error('从 KV 获取域名列表失败:', e.message);
        return [];
    }
}

export const LAST_CHECK_KEY = 'LAST_CHECK';

// 北京时间 YYYY-MM-DD（用于“每天只通知一次”的去重键）
export function beijingDateString(date) {
    const bj = new Date(date.getTime() + 8 * 60 * 60 * 1000);
    return bj.toISOString().slice(0, 10);
}

// 北京时间 YYYY-MM-DD HH:mm（用于检测日志展示）
export function beijingDateTimeString(date) {
    const bj = new Date(date.getTime() + 8 * 60 * 60 * 1000);
    return bj.toISOString().slice(0, 16).replace('T', ' ');
}

// 最近一次检测记录（检测日志面板用）
export async function getLastCheck(env) {
    if (!env.DOMAIN_KV) return null;
    try {
        return await env.DOMAIN_KV.get(LAST_CHECK_KEY, { type: 'json' });
    } catch (e) {
        console.error('读取检测记录失败:', e.message);
        return null;
    }
}

// 每域名提前通知天数：有 notifyDays 字段就用它，否则用全局 DAYS
export function getNotifyDays(domainInfo, defaultDays) {
    const n = Number(domainInfo.notifyDays);
    if (Number.isFinite(n)) return Math.max(0, Math.min(365, Math.floor(n)));
    return defaultDays;
}

// 域名状态：只按域名到期判断（证书信息已取消，不参与判断）
export function getDomainStatusByDays(daysRemaining, daysThreshold) {
    if (daysRemaining <= 0) return 'bad'; // 已到期
    if (daysRemaining <= daysThreshold) return 'warn'; // 将到期
    return 'ok'; // 正常
}

// 检查将到期的域名
// 通知规则：进入各自的提前通知天数后每天只通知一次。
// 用 KV 存当天已通知记录（键 NOTIFY_SENT:YYYY-MM-DD，北京时间日期，
// 48 小时过期），同一天内同一域名只发一次；定时任务一天跑两次
// （北京时间 9:00、21:00）也不会重复推送。
// 返回：进入通知窗口的域名列表，每项带 notified（本次是否实际发送）。
export async function checkDomainsScheduled(env) {
    const config = getConfig(env);
    const tg = await getTgConfig(env); // KV 覆盖优先，KV 为空回退环境变量
    const allDomains = await getDomainsList(env);
    const expiringDomains = []; // 收集即将到期的域名
    const checkResults = []; // 本次检测的全部结果（写检测日志用）

    if (allDomains.length === 0) {
        console.log("KV中没有域名数据，跳过定时检查。");
        if (env.DOMAIN_KV) {
            await env.DOMAIN_KV.put(LAST_CHECK_KEY, JSON.stringify({
                checkedAt: beijingDateTimeString(new Date()) + '（北京时间）',
                total: 0,
                results: [],
            }));
        }
        return expiringDomains;
    }

    const now = new Date();
    const todayUTC = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const notifyKey = 'NOTIFY_SENT:' + beijingDateString(now);

    // 读出今天已经通知过的域名
    let sentToday = [];
    if (env.DOMAIN_KV) {
        try {
            sentToday = (await env.DOMAIN_KV.get(notifyKey, { type: 'json' })) || [];
            if (!Array.isArray(sentToday)) sentToday = [];
        } catch (e) {
            sentToday = [];
        }
    }
    const newlySent = [];

    for (const domainInfo of allDomains) {
        const expirationUTC = Date.parse(domainInfo.expirationDate);
        if (isNaN(expirationUTC)) {
            console.warn(`跳过无效日期 (${domainInfo.domain}): ${domainInfo.expirationDate}`);
            checkResults.push({ domain: domainInfo.domain, status: 'unknown', daysRemaining: null });
            continue;
        }
        const timeDiff = expirationUTC - todayUTC;
        const daysRemaining = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
        const status = getDomainStatusByDays(daysRemaining, config.days);
        checkResults.push({ domain: domainInfo.domain, status, daysRemaining });

        // 只对进入各自提前通知天数的域名发送通知
        const notifyDays = getNotifyDays(domainInfo, config.days);
        if (daysRemaining > 0 && daysRemaining <= notifyDays) {
            const alreadySentToday = sentToday.includes(domainInfo.domain);
            let notified = false;
            if (!alreadySentToday) {
                const siteLine = (domainInfo.systemURL && domainInfo.systemURL !== '未知')
                    ? `\n🔗 官网: ${domainInfo.systemURL}` : '';
                const message = `<b>域名到期提醒</b>\n🌐 域名: <code>${domainInfo.domain}</code>\n⏰ 将在 <b>${daysRemaining} 天</b>后过期\n📅 过期日期: ${domainInfo.expirationDate}${siteLine}`;
                notified = await sendtgMessage(message, tg.tgid, tg.tgtoken);
                if (notified) {
                    newlySent.push(domainInfo.domain);
                    console.log(`已发送 ${domainInfo.domain} 的到期通知.`);
                } else {
                    console.log(`跳过 ${domainInfo.domain} 的通知：TG 未配置或发送失败。`);
                }
            } else {
                console.log(`跳过 ${domainInfo.domain} 的通知：今天已通知过。`);
            }
            expiringDomains.push({
                domain: domainInfo.domain,
                expirationDate: domainInfo.expirationDate,
                daysRemaining: daysRemaining,
                notifyDays: notifyDays,
                notified: notified,
                alreadySentToday: alreadySentToday,
                systemURL: domainInfo.systemURL || '',
                groups: domainInfo.groups || ''
            });
        }
    }

    // 写回当天已通知记录（48 小时过期，明天自动换新键）与检测日志
    if (env.DOMAIN_KV) {
        try {
            const updated = [...new Set([...sentToday, ...newlySent])];
            await env.DOMAIN_KV.put(notifyKey, JSON.stringify(updated), { expirationTtl: 48 * 3600 });
            await env.DOMAIN_KV.put(LAST_CHECK_KEY, JSON.stringify({
                checkedAt: beijingDateTimeString(now) + '（北京时间）',
                total: allDomains.length,
                results: checkResults,
            }));
        } catch (e) {
            console.error('写入通知去重记录或检测日志失败:', e.message);
        }
    }

    return expiringDomains;
}
