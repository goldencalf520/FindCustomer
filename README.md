# FindCustomer · 寻找客户平台

通过招聘、外包众包、二手交易等**多渠道数据源**发现潜在客源，按「潜客评分」智能排序，并支持线索跟进管理。

- 🔌 **可插拔数据源适配器**：每个平台一个 adapter，新增渠道无需改动核心。
- 🎯 **面向不同客户群体**：每个渠道标注其主要客户群体（需求方 / 招聘方 / 卖家 / 买家）。
- ⭐ **潜客评分**：基于意向关键词、预算、新鲜度等启发式打分，挖掘高价值线索。
- 🗄️ **Neon Postgres** + Drizzle ORM，一键部署 **Vercel**。

## 技术栈

| 层 | 选型 |
| --- | --- |
| 前端 / 全栈 | Next.js 14（App Router）+ TypeScript + Tailwind CSS |
| 数据库 | Neon（Serverless Postgres） |
| ORM | Drizzle ORM + `@neondatabase/serverless` |
| 部署 | Vercel（含定时同步 Cron） |

## 已内置的数据源（示例适配器）

| 渠道 | 类型 | 面向客户群体 |
| --- | --- | --- |
| 猪八戒 | 外包众包 | 发布外包需求的需求方（采购服务的潜在客户） |
| BOSS 直聘 | 招聘 | 发布职位的招聘方（招聘 / 人力服务的潜在客户） |
| 闲鱼 | 二手交易 | 二手商品的卖家与求购买家 |
| 小红书 | 线上平台 | 通过笔记/评论/私信咨询表达需求的内容获客客户 |
| 知乎 | 线上平台 | 在问答/评论中表达采购或合作需求的 B 端决策客户 |
| 地推/线下活动 | 地推/线下 | 在展会、沙龙、路演现场沟通、互加联系方式建立联系的客户 |

> 📈 **转化率**：看板按「已成交 / 该渠道线索数」统计**整体及各渠道转化率**，
> 用于衡量小红书、知乎等线上平台及地推渠道的获客成交效果。
> 当线索状态更新为「已成交」(converted) 时即计入转化。

## 加速转化：把陌生人更快变成客户

围绕「陌生人 → 客户」的转化漏斗，内置两个产品杠杆：

- ⏱ **首响计时 + 跟进节奏 (Speed-to-Lead & Cadence)**：按潜客评分分层设定首响时限
  （高潜 1h / 中潜 4h / 其余 24h），看板「今日跟进提醒」聚合**待首响**与**跟进逾期**线索；
  线索详情页可「标记已首响」并设置下次跟进时间，状态首次推进出「新线索」会自动记录首响时间。
- 💬 **话术 / 素材库 (Playbook)**：在 `/playbooks` 沉淀各渠道的破冰话术、引流钩子与成交案例，
  线索详情页按所属渠道推荐可一键复制的素材，降低触达门槛、快速建立信任。
  内置默认素材随构建自动初始化（`npm run db:seed` 或 `POST /api/setup` 亦可幂等写入）。

> ⚠️ **合规说明**：内置适配器返回的是 **示例 Mock 数据**，用于跑通完整流程与演示。
> 接入真实数据时，请在各 adapter 的 `fetch()` 扩展点中实现，并务必遵守各平台的
> 用户协议、robots 规则以及《个人信息保护法》(PIPL) 等法律法规——
> **不要抓取或存储用户的隐私敏感信息**。

## 项目结构

```
src/
├── app/                      # Next.js 页面与 API
│   ├── page.tsx              # 潜在客源看板（筛选 / 统计 / 排序）
│   ├── sources/page.tsx      # 数据源渠道一览
│   ├── leads/[id]/page.tsx   # 线索详情
│   └── api/
│       ├── setup/route.ts    # 一键建表 + 写入数据源元信息
│       ├── sync/route.ts     # 触发数据源同步
│       └── leads/[id]/route.ts # 更新线索状态
├── db/
│   ├── schema.ts             # Drizzle 表结构（sources / leads / sync_runs）
│   ├── client.ts             # Neon + Drizzle 客户端
│   ├── migrate.ts            # 幂等建表 SQL
│   ├── init.ts               # 一键初始化（建表 + 数据源 + 话术库）
│   ├── run-migrations.ts     # 构建期自动初始化入口
│   └── seed.ts               # 本地一键初始化脚本
└── lib/
    ├── sources/              # ★ 数据源适配器
    │   ├── types.ts          #   适配器接口定义
    │   ├── registry.ts       #   注册表（新增渠道在此登记）
    │   ├── zhubajie.ts boss.ts xianyu.ts
    ├── ingest.ts             # 抓取 → 评分 → 去重入库
    ├── score.ts              # 潜客评分算法
    └── queries.ts            # 看板查询
```

## 本地开发

```bash
# 1. 安装依赖
npm install

# 2. 配置环境变量
cp .env.example .env.local
#    填入 Neon 的 DATABASE_URL，并设置一个 SYNC_SECRET

# 3. 建表 + 抓取示例线索
npm run db:seed

# 4. 启动
npm run dev          # 打开 http://localhost:3000
```

也可用 `npm run db:push` 通过 drizzle-kit 同步表结构。

## 部署到 Vercel

1. 在 [neon.tech](https://neon.tech) 创建数据库，复制连接串。
2. 将仓库导入 Vercel，在 **Settings → Environment Variables** 配置：
   - `DATABASE_URL`：Neon 连接串
   - `SYNC_SECRET`：自定义随机字符串（保护写接口）
   - `CRON_SECRET`：建议与 `SYNC_SECRET` 设为相同值（供 Vercel Cron 鉴权）
3. 构建时自动初始化（**无需手动操作**）：
   `npm run build` 会先执行 `tsx src/db/run-migrations.ts`，幂等地完成
   建表 / 迁移、写入数据源元信息与内置话术库。
   前提是 `DATABASE_URL` 在 **Build 环境**中也可用（Vercel 默认读取同名的项目环境变量）。
   即使构建期读不到数据库、跳过了初始化，**首次访问任意页面时也会自动补齐**
   数据源与内置话术库（运行时兜底，同样幂等）。
   若需手动重建或补跑，仍可调用：
   ```bash
   curl -X POST https://<your-app>.vercel.app/api/setup \
     -H "Authorization: Bearer <SYNC_SECRET>"
   curl -X POST https://<your-app>.vercel.app/api/sync \
     -H "Authorization: Bearer <SYNC_SECRET>"
   ```
   或直接在看板点击「立即同步数据源」。
4. `vercel.json` 已配置每天自动同步一次。

## 新增一个数据源（渠道）

1. 在 `src/lib/sources/` 下新建 `myplatform.ts`，实现 `SourceAdapter`：
   ```ts
   export const myAdapter: SourceAdapter = {
     key: "myplatform",
     name: "我的平台",
     type: "outsourcing",
     segment: "面向的客户群体描述",
     description: "渠道说明",
     async fetch(options) {
       // 在此实现合规的数据获取，返回标准化的 RawLead[]
       return [];
     },
   };
   ```
2. 在 `src/lib/sources/registry.ts` 的 `adapters` 数组中登记。
3. 触发 `/api/sync` 即可。评分、去重、入库、看板展示全部自动完成。

## API

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/setup` | 建表 + 写入数据源元信息（需鉴权） |
| POST/GET | `/api/sync` | 同步全部或指定数据源 `?source=zhubajie`（需鉴权） |
| PATCH | `/api/leads/:id` | 更新线索状态 `{ "status": "contacted" }` |

鉴权方式：请求头 `Authorization: Bearer <SYNC_SECRET>`，或 `?token=<SYNC_SECRET>`。
