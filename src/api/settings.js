// src/api/settings.js
// 设置接口：修改访问密码、TG 通知配置（KV 覆盖）、发送测试通知。
// 全部走现有 auth Cookie 鉴权。GET 只返回脱敏后的状态，
// 绝不返回密码、密码哈希或 Bot Token。

import { getConfig, getAppSettings, setAppSettings, getTgConfig, sha256Hex, maskChatId, sendtgMessage } from '../utils';
import { isAuthenticated, buildAuthCookie } from '../_middleware';

function jsonResponse(obj, status = 200, extraHeaders = {}) {
    return new Response(JSON.stringify(obj), {
        status,
        headers: { 'Content-Type': 'application/json', ...extraHeaders },
    });
}

async function handleGet(env) {
    const config = getConfig(env);
    const settings = await getAppSettings(env);
    const tg = await getTgConfig(env);
    return jsonResponse({
        // 密码是否已在 KV 里改过（哈希存在即 true，不返回哈希本身）
        passwordChanged: Boolean(settings.passwordHash),
        // TG 是否已配置（KV 或环境变量任一有值）
        tgConfigured: Boolean(tg.tgid && tg.tgtoken),
        // Chat ID 只给打码后的后几位
        tgChatIdMasked: tg.tgid ? maskChatId(tg.tgid) : null,
        // TG 配置当前来自 KV 覆盖还是环境变量
        tgFromKV: tg.fromKV,
        // 默认通知天数（环境变量 DAYS，页面只读展示）
        days: config.days,
    });
}

async function handlePost(request, env) {
    let body;
    try {
        body = await request.json();
    } catch (e) {
        return jsonResponse({ error: '无效的 JSON 格式。' }, 400);
    }
    if (!body || typeof body !== 'object') {
        return jsonResponse({ error: '无效的请求体。' }, 400);
    }

    const result = { success: true };
    let newAuthCookie = null;

    // ---- (1) 发送测试通知 ----
    if (body.action === 'test') {
        const tg = await getTgConfig(env);
        if (!tg.tgid || !tg.tgtoken) {
            return jsonResponse({ success: false, error: 'TG 通知尚未配置：请先在下方填写 Chat ID 和 Bot Token（或在部署环境变量里配置 TGID / TGTOKEN）。' }, 400);
        }
        const now = new Date();
        const beijing = new Date(now.getTime() + 8 * 60 * 60 * 1000).toISOString().slice(0, 16).replace('T', ' ');
        const sent = await sendtgMessage(
            `<b>域名哨兵 · 测试通知</b>\n这是一条测试消息，说明 TG 通知通道是通的。\n🕐 发送时间（北京时间）：${beijing}`,
            tg.tgid, tg.tgtoken
        );
        if (!sent) {
            return jsonResponse({ success: false, error: '测试消息发送失败，请检查 Chat ID 和 Bot Token 是否正确。' }, 502);
        }
        return jsonResponse({ success: true, message: '测试通知已发送，请查看 Telegram。' });
    }

    // ---- (2) 修改访问密码 ----
    if (body.newPassword !== undefined || body.confirmPassword !== undefined) {
        const newPassword = String(body.newPassword || '');
        const confirmPassword = String(body.confirmPassword || '');
        if (!newPassword || !confirmPassword) {
            return jsonResponse({ error: '请填写新密码并再次确认。' }, 400);
        }
        if (newPassword !== confirmPassword) {
            return jsonResponse({ error: '两次输入的新密码不一致。' }, 400);
        }
        if (newPassword.length < 6 || newPassword.length > 64) {
            return jsonResponse({ error: '新密码长度需在 6 到 64 个字符之间。' }, 400);
        }
        const passwordHash = await sha256Hex(newPassword);
        await setAppSettings(env, { passwordHash });
        // 改密成功后重新下发 auth Cookie（Cookie 值就是新密码本身）
        newAuthCookie = buildAuthCookie(newPassword);
        result.passwordChanged = true;
        result.message = '访问密码已修改，环境变量 PASSWORD 仍可作为兜底登录。';
    }

    // ---- (3) TG 通知配置（KV 覆盖，优先于环境变量） ----
    if (body.tgChatId !== undefined || body.tgBotToken !== undefined) {
        const patch = {};
        if (body.tgChatId !== undefined) {
            const chatId = String(body.tgChatId || '').trim();
            if (chatId) patch.tgChatId = chatId;
        }
        if (body.tgBotToken !== undefined) {
            const token = String(body.tgBotToken || '').trim();
            // Token 留空表示保持原值，不清空
            if (token) patch.tgBotToken = token;
        }
        if (Object.keys(patch).length > 0) {
            await setAppSettings(env, patch);
            const tg = await getTgConfig(env);
            result.tgConfigured = Boolean(tg.tgid && tg.tgtoken);
            result.tgChatIdMasked = tg.tgid ? maskChatId(tg.tgid) : null;
            result.tgFromKV = tg.fromKV;
        } else if (body.tgChatId !== undefined || body.tgBotToken !== undefined) {
            return jsonResponse({ error: '请至少填写 Chat ID 或 Bot Token。' }, 400);
        }
    }

    if (Object.keys(result).length === 1) {
        // success 字段之外什么都没改
        return jsonResponse({ error: '没有可保存的设置内容。' }, 400);
    }

    const headers = newAuthCookie ? { 'Set-Cookie': newAuthCookie } : {};
    return jsonResponse(result, 200, headers);
}

export async function onRequest(context) {
    const { request, env } = context;

    // 设置接口必须登录；API 场景下返回 401 JSON 而不是跳登录页
    if (!(await isAuthenticated(request, env))) {
        return jsonResponse({ error: '未登录，请先登录。' }, 401);
    }

    try {
        if (request.method === 'GET') {
            return handleGet(env);
        }
        if (request.method === 'POST') {
            return handlePost(request, env);
        }
        return jsonResponse({ error: 'Method Not Allowed' }, 405);
    } catch (error) {
        console.error('Settings API Error:', error);
        return jsonResponse({ error: error.message }, 500);
    }
}
