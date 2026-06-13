import { localAuth, type LocalUser } from '@/db/localAuth';
import { LocalStorageManager, type UserData, type UserStorageRecord } from '@/services/localStorageManager';
import type { Item, ItemType } from '@/types/types';

const DEMO_USERNAME = 'ai_demo';
const DEMO_PASSWORD = 'Demo123456';
const DEMO_EMAIL = 'demo@ai-info.local';
const DEMO_USER_ID = 'demo-ai-info-user';

function isoWithOffset(days: number, hours = 9, minutes = 0): string {
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

function createDemoItem(
  id: string,
  type: ItemType,
  title: string,
  description: string,
  options: Partial<Item> = {}
): Item {
  const createdAt = options.created_at || isoWithOffset(-1, 10);

  return {
    id,
    user_id: DEMO_USER_ID,
    raw_text: options.raw_text || description,
    type,
    title,
    description,
    due_date: null,
    priority: 'medium',
    status: 'pending',
    tags: [],
    entities: {},
    created_at: createdAt,
    updated_at: options.updated_at || createdAt,
    archived_at: null,
    url: null,
    url_title: null,
    url_summary: null,
    url_thumbnail: null,
    url_fetched_at: null,
    has_conflict: false,
    start_time: null,
    end_time: null,
    recurrence_rule: null,
    recurrence_end_date: null,
    master_item_id: null,
    is_master: false,
    ...options,
  };
}

function buildDemoItems(): Item[] {
  return [
    createDemoItem(
      'demo-task-market-report',
      'task',
      '整理本周行业情报简报',
      '汇总 AI 搜索、企业知识库、智能办公三个方向的重点动态，形成 5 页以内简报。',
      {
        due_date: isoWithOffset(1, 18),
        priority: 'high',
        status: 'in-progress',
        tags: ['待办清单', '行业情报', '周报'],
        entities: { owner: '产品组', deliverable: '周五简报' },
      }
    ),
    createDemoItem(
      'demo-task-customer-interviews',
      'task',
      '跟进 6 位试用客户反馈',
      '围绕信息录入、自动分类、链接沉淀三个体验点整理反馈，并标注高频痛点。',
      {
        due_date: isoWithOffset(2, 17, 30),
        priority: 'high',
        tags: ['客户访谈', '增长', '待办清单'],
        entities: { count: 6, channel: '企业微信' },
      }
    ),
    createDemoItem(
      'demo-task-clean-inbox',
      'task',
      '清理收件箱中的未分类资料',
      '把临时记录拆分成任务、笔记和链接，避免重要事项沉没。',
      {
        due_date: isoWithOffset(0, 20),
        priority: 'medium',
        tags: ['收件箱', '整理', '效率'],
      }
    ),
    createDemoItem(
      'demo-event-roadmap-review',
      'event',
      'AI 信息管理平台路线图评审',
      '确认信息采集、任务追踪、智能报告、链接库四个模块的下阶段优先级。',
      {
        due_date: isoWithOffset(1, 15),
        start_time: isoWithOffset(1, 15),
        end_time: isoWithOffset(1, 16),
        priority: 'high',
        tags: ['会议', '产品规划', '路线图'],
        entities: { location: '线上会议', attendees: ['产品', '研发', '运营'] },
      }
    ),
    createDemoItem(
      'demo-event-weekly-sync',
      'event',
      '知识库运营周会',
      '同步新增资料质量、标签使用情况和自动报告覆盖率。',
      {
        due_date: isoWithOffset(3, 10),
        start_time: isoWithOffset(3, 10),
        end_time: isoWithOffset(3, 11),
        tags: ['会议', '知识库', '运营'],
      }
    ),
    createDemoItem(
      'demo-note-ai-governance',
      'note',
      '企业 AI 信息治理观察',
      '信息管理平台不能只做“存储”，还要提供来源、时效、责任人和下一步动作。对企业用户来说，可信和可追踪比单纯生成内容更重要。',
      {
        priority: 'medium',
        status: 'completed',
        tags: ['笔记', 'AI治理', '企业知识库'],
        entities: {
          insight: '可信来源和动作闭环是企业 AI 信息管理的核心',
          source: '内部讨论',
        },
      }
    ),
    createDemoItem(
      'demo-note-meeting-summary',
      'note',
      '客户访谈纪要：市场团队的信息流痛点',
      '用户每天会接收大量链接、群聊截图和会议结论，但缺少统一入口。最期待的能力是“随手扔进来，系统自动归类并提醒下一步”。',
      {
        tags: ['笔记', '客户访谈', '需求洞察'],
        entities: { persona: '市场负责人', painPoints: ['碎片化', '重复整理', '遗漏跟进'] },
      }
    ),
    createDemoItem(
      'demo-note-writing-ideas',
      'note',
      '博客选题池：从信息过载到行动清单',
      '可写三个角度：1. 为什么团队需要统一信息入口；2. AI 如何把资料变成任务；3. 链接库如何沉淀长期资产。',
      {
        tags: ['笔记', '内容创作', '博客'],
      }
    ),
    createDemoItem(
      'demo-data-competitor-matrix',
      'data',
      '竞品能力矩阵草稿',
      '从自动分类、链接摘要、智能报告、团队协作、数据导出五个维度对比主流知识管理工具。',
      {
        priority: 'high',
        status: 'in-progress',
        tags: ['资料', '竞品分析', '产品策略'],
        entities: { columns: ['自动分类', '链接摘要', '智能报告', '团队协作', '数据导出'] },
      }
    ),
    createDemoItem(
      'demo-url-openai-enterprise',
      'url',
      'OpenAI 企业 AI 应用资料',
      '收集企业 AI 平台、智能助手和知识管理相关案例，用于后续方案设计参考。',
      {
        url: 'https://openai.com/business/',
        url_title: 'OpenAI for Business',
        url_summary: '企业级 AI 平台能力、治理和业务场景资料。',
        url_fetched_at: isoWithOffset(-2, 11),
        tags: ['链接库', 'AI平台', '企业应用'],
      }
    ),
    createDemoItem(
      'demo-url-mckinsey-ai',
      'url',
      '生成式 AI 生产力研究',
      '关于知识工作、组织流程和生产力提升的研究材料，适合用于报告引用。',
      {
        url: 'https://www.mckinsey.com/capabilities/quantumblack/our-insights',
        url_title: 'McKinsey AI insights',
        url_summary: '生成式 AI 对业务流程、知识工作和组织效率影响的洞察集合。',
        url_fetched_at: isoWithOffset(-3, 16),
        tags: ['链接库', '研究报告', '生产力'],
      }
    ),
    createDemoItem(
      'demo-url-product-led',
      'url',
      '产品驱动增长资料库',
      '整理 onboarding、激活指标、留存分析相关资料，辅助设计演示账户体验。',
      {
        url: 'https://www.productled.org/',
        url_title: 'ProductLed',
        url_summary: '产品驱动增长、用户激活和产品体验优化相关资源。',
        url_fetched_at: isoWithOffset(-4, 9),
        tags: ['链接库', '增长', '产品体验'],
      }
    ),
    createDemoItem(
      'demo-collection-daily-report',
      'collection',
      '今日工作日报',
      '演示账户的日报清单，展示集合卡片和子任务能力。',
      {
        collection_type: '日报',
        tags: ['日报', '工作复盘', '集合'],
        sub_items: [
          { id: 'sub-1', text: '完成品牌文案统一替换', status: 'done' },
          { id: 'sub-2', text: '补充演示账户的任务和笔记数据', status: 'done' },
          { id: 'sub-3', text: '检查链接库卡片展示效果', status: 'pending' },
          { id: 'sub-4', text: '生成本周产品演示讲稿', status: 'pending' },
        ],
      }
    ),
    createDemoItem(
      'demo-collection-launch-checklist',
      'collection',
      '上线前检查清单',
      '覆盖体验、内容、安全和数据备份的上线前核对项。',
      {
        collection_type: '上线清单',
        priority: 'high',
        tags: ['上线', '待办清单', '集合'],
        sub_items: [
          { id: 'sub-1', text: '检查首页各标签页是否有内容', status: 'done' },
          { id: 'sub-2', text: '确认默认 API 调用链路正常', status: 'pending' },
          { id: 'sub-3', text: '准备 3 个典型用户故事', status: 'pending' },
          { id: 'sub-4', text: '导出一份演示数据备份', status: 'pending' },
        ],
      }
    ),
  ];
}

export async function seedDemoAccount(): Promise<void> {
  const users = await LocalStorageManager.getAllUsers();
  const existingUser = users.find((user) => user.username === DEMO_USERNAME);
  const createdAt = existingUser?.createdAt || isoWithOffset(-14, 9);
  const demoUser: UserStorageRecord = {
    id: existingUser?.id || DEMO_USER_ID,
    username: DEMO_USERNAME,
    email: DEMO_EMAIL,
    phone: '13800000000',
    passwordHash: existingUser?.passwordHash || LocalStorageManager.hashPassword(DEMO_PASSWORD),
    role: 'user',
    createdAt,
    lastLoginAt: new Date().toISOString(),
  };

  const nextUsers = users.filter((user) => user.username !== DEMO_USERNAME && user.id !== DEMO_USER_ID);
  nextUsers.push(demoUser);
  await LocalStorageManager.saveUsers(nextUsers);

  const demoData: UserData = {
    items: buildDemoItems().map((item) => ({ ...item, user_id: demoUser.id })),
    profile: {
      id: demoUser.id,
      phone: demoUser.phone,
      email: demoUser.email,
      role: 'user',
      created_at: demoUser.createdAt,
    },
    settings: {
      theme: 'light',
      language: 'zh-CN',
      notifications: true,
      archiveCategories: ['产品策略', '客户访谈', '研究报告'],
    },
    lastModified: new Date().toISOString(),
  };

  await LocalStorageManager.saveUserData(demoUser.id, demoData);

  if (!LocalStorageManager.getCurrentUserId()) {
    const localUser: LocalUser = {
      id: demoUser.id,
      username: demoUser.username,
      phone: demoUser.phone,
      email: demoUser.email,
      role: 'user',
      created_at: demoUser.createdAt,
    };
    LocalStorageManager.setCurrentUser(localUser);
    localAuth.setCurrentUser(localUser);
  }
}
