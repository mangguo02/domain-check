# API 接口

## BASE_URL

```
https://your-domain-check.workers.dev
```

## GET api/config —— 获取项目全局配置

- 请求示例（无需鉴权）

```bash
curl -X GET https://your-domain-check.workers.dev/api/config
```

- 返回示例

```json
{
  "siteName": "域名到期监控",
  "siteIcon": "https://pan.811520.xyz/icon/domain-check.png",
  "bgimgURL": "https://pan.811520.xyz/icon/bg_light.webp",
  "githubURL": "https://github.com/mangguo02/domain-check",
  "blogURL": "",
  "blogName": "",
  "days": 30
}
```

## GET 或 POST /cron —— 手动检查域名到期情况

- 请求示例（无需鉴权）

```
curl -X GET https://your-domain-check.workers.dev/cron
# 或
curl -X POST https://your-domain-check.workers.dev/cron
```

- 通知规则：每个域名按自己的 `notifyDays`（未设置时用全局 `DAYS`，默认 30 天）判断是否进入通知窗口；进入窗口后每天只通知一次（KV 键 `NOTIFY_SENT:YYYY-MM-DD`，北京时间日期，当天已通知过的不再重复发）。定时任务每天跑两次（北京时间 9:00、21:00），去重后不会重复推送。通知消息里不含证书信息。

- 返回示例

```json
{
  "success": true,
  "message": "已找到 2 个即将到期的域名，其中 2 个已发送 Telegram 通知。",
  "expiringCount": 2,
  "notifiedCount": 2,
  "skippedCount": 0,
  "domains": [
    {
      "domain": "example1.com",
      "expirationDate": "2026-12-19",
      "daysRemaining": 15,
      "notifyDays": 30,
      "notified": true,
      "alreadySentToday": false,
      "systemURL": "https://example.com",
      "groups": "主要"
    }
  ]
}
```

## GET /api/check-log —— 最近一次检测记录

- 请求示例（需要鉴权）

```bash
curl -X GET https://your-domain-check.workers.dev/api/check-log \
     -H "Cookie: auth=<PASSWORD>"
```

- 返回示例

```json
{
  "checkedAt": "2026-12-03 09:00（北京时间）",
  "total": 3,
  "results": [
    { "domain": "example1.com", "status": "ok", "daysRemaining": 255 },
    { "domain": "example2.com", "status": "warn", "daysRemaining": 15 },
    { "domain": "example3.com", "status": "bad", "daysRemaining": -4 }
  ]
}
```

`status` 只按域名到期判断：`ok` 正常、`warn` 将到期（全局 `DAYS` 天内）、`bad` 已到期。还没有检测记录时返回 `{"checkedAt": null, "total": 0, "results": []}`。

## GET /api/domains —— 获取所有域名列表

- 请求示例（需要鉴权）

```bash
curl -X GET https://your-domain-check.workers.dev/api/domains \
     -H "Cookie: auth=<PASSWORD>"
```

- 返回示例

```json
[
  {
    "domain": "site-a.com",
    "registrationDate": "2022-10-01",
    "expirationDate": "2025-10-01",
    "system": "Cloudflare",
    "systemURL": "https://cloudflare.com",
    "registerAccount": "admin@site-a.com",
    "groups": "主要",
    "renewalPeriod": 1,
    "renewalUnit": "year",
    "remark": "主站域名",
    "notifyDays": 30
  }
]
```

字段说明：

- `groups`：单个分组名（旧的逗号分隔数据读到时取第一个；空字符串表示未分组）。
- `renewalPeriod` / `renewalUnit`：续期周期数值与单位（`year` / `month`），与注册 / 到期时间自动关联。
- `remark`：备注说明，最长 200 字。
- `notifyDays`：该域名单独的提前通知天数，0–365；不填则用全局 `DAYS`。
- `system`：注册商名称。前端不再提供输入框也不展示；编辑时不传该键则保留已存值。
- `systemURL`：注册官网地址，卡片上可点跳转。

## POST /api/domains —— 添加或编辑域名

- 请求示例（需要鉴权）

```bash
curl -X POST https://your-domain-check.workers.dev/api/domains \
     -H "Content-Type: application/json" \
     -H "Cookie: auth=<PASSWORD>" \
     -d '{
            "domain": "new-domain.com",
            "registrationDate": "2023-08-08",
            "expirationDate": "2026-08-08",
            "renewalPeriod": 3,
            "renewalUnit": "year",
            "systemURL": "https://dash.cloudflare.com",
            "registerAccount": "contact@new-domain.com",
            "groups": "新购",
            "remark": "主站域名",
            "notifyDays": 30
          }'
```

- 编辑时用 `originalDomain` 指明原域名（改域名时必填）；不传 `system` 键则保留已存的注册商字段。
- 一级域名留空注册 / 到期时间时自动走 WHOIS 查询填充；查询失败则返回 422。
- 注册时间与到期时间为必填项（编辑时留空则沿用已存值），注册商名称不再必填。
- 返回示例

```json
{"success": true, "domain": "example.com"}
```

## PUT /api/domains —— 批量更新域名列表（用于分组改名 / 删除分组、通知设置批量保存、导入）

- 请求示例

```bash
curl -X PUT https://your-domain-check.workers.dev/api/domains \
     -H "Content-Type": "application/json" \
     -H "Cookie: auth=<PASSWORD>" \
     -d '[
            { "domain": "site-a.com", "expirationDate": "2025-10-01", "groups": "主要" },
            { "domain": "site-c-new.net", "expirationDate": "2026-08-08", "groups": "次要" }
         ]'
```

- 每条记录会做规范化：分组只取第一个、 `notifyDays` 限制在 0–365、`remark` 最长 200 字。

- 返回示例

```json
{"success": true, "count": 2}
```

## DELETE /api/domains —— 删除域名

- 请求示例：删除单个域名

```bash
curl -X DELETE https://your-domain-check.workers.dev/api/domains \
     -H "Content-Type: application/json" \
     -H "Cookie: auth=<PASSWORD>" \
     -d '{ "domain": "domain-to-delete.com" }'
```

- 返回示例：删除单个域名

```json
{"success": true, "message": "域名 domain-to-delete.com 已删除。"}
```

- 请求示例：删除多个域名

```bash
curl -X DELETE https://your-domain-check.workers.dev/api/domains \
     -H "Content-Type: application/json" \
     -H "Cookie: auth=<PASSWORD>" \
     -d '["domain-to-delete-1.com", "domain-to-delete-2.net", "domain-to-delete-3.io"]'
```

- 返回示例：删除多个域名

```json
{
  "success": true,
  "message": "成功删除 2 个域名。",
  "deletedCount": 2
}
```

## GET /api/settings —— 读取设置状态（脱敏）

- 请求示例（需要鉴权）

```bash
curl -X GET https://your-domain-check.workers.dev/api/settings \
     -H "Cookie: auth=<PASSWORD>"
```

- 返回示例

```json
{
  "passwordChanged": false,
  "tgConfigured": true,
  "tgChatIdMasked": "****6789",
  "tgFromKV": true,
  "days": 30
}
```

只返回是否已配置、Chat ID 打码后几位、默认通知天数；**绝不返回密码、密码哈希或 Bot Token**。

## POST /api/settings —— 修改访问密码 / TG 配置 / 发送测试通知

- 请求示例（需要鉴权）

```bash
# 修改访问密码（新密码只存 SHA-256 哈希到 KV，环境变量 PASSWORD 仍可登录兜底；
# 成功后服务端重新下发 auth Cookie）
curl -X POST https://your-domain-check.workers.dev/api/settings \
     -H "Content-Type: application/json" \
     -H "Cookie: auth=<PASSWORD>" \
     -d '{"newPassword": "new-pass-123", "confirmPassword": "new-pass-123"}'

# 保存 TG 配置（KV 覆盖，优先于环境变量；Token 留空表示保持原值）
curl -X POST https://your-domain-check.workers.dev/api/settings \
     -H "Content-Type: application/json" \
     -H "Cookie: auth=<PASSWORD>" \
     -d '{"tgChatId": "123456789", "tgBotToken": "<BOT_TOKEN>"}'

# 发送测试通知（用当前生效的 TG 配置真实发一条消息）
curl -X POST https://your-domain-check.workers.dev/api/settings \
     -H "Content-Type: application/json" \
     -H "Cookie: auth=<PASSWORD>" \
     -d '{"action": "test"}'
```

- 返回示例

```json
{"success": true, "passwordChanged": true, "message": "访问密码已修改，环境变量 PASSWORD 仍可作为兜底登录。"}
```

```json
{"success": true, "tgConfigured": true, "tgChatIdMasked": "****6789", "tgFromKV": true}
```

```json
{"success": true, "message": "测试通知已发送，请查看 Telegram。"}
```
