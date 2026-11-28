// 首页按数组顺序展示，第一个项目使用大幅封面。截图路径相对于网站首页。
export const projects = [
  {
    id: 'park', title: '麦田萌宠乐园', titleLines: ['麦田', '萌宠乐园'], category: '园区小程序',
    summary: '在园区小程序里选门票、挑烧烤套餐，也能打开地块地图，按编号找一块想租的地。',
    cover: 'phones',
    images: [
      { src: 'media/park-home.webp', master: 'media/originals/park-home-source.jpg', srcset: 'media/previews/park-home-288.webp 288w, media/previews/park-home-320.webp 320w, media/previews/park-home-480.webp 480w, media/previews/park-home-720.webp 720w', label: '游客首页', caption: '购票、帐篷预定和园区活动，集中在游客首页。' },
      { src: 'media/park-tickets.webp', master: 'media/originals/park-tickets-source.webp', srcset: 'media/previews/park-tickets-288.webp 288w, media/previews/park-tickets-320.webp 320w, media/previews/park-tickets-390.webp 390w', label: '门票预订', caption: '游客可以对照票种和适用人群选票。图中票价与有效期来自本地演示版本。' },
      { src: 'media/park-barbecue.webp', srcset: 'media/previews/park-barbecue-480.webp 480w, media/previews/park-barbecue-720.webp 720w', label: '烧烤套餐', caption: '按用餐人数挑选套餐，选中的套餐和合计金额显示在底部。' },
      { src: 'media/park-land.webp', srcset: 'media/previews/park-land-480.webp 480w, media/previews/park-land-720.webp 720w', label: '土地租赁', caption: '租地地图标出了园区分区和每块地的编号，方便游客对照位置。' },
    ],
  },
  {
    id: 'disguise', title: '伪装者', category: 'Windows 桌面工具',
    summary: '排查 Claude 的网络环境时，Who Are You 和 Claude Cage 给了我灵感。我把代理出口、系统时区和浏览器界面语言放进同一扇窗口，方便对照改了哪些设置，再逐项恢复。',
    cover: 'workspace',
    images: [
      { src: 'media/disguise-before.webp', srcset: 'media/previews/disguise-before-480.webp 480w, media/previews/disguise-before-720.webp 720w, media/previews/disguise-before-1080.webp 1080w', label: '使用前', caption: '目标地区选为美国，五项检查中只有 WebRTC 通过。第三方检测显示两路出口在中国，Cloudflare 出口获取失败，IP 评分为 0。' },
      { src: 'media/disguise-after.webp', srcset: 'media/previews/disguise-after-480.webp 480w, media/previews/disguise-after-720.webp 720w, media/previews/disguise-after-1080.webp 1080w', label: '使用后', caption: '同样选择美国，五项检查全部通过。第三方检测显示三路出口都在美国，IP 评分为 100，安全检测列未检出 VPN、代理或 Tor。' },
      { src: 'media/disguise-session.webp', srcset: 'media/previews/disguise-session-480.webp 480w, media/previews/disguise-session-720.webp 720w, media/previews/disguise-session-1080.webp 1080w', label: '软件运行界面', caption: '主窗口并列显示启动前和本次设置。可以单独恢复一项，也可以用右下角的「全部恢复并退出」结束会话。' },
    ],
  },
  {
    id: 'almanac', title: '个人专属黄历', category: '桌面工具',
    summary: '按你的出生年月日和时辰排出八字，再对照当天的黄历，为你定制每日宜忌。点开一条建议，就能看到它参考了哪些命盘信息和黄历条目。',
    cover: 'workspace',
    images: [
      { src: 'media/almanac-workbench.webp', master: 'media/originals/almanac-workbench-source.webp', srcset: 'media/previews/almanac-workbench-480.webp 480w, media/previews/almanac-workbench-720.webp 720w, media/previews/almanac-workbench-1080.webp 1080w', label: '黄历与对话台', caption: '右侧是结合个人命盘生成的当天宜忌。点击「按我的命盘提问」，可以在对话台继续追问自己的安排。' },
      { src: 'media/almanac-month.webp', master: 'media/originals/almanac-month-source.webp', srcset: 'media/previews/almanac-month-480.webp 480w, media/previews/almanac-month-720.webp 720w, media/previews/almanac-month-1080.webp 1080w', label: '月历选日', caption: '在月历中点选日期，右侧随之展示对应的农历日期和黄历条目。' },
      { src: 'media/almanac-chart-skills.webp', master: 'media/originals/almanac-chart-skills-source.webp', srcset: 'media/previews/almanac-chart-skills-480.webp 480w, media/previews/almanac-chart-skills-720.webp 720w, media/previews/almanac-chart-skills-908.webp 908w', label: '个人排盘与技能', caption: '用虚构出生资料实际排出的四柱和紫微命宫。下方是技能库中已启用的八字排盘与紫微斗数。' },
    ],
  },
  {
    id: 'editor', title: '公众号排版器', category: '内容编辑',
    summary: '导入一篇原稿，在三栏工作台里调整结构、切换主题，再复制到公众号。',
    cover: 'workspace',
    images: [
      { src: 'media/editor-workbench.webp', master: 'media/originals/editor-workbench-source.webp', srcset: 'media/previews/editor-workbench-480.webp 480w, media/previews/editor-workbench-720.webp 720w, media/previews/editor-workbench-1080.webp 1080w', label: '三栏编辑', caption: '左侧整理文章结构，中间直接编辑，右侧调整选中段落的样式。' },
      { src: 'media/editor-theme.webp', master: 'media/originals/editor-theme-source.webp', srcset: 'media/previews/editor-theme-480.webp 480w, media/previews/editor-theme-720.webp 720w, media/previews/editor-theme-1080.webp 1080w', label: '主题对照', caption: '同一篇文章切换成「专业简约」主题，标题、引文和强调色一起变化。' },
      { src: 'media/editor-preview.webp', master: 'media/originals/editor-preview-source.webp', srcset: 'media/previews/editor-preview-315.webp 315w', label: '窄屏预览', caption: '公众号正文预览展示另一篇文章在手机宽度下的标题、引文和段落。' },
    ],
  },
  {
    id: 'supermew', title: '多模态 RAG 智能客服', category: 'AI 客服',
    summary: '从商品库和知识库查找答案，用图片和文字回复顾客。遇到需要人工处理的问题，客服可以接手当前对话。',
    cover: 'workspace',
    images: [
      { src: 'media/service-workbench.webp', srcset: 'media/previews/service-workbench-480.webp 480w, media/previews/service-workbench-720.webp 720w, media/previews/service-workbench-1080.webp 1080w', label: '客服工作台', caption: '顾客询问「潦草小马」时，AI 发回商品图片和规格。客服可以在同一个窗口接管对话。' },
      { src: 'media/service-catalog.webp', srcset: 'media/previews/service-catalog-480.webp 480w, media/previews/service-catalog-720.webp 720w, media/previews/service-catalog-1080.webp 1080w', label: '商品库', caption: '左侧列出已有商品，右侧可以录入名称、价格、库存、材质和图片。' },
      { src: 'media/service-library.webp', master: 'media/originals/service-library-source.webp', srcset: 'media/previews/service-library-480.webp 480w, media/previews/service-library-720.webp 720w, media/previews/service-library-1080.webp 1080w', label: '知识库', caption: '上传客服 FAQ 和商品资料后，可以查看每份文档拆成了多少个检索片段。' },
      { src: 'media/service-retrieval.webp', master: 'media/originals/service-retrieval-source.webp', srcset: 'media/previews/service-retrieval-480.webp 480w, media/previews/service-retrieval-720.webp 720w, media/previews/service-retrieval-1080.webp 1080w', label: '检索诊断', caption: '左侧展示文档如何拆分和建立索引，右侧展示关键词与语义检索的结果如何合并、排序。' },
    ],
  },
];

// 每条影像填写 title、poster、src。src 可为站内 MP4 路径或 HTTPS 视频直链。
export const videos = [];

// 填入用于公开联系的邮箱后，页首显示联系入口。
export const contactEmail = 'chenjiale031025@163.com';
