# 域名到期监控系统

基于 Cloudflare Worker 和 Worker KV 构建的域名到期监控仪表盘：自动 WHOIS 查询、分组管理、按域名自定义提前通知天数、到期提醒每天只推一次。

> 本仓库由 [yutian81/domain-check](https://github.com/yutian81/domain-check) 改造而来（MIT 协议，原版权行保留在 LICENSE 中）。当前界面为**方案 1 松石专业**：深青左栏导航 + 九宫格 / 列表可切换，另有雾蓝暗色、暖纸极简、紫夜暗色三套配色可在设置里切换。

## 界面

- **左栏导航**：监控总览、即将到期（30 天内到期）、通知设置、检测日志、设置；左栏固定不动，底部「项目地址」点 GitHub 图标跳转本仓库。
- **统计卡**：总览、正常、将到期、已到期，名称和数字在同一行；点一张卡只看对应状态的域名，点总览看全部。「正常」只算严格正常的域名。
- **分组**：分组栏最左是「分组管理」，可新建 / 改名 / 删除分组；删掉的分组里的域名回到「未分组」，不会被删掉。每个域名只属于一个分组。
- **卡片**：分组在左上角，编辑在右上角；域名后面紧跟状态；注册官网地址可点跳转；备注照常展示；注册时间与到期时间在下方（到期时间只显示日期）；下面是使用进度条（百分比、「已使用 X 天 | 剩余 Y 天」，按注册到到期计算）；最下面一行是「续期周期 3 年 · 通知时间 30 天」。
- **编辑**：点卡片右上角「编辑」，在按钮右下方弹出编辑层，可改域名名称、注册时间、续期周期、到期时间、到期前提前通知天数、注册官网地址、分组（可选已有分组或新建分组）和备注说明。注册时间 + 续期周期会自动算出到期时间，改到期时间也会反算续期周期。续期周期两个框与注册 / 到期两个框对齐。不显示注册商，也没有注册商输入框（一级域名保存时仍可用 WHOIS 自动填充）。编辑已有域名时底部有「删除此域名」，点一次变红确认、再点一次才删除；新增域名时不显示。
- **九宫格 / 列表切换**：两种视图共用同一份数据，切换不丢失筛选、搜索与编辑状态。
- **搜索**：按域名、分组、备注模糊搜索。
- **不分页**：卡片列表滚动展示，域名多了直接往下滚。

## 功能特性

- ✅ **域名管理**：支持一级和二级域名的添加、编辑、删除
- 🔍 **WHOIS 自动查询**：一级域名留空注册 / 到期时间时自动获取
- 📊 **可视化仪表盘**：域名状态概览、进度条、分组展示
- 🔐 **密码保护**：单共享访问密码，可在设置里修改
- 💾 **KV 存储**：使用 Cloudflare Workers KV 持久化数据
- 💾 **数据备份**：设置面板里可导出 / 导入全部域名数据（JSON）
- 📱 **Telegram 通知**：定时检查并推送即将到期提醒
- 🎨 **配色切换**：松石专业（默认）、雾蓝暗色、暖纸极简、紫夜暗色，立即生效，刷新后保持

## 通知规则

- 每个域名有自己的**提前通知天数**（编辑表单里的「到期前提前通知（天）」，0–365；留空则用全局默认天数，即环境变量 `DAYS`，默认 30 天）。
- 进入提前通知天数后，**每天只通知一次**：当天已通知过的域名不再重复发。定时任务每天跑两次（北京时间 9:00、21:00），去重后第二次不会重复推送。
- 状态只按域名到期判断：已到期（到期日已过）、将到期（30 天内到期，取全局 `DAYS`）、正常。证书剩余天数已取消，不参与判断，通知里也不出现证书信息。
- 左栏「通知设置」可逐个改每域名通知天数；「检测日志」列最近一次检测时每个域名的状态与剩余天数。

## 设置面板（左栏「设置」）

- **配色设置**：4 套配色，点一下立即生效，存在浏览器 localStorage，刷新后保持。
- **修改访问密码**：本站只有一位管理员、一个共享访问密码，没有多用户账号体系。新密码只存 SHA-256 哈希到 KV（键 `APP_SETTINGS`），永不回显。改密后新密码立即生效；部署环境变量里的 `PASSWORD` 永远可以登录，作为兜底，防止改密后把自己锁在外面。
- **TG 通知设置**：部署环境变量里的 `TGID` / `TGTOKEN` 是部署时定好的，页面改不了；这里填的是 KV 里的覆盖值，填了就优先用这里的，留空则回退到环境变量。Bot Token 只保存不回显；设置接口只返回是否已配置和打码后的 Chat ID。面板里有「发送测试通知」按钮，会真实发一条测试消息到 Telegram。
- **数据管理**：导出 / 导入全部域名数据（JSON）。导入会替换全部现有数据，请先导出备份。

## 部署平台：Cloudflare Workers

### 前置条件

- 在 [Cloudflare](https://dash.cloudflare.com) 创建一个 KV 空间，名称随意，例如：`DOMAIN_KV`
- 修改 `wrangler.toml` 文件，绑定 KV 空间和设置定时通知

```toml
name = "domain-check"
main = "src/index.js"
compatibility_date = "2025-11-17"
keep_vars = true

# KV 命名空间绑定 (必须)
[[kv_namespaces]]
binding = "DOMAIN_KV"
id = "9ad4156eb5ab4317be82043c7ec0b438" # 替换成你实际的 KV ID

# Cron Triggers 定时任务
[triggers]
crons = ["0 1,13 * * *"] # 北京时间 9:00 和 21:00
```

### 部署方法

- 打开 Cloudflare 的 Workers and Pages
- `创建应用程序` —— 选择 `workers` —— 选择 `导入存储库`
- 链接 GitHub 账户，选择本项目，点击 `开始设置`
- 填写项目名称，其他保持默认，点击 `创建和部署`
- 添加变量 `PASSWORD`，设置自己的访问密码，默认密码为 `123123`
- 访问你的 Workers 默认地址，输入登录密码，进入管理页面

### 环境变量

| 变量名 | 说明 | 默认值/示例值 | 必填 |
|--------|------|--------|------|
| `PASSWORD` | 访问密码 | `123123` | ✔️ |
| `WHOIS_API_URL` | WHOIS API 地址 | `https://your-whois-api.example.com/api/` | ❌ |
| `WHOIS_API_KEY` | WHOIS API 密钥 | `abc123` | ❌ |
| `TGID` | Telegram Chat ID | - | ❌ |
| `TGTOKEN` | Telegram Bot Token | - | ❌ |
| `DAYS` | 到期提醒默认天数 | `30` | ❌ |
| `SITENAME` | 网站名称 | `域名到期监控` | ❌ |
| `ICON` | 网站图标 | `https://example.com/icon.png` | ❌ |
| `BGIMG` | 背景图片 | `https://example.com/bg.png` | ❌ |
| `GITHUB_URL` | GitHub 链接 | `https://github.com/mangguo02/domain-check` | ❌ |
| `BLOG_URL` | 博客链接（留空则不显示） | - | ❌ |
| `BLOG_NAME` | 博客名称 | - | ❌ |

### Whois API 部署方法

> 此步骤为可选，仅支持一级域名的信息查询

`WHOIS_API_URL` 和 `WHOIS_API_KEY` 可通过部署 [whois.js](https://github.com/mangguo02/domain-check/blob/main/whois.js) 代码获得（Worker 部署）

- 部署平台：CF Workers
- 环境变量 `WHOIS_API_KEY`：自行设置，调用 API 需要用到，如：abcabc
- 环境变量 CACHE_HOURS：缓存时间（单位：小时），默认为 24 小时，不用修改
- 绑定域名（因为 Worker 被墙，建议绑定域名）
- 得到 API 接口地址：`WHOIS_API_URL` = `https://<Worker 项目地址>/api/`（末尾的 `/` 必须保留）

## 本项目 API 接口

https://github.com/mangguo02/domain-check/blob/main/API.md

## 安全建议

⚠️ **重要提示**：

1. 使用强密码并定期更换
2. 定期备份 KV 数据
3. 限制 API 访问频率

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 相关链接

- [Cloudflare Workers 文档](https://developers.cloudflare.com/workers/)
- [Workers KV 文档](https://developers.cloudflare.com/workers/runtime-apis/kv/)
- [Wrangler 文档](https://developers.cloudflare.com/workers/wrangler/)
