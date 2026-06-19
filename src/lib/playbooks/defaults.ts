import type { NewPlaybook } from "@/db/schema";

/**
 * 内置话术 / 素材库默认内容。
 * 通过 slug 幂等写入（见 syncPlaybooksMeta），可在 /playbooks 页面增删自定义素材。
 *
 * type：script（破冰/跟进话术） | case（客户案例） | hook（引流钩子/诱饵）
 * sourceKey 为空表示通用素材，对所有渠道可见。
 */
export const DEFAULT_PLAYBOOKS: NewPlaybook[] = [
  // ── 通用 ────────────────────────────────────────────────
  {
    slug: "general-script-open",
    sourceKey: null,
    type: "script",
    title: "首次破冰话术（通用）",
    content:
      "您好，我看到您正在关注「{需求}」相关的事情。我们专门做{你的服务}，最近刚帮一位类似情况的客户解决了{具体结果}。方便的话，我先免费帮您梳理一下思路，您看是今天还是明天沟通更合适？",
  },
  {
    slug: "general-hook-diagnose",
    sourceKey: null,
    type: "hook",
    title: "免费诊断钩子",
    content:
      "我们可以先做一次免费的「{领域}诊断」：30 分钟内帮您理清当前 3 个最关键的问题，并给出可落地的改进建议，无需付费、不绑定合作。需要的话我把诊断清单先发您？",
  },
  {
    slug: "general-case-template",
    sourceKey: null,
    type: "case",
    title: "客户成交案例模板",
    content:
      "【背景】客户是{行业/规模}，遇到{痛点}。\n【方案】我们用{方法}，分{阶段}推进。\n【结果】{量化结果，如成本降低 30% / 2 周上线}。\n【一句话】同样的打法可以复制到您这边。",
  },

  // ── 小红书 ──────────────────────────────────────────────
  {
    slug: "xhs-script-dm",
    sourceKey: "xiaohongshu",
    type: "script",
    title: "小红书私信开场",
    content:
      "看到您在笔记里问到{话题}～ 这块我们正好踩过坑也帮人做成过，给您整理了一份避坑笔记（图文版）。直接发您可以吗？不打扰的话也欢迎看看我主页的真实案例 🙌",
  },
  {
    slug: "xhs-hook-checklist",
    sourceKey: "xiaohongshu",
    type: "hook",
    title: "小红书引流钩子（清单/模板）",
    content:
      "评论区或私信统一引导：「想要这份《{主题}避坑清单 / 模板》的，扣 1 或私信『清单』，我整理好发你～」用低门槛的资料把公域流量沉淀到私信/微信。",
  },

  // ── 知乎 ────────────────────────────────────────────────
  {
    slug: "zhihu-script-reply",
    sourceKey: "zhihu",
    type: "script",
    title: "知乎专业回复话术",
    content:
      "先正面回答提问者的问题（给干货、建立专业信任），结尾再轻触达：「如果想针对你的具体情况展开，我手里有一份{资料}，可以私信我发你。」专业内容先行，转化在后。",
  },

  // ── 地推 / 线下 ─────────────────────────────────────────
  {
    slug: "dipu-script-wechat",
    sourceKey: "dipu",
    type: "script",
    title: "地推现场加微信话术",
    content:
      "（现场）「您这个需求挺典型的，我手机里有个类似案例，加个微信我直接发您看看？」——先给价值再要联系方式，通过率远高于『方便加个微信吗』。",
  },
  {
    slug: "dipu-script-followup",
    sourceKey: "dipu",
    type: "script",
    title: "活动后首条微信跟进",
    content:
      "「{姓名}您好，我是今天在{活动}和您聊{话题}的{你}。这是我们之前做的{案例}，您可以先看看。您说的{对方需求}我回去想了下，有 2 个思路，明天方便的话语音 10 分钟和您对一下？」",
  },

  // ── BOSS 直聘 ───────────────────────────────────────────
  {
    slug: "boss-script-open",
    sourceKey: "boss",
    type: "script",
    title: "BOSS 直聘开场话术",
    content:
      "「您好，看到贵司在招{岗位}，说明在{业务方向}上正在扩张。我们正好提供{相关服务}，可以帮您在招人之外多一个更快见效的选择，方便简单聊两句吗？」",
  },
];
