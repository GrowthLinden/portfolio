// 首页按数组顺序展示，第一个项目使用大幅封面。截图路径相对于网站首页。
export const projects = [
  {
    id: 'park', title: '麦田萌宠乐园', titleLines: ['麦田', '萌宠乐园'], category: '园区小程序',
    summary: '从出发前选票，到入园时验票。把游客需要的园区服务装进一个小程序。',
    cover: 'phones',
    images: [
      { src: 'media/park-home.webp', label: '游客首页', caption: '购票、帐篷预定和园区活动，集中在游客首页。' },
      { src: 'media/park-tickets.webp', label: '门票预订', caption: '游客可以对照票种和适用人群选票。图中票价与有效期来自本地演示版本。' },
      { src: 'media/park-checkin.webp', label: '入园核销', caption: '工作人员先查验票券，再核对并确认入园。' },
    ],
  },
  {
    id: 'supermew', title: '多模态 RAG 智能客服', category: 'AI 客服',
    summary: '顾客问起一件商品，SuperMew 用图片和文字回答，人工客服可以接着聊。',
    cover: 'conversation',
    images: [
      { src: 'media/service-desk.webp', label: '客服工作台', caption: '这次咨询问的是「潦草小马」。工作台保留了对话和商品图片，客服可从右上角接管。' },
      { src: 'media/service-chat.webp', label: '顾客视角', caption: '同一段回复在手机上展示商品图片、价格、库存和材质。' },
      { src: 'media/service-products.webp', label: '商品资料', caption: '管理员在商品库维护图片和规格，供咨询时使用。' },
    ],
  },
  {
    id: 'editor', title: '公众号排版器', category: '内容编辑',
    summary: '导入一篇原稿，在三栏工作台里调整结构、切换主题，再复制到公众号。',
    cover: 'workspace',
    images: [
      { src: 'media/editor-workbench.webp', label: '三栏编辑', caption: '左侧整理文章结构，中间直接编辑，右侧调整选中段落的样式。' },
      { src: 'media/editor-theme.webp', label: '主题对照', caption: '同一篇文章切换成「专业简约」主题，标题、引文和强调色一起变化。' },
      { src: 'media/editor-preview.webp', label: '窄屏预览', caption: '公众号正文预览展示另一篇文章在手机宽度下的标题、引文和段落。' },
    ],
  },
  {
    id: 'almanac', title: '个人专属日历', category: '桌面工具',
    summary: '把几种历法放回同一天。在桌面上翻看月历，也能展开一天的个人黄历。',
    cover: 'workspace',
    images: [
      { src: 'media/calendar-day.webp', label: '个人黄历', caption: '公历、农历、藏历和回历并排呈现，下方是当天生成的个人黄历。' },
      { src: 'media/calendar-month.webp', label: '月历选日', caption: '在月历中点选日期，右侧随之展示对应的农历日期和黄历条目。' },
    ],
  },
];

// 每条影像填写 title、poster、src。src 可为站内 MP4 路径或 HTTPS 视频直链。
export const videos = [];