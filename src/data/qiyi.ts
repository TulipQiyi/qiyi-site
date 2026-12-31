import type { Language } from '../types';

export interface QiLocalProject {
  status: string;
  tagline: string;
  summary: string;
  description: string;
  features: [string, string][];
  note: string;
  stats: [string, string][];
  problem: string[];
  approach: string[];
  result: string[];
}

export interface QiProject {
  id: string;
  name: string;
  latin: string;
  nameCn: string;
  categories: string[];
  tone: string;
  run: number;
  repo?: string;
  site?: string;
  url: string;
  year: string;
  kind: string;
  client: string;
  role: string;
  cover: string;
  tags: string[];
  topics: string[];
  sources: [string, string][];
  zh: QiLocalProject;
  en: QiLocalProject;
}

export interface QiMotionItem {
  title: string;
  titleEn: string;
  date: string;
  note: string;
  noteEn: string;
  img: string;
}

export interface QiTimelineItem {
  y: string;
  text: string;
  textEn: string;
}

export const qi = {
  name: '柒屹',
  latin: 'Qiyi',
  full: '柒屹 QIYI',
  role: '云术工作室核心成员 · 竹像素服务器运营者',
  roleEn: 'Core member of ClouderyStudio · Operator of the Zhuxiangsu Minecraft server',
  tagline: '写代码，也运营一台 Minecraft 公益服务器。喜欢把一件小事做到能交付的程度。',
  taglineEn: 'I write code and run a free community Minecraft server. I like taking small things all the way to something I can deliver.',
  mail: 'justqiyi@qq.com',
  qq: '2675256772',
  github: 'https://github.com/TulipQiyi',
  githubLabel: 'github.com/TulipQiyi',
  bilibili: 'https://space.bilibili.com/1762277941',
  bilibiliLabel: 'space.bilibili.com/1762277941',
  studio: 'https://cldery.com',
  studioName: '云术工作室 ClouderyStudio',
  studioLabel: 'cldery.com',
  avatar: 'assets/qiyi-avatar.jpg',
  avatarLg: 'assets/qiyi-avatar-lg.jpg',
};

export const qiyiProjects: QiProject[] = [
  {
    id: 'psychology',
    name: '心灵驿站',
    latin: 'Psychology',
    nameCn: '先让人敢点开',
    categories: ['fullstack', 'product'],
    tone: 'blue',
    run: 115,
    repo: 'psychology',
    site: 'https://pt.cldery.com',
    url: 'https://github.com/ClouderyStudio/psychology',
    year: '2024—至今',
    kind: '心理测评 / 全栈',
    client: '云术工作室',
    role: '全栈：量表计分、前端实现、部署',
    cover: 'assets/qiyi-work-psychology.jpg',
    tags: ['Nuxt 4', 'Vue', 'TypeScript', '全栈'],
    topics: ['心理测评', '标准量表', 'PHQ-9', 'GAD-7', 'SCL-90', 'MBTI', 'Nuxt 4'],
    sources: [
      ['GitHub 仓库', 'https://github.com/ClouderyStudio/psychology'],
      ['线上体验', 'https://pt.cldery.com'],
    ],
    zh: {
      status: '持续迭代',
      tagline: '一个先让人敢点开的心理测评平台',
      summary: '心灵驿站是一个心理测评平台，收录 PHQ-9、GAD-7、SCL-90、MBTI 等 20 多份标准量表。Nuxt 4 全栈，评分在服务端一次算完，结果只回给发起评测的那个人。',
      description: '一个不敢测的人，多半怕的是“测完被人看见”。所以我把账号、历史记录、分享卡片全部排在后面，第一步只放题目本身。',
      features: [
        ['不注册也能开始', '没有账号、历史记录和分享卡片的打扰，第一步只放题目本身。'],
        ['一屏一题', '进度条只往前走，任何时候都能退出；退出即销毁，没有草稿箱让人焦虑。'],
        ['计分只在服务端', '前端只提交原始选项，量表计分规则留在服务端，自评结论不会被前端改写。'],
        ['解释分数，不下诊断', '结果页只说明这个分数通常意味着什么，并固定建议持续两周以上时找专业的人聊聊。'],
        ['不放排行榜和分享按钮', '有人说这样太保守，但正是它让我愿意把这个链接发给朋友。'],
      ],
      note: '收录 PHQ-9、GAD-7、SCL-90、MBTI 等 20 多份标准量表；Nuxt 4 全栈，结果只回给发起评测的那个人。',
      stats: [['20+', '份标准量表'], ['0', '次注册强制'], ['1', '屏一道题'], ['4', '个分维度计分']],
      problem: [
        '量表本身是公开的，难的是让人愿意答。题目一多就想关掉，页面一冗长就像问卷星，人会本能地敷衍。',
        '心理数据比账号密码更敏感。一旦要注册，一半的人会在这里退出，剩下一半会认真填假答案。',
      ],
      approach: [
        '一屏一题，进度条只走不回。任何时候都能退出，退出即销毁——没有草稿箱让人焦虑。',
        '把每个量表的计分规则写进服务端，前端只提交原始选项。这样即使有人改前端，也不会出现自评结论被改写的荒唐结果。',
        '结果页只解释“这个分数通常意味着什么”，不下诊断，最后固定给一句“如果持续两周以上，建议找专业的人聊聊”。',
      ],
      result: [
        'PHQ-9 与 GAD-7 的完成率明显高于长量表，说明“短”这件事本身就是设计，不是妥协。',
        '页面上没有排行榜、没有分享按钮。这一点被同行说太保守，但正是它让我愿意把这个链接发给朋友。',
      ],
    },
    en: {
      status: 'Ongoing',
      tagline: 'A mental-health assessment platform people dare to open',
      summary: 'Psychology Station is a mental-health assessment platform with more than 20 standard scales, including PHQ-9, GAD-7, SCL-90 and MBTI. Built full-stack with Nuxt 4, scoring runs once on the server and the result goes only to the person who started the assessment.',
      description: 'Someone who hesitates to take a test usually fears being seen afterwards. So accounts, history and share cards all come later; the first screen holds only the questions.',
      features: [
        ['Start without an account', 'No account, history or share-card prompts stand in the way. The first step shows only the questions.'],
        ['One question per screen', 'Progress only moves forward, and you can leave at any time. Leaving destroys the attempt — no draft box to make you anxious.'],
        ['Scoring stays on the server', 'The browser submits raw choices; every scale rule lives on the server, so the conclusion cannot be rewritten by the client.'],
        ['Explain the score, never diagnose', 'The result page explains what a score usually means and always suggests talking to a professional if it lasts more than two weeks.'],
        ['No leaderboards or share buttons', 'Some peers called it too conservative, but it is exactly why I am comfortable sending the link to a friend.'],
      ],
      note: 'More than 20 standard scales including PHQ-9, GAD-7, SCL-90 and MBTI. Nuxt 4 full-stack; results are returned only to the person who took the assessment.',
      stats: [['20+', 'standard scales'], ['0', 'forced sign-ups'], ['1', 'question per screen'], ['4', 'scored dimensions']],
      problem: [
        'The scales are public; the hard part is making someone willing to answer. A long form feels like a survey and people rush through it.',
        'Mental-health data is more sensitive than a password. Requiring an account loses half the visitors, and the rest fill in fake answers.',
      ],
      approach: [
        'One question per screen with forward-only progress. Leave whenever you like; leaving discards the attempt.',
        'Keep every scoring rule on the server and accept only raw choices from the client, so a modified frontend cannot rewrite the conclusion.',
        'Explain what a score usually means instead of diagnosing, and always end with a suggestion to talk to a professional if it persists for two weeks.',
      ],
      result: [
        'PHQ-9 and GAD-7 completion is clearly higher than for long scales: being short is a design decision, not a compromise.',
        'There are no leaderboards and no share buttons. Peers call it conservative; it is why I am willing to send the link to friends.',
      ],
    },
  },
  {
    id: 'xinguang',
    name: '心光',
    latin: 'Xinguang',
    nameCn: '一个可以不留名的地方',
    categories: ['fullstack', 'community'],
    tone: 'ink',
    run: 115,
    repo: 'mhop-frontend',
    site: 'https://mhop.cldery.com',
    url: 'https://github.com/ClouderyStudio/mhop-frontend',
    year: '2025—至今',
    kind: '社区 / 全栈',
    client: '云术工作室',
    role: '前后端分离：论坛、匿名体系、测评引导',
    cover: 'assets/qiyi-work-xinguang.jpg',
    tags: ['Vue', 'C#', '前后端分离', '社区'],
    topics: ['心理互助', '匿名论坛', '心光之海', 'Vue', 'C#', 'AI 引导'],
    sources: [
      ['GitHub 仓库', 'https://github.com/ClouderyStudio/mhop-frontend'],
      ['线上体验', 'https://mhop.cldery.com'],
    ],
    zh: {
      status: '持续迭代',
      tagline: '匿名优先的心理互助论坛',
      summary: '心光是一个公益心理互助社区。前端 Vue，后端 C#，分前后端部署。核心是有匿名发言的论坛、一段 AI 辅助的测评引导，以及一个叫「心光之海」的专区——把想说的话装进瓶子。',
      description: '心理类社区最难的第一条帖子，因为发言的人要先用自己的人生解释自己。我让注册这一步发生在发言之后：先让话落地，再决定要不要留下名字。',
      features: [
        ['匿名是默认值', '每个匿名帖在同一线程里有一个稳定的化名；可辨认但不指向真人，讨论才连得起来。'],
        ['先发言，再决定留下名字', '注册这一步发生在发言之后：先让话落地，再决定要不要留下名字。'],
        ['心光之海', '把想说的话装进瓶子扔进海里，不期待回复。回应是可选的，不是义务。'],
        ['AI 只做引导，不做审核结论', 'AI 只在前端做测评引导与情绪词汇提示，不介入内容审核结论，避免机器误伤发帖的人。'],
        ['前后端分离', '前端 Vue，后端 C#，分前后端部署；匿名体系与论坛、测评引导分开演进。'],
      ],
      note: '公益心理互助社区。匿名论坛、AI 辅助的测评引导和「心光之海」是三个核心部分。',
      stats: [['2', '端前后端分离'], ['1', '句即可发布'], ['0', '条强制实名'], ['24h', '内人工复审']],
      problem: [
        '实名社区里，越真实的痛苦越不敢写。人会在发帖前想“同事会不会看到”，然后写一段安全而空洞的话。',
        '完全匿名又会招来另一类内容：攻击、广告、以及为了发泄而发泄的帖子。',
      ],
      approach: [
        '匿名是默认值，但每个匿名帖有一个稳定的化名（同一线程内可辨认）。可辨认但不指向真人，讨论才连得起来。',
        '把「心光之海」做成低摩擦表达：写一句话扔进海里，不期待回复。回应是可选的，不是义务。',
        'AI 只在前端做测评引导与情绪词汇提示，不介入内容审核结论——机器读情绪容易误伤，误伤的代价由发帖的人承担。',
      ],
      result: [
        '「心光之海」的使用频次高于主论坛，说明大多数人要的不是讨论，而是一个能说话的地方。',
        '匿名帖里有相当一部分是“我来更新一下”，这种回访是我判断社区还活着的依据。',
      ],
    },
    en: {
      status: 'Ongoing',
      tagline: 'An anonymous-first mental-health mutual-aid forum',
      summary: 'Xinguang is a free mental-health community. Vue on the front end and C# on the back end, deployed separately. Its core is an anonymous forum, an AI-assisted assessment guide, and a place called the Sea of Xinguang where people put unsaid words into bottles.',
      description: 'The hardest post in a mental-health community is the first one, because the writer feels they must explain their whole life first. Registration happens after speaking: let the words land, then decide whether to leave a name.',
      features: [
        ['Anonymous by default', 'Every anonymous post keeps a stable alias within a thread: recognisable enough to follow a conversation, never linked to a real person.'],
        ['Speak first, sign up later', 'Registration happens after posting. Let the words land, then decide whether to leave a name.'],
        ['Sea of Xinguang', 'Put a sentence in a bottle and drop it into the sea, with no expectation of a reply. Responding is optional, not an obligation.'],
        ['AI guides, never judges', 'AI only helps with assessment prompts and emotion vocabulary on the front end; it never decides moderation, where a false positive is paid for by the writer.'],
        ['Separate front end and back end', 'Vue on the front end, C# on the back end, deployed independently so the anonymous system, forum and assessment guide can evolve separately.'],
      ],
      note: 'A free mental-health mutual-aid community built around an anonymous forum, an AI-assisted assessment guide and the Sea of Xinguang.',
      stats: [['2', 'separate ends'], ['1', 'sentence to publish'], ['0', 'real-name requirements'], ['24h', 'human review window']],
      problem: [
        'In a real-name community, the more honest the pain, the harder it is to write. People imagine a colleague reading it and post something safe and empty.',
        'Full anonymity also attracts attacks, ads and posts that exist only to vent.',
      ],
      approach: [
        'Anonymous by default, with a stable alias per thread: recognisable enough for discussion, but not pointing at a real person.',
        'Make the Sea of Xinguang low-friction: drop one sentence into the sea without expecting a reply.',
        'Let AI help with assessment prompts and emotion vocabulary on the front end only; never let it decide moderation, because a false positive is paid for by the writer.',
      ],
      result: [
        'The Sea of Xinguang is used more often than the main forum: most people come for a place to speak, not a debate.',
        'Many anonymous posts are updates from people returning to the same thread — that return visit is how I know the community is alive.',
      ],
    },
  },
  {
    id: 'auth',
    name: '统一身份认证',
    latin: 'Cloudery Auth',
    nameCn: '把登录这件事收归一处',
    categories: ['infra'],
    tone: 'mist',
    run: 100,
    site: 'https://identity.cldery.com',
    url: 'https://identity.cldery.com',
    year: '2025',
    kind: '基础设施 / 后端',
    client: '云术工作室',
    role: '后端：认证流程、权限模型、站点接入',
    cover: 'assets/qiyi-work-auth.jpg',
    tags: ['C#', 'Spring', '身份认证', '单点登录'],
    topics: ['统一认证', '单点登录', '权限模型', 'Claims', '令牌', '会话撤销'],
    sources: [['统一认证入口', 'https://identity.cldery.com']],
    zh: {
      status: '已上线',
      tagline: '工作室所有站点的登录入口',
      summary: '云术统一身份认证中心是工作室所有站点的登录入口。单点登录、用户管理、权限控制三件事收在一处，其余站点只做一件事：信任它。',
      description: '工作室名下十来个站，我不想再写第十一遍登录页。统一认证不是为了技术好看，是为了让人少记一件事。',
      features: [
        ['身份与权限拆开', '认证中心只回答“你是谁”，各站点自己回答“你能做什么”，用声明（claims）传递，不共享数据库。'],
        ['短期令牌 + 可撤销刷新凭证', '会话用短期令牌加可撤销的刷新凭证，退出登录要真的退出所有站点。'],
        ['每个接入站点一张清单', '回调地址、所需声明、出错时的兜底页，少一项就拒绝上线。'],
        ['新站接入从写登录变成填单子', '新站接入从“写一套登录”降到“填一张单子”，半天能上。'],
        ['权限一眼看完', '权限收拢之后，第一次能一眼看完“谁在哪些站有什么身份”。'],
      ],
      note: '工作室所有站点的登录入口：单点登录、用户管理、权限控制收在一处。',
      stats: [['1', '处登录入口'], ['6', '个站点接入'], ['15m', '令牌有效期'], ['0', '份共享密码库']],
      problem: [
        '站点各自维护账号，结果是同一批人注册了四五次，每次密码还不一样。',
        '权限散落在各站点里，改一个人的角色要登录五个后台，久了自己都记不清授过什么权。',
      ],
      approach: [
        '把身份与权限拆开：认证中心只回答“你是谁”，各站点自己回答“你能做什么”，用声明（claims）传递，不共享数据库。',
        '会话用短期令牌加可撤销的刷新凭证。退出登录要真的退出所有站点，而不是只在当前标签页里消失。',
        '给每个接入站点一张接入清单：回调地址、所需声明、出错时的兜底页。少一项就拒绝上线。',
      ],
      result: [
        '新站接入从“写一套登录”降到“填一张单子”，半天能上。',
        '权限收拢之后，第一次能一眼看完“谁在哪些站有什么身份”。这件事本身就值回票价。',
      ],
    },
    en: {
      status: 'Live',
      tagline: 'One login for every ClouderyStudio site',
      summary: 'Cloudery Auth is the shared login entry for every ClouderyStudio site. Single sign-on, user management and permissions live in one place; every other site only has to trust it.',
      description: 'With a dozen sites under the studio, I did not want to write an eleventh login page. Unified auth is less about looking clever and more about letting people remember one less thing.',
      features: [
        ['Separate identity from permission', 'The auth center answers who you are; each site answers what you can do. Claims carry the answer, and databases are never shared.'],
        ['Short-lived tokens with revocable refresh', 'Sessions use short-lived tokens plus revocable refresh credentials. Logging out really logs out of every site.'],
        ['One onboarding checklist per site', 'Callback URL, required claims and an error fallback page. Missing one item means no launch.'],
        ['From writing a login to filling a form', 'Connecting a new site drops from writing a login system to filling in one form — half a day at most.'],
        ['See every permission at once', 'Once permissions are gathered, it is finally possible to see who holds which role on which site.'],
      ],
      note: 'The shared login entry for all ClouderyStudio sites: single sign-on, user management and permission control in one place.',
      stats: [['1', 'login entry'], ['6', 'connected sites'], ['15m', 'token lifetime'], ['0', 'shared password stores']],
      problem: [
        'Every site kept its own accounts, so the same people registered four or five times with different passwords.',
        'Permissions were scattered across sites; changing one role meant opening five admin panels, and eventually nobody remembered what had been granted.',
      ],
      approach: [
        'Separate identity from authorisation: the auth center says who you are, each site says what you can do, and claims carry that answer without sharing databases.',
        'Use short-lived tokens plus revocable refresh credentials. Logging out must log out of every site, not merely the current tab.',
        'Require a checklist for every connected site: callback URL, required claims and an error fallback page.',
      ],
      result: [
        'Connecting a new site dropped from writing a login system to filling in one form; it takes half a day.',
        'For the first time I can see at a glance who holds which role on which site. That alone was worth it.',
      ],
    },
  },
];

export const qiyiMotion: QiMotionItem[] = [
  {
    title: '竹像素的樱花桥',
    titleEn: 'The cherry-blossom bridge on Zhuxiangsu',
    date: '2025.11',
    note: '不是我搭的，是服里一位玩家前后建了两周。我只负责把暮色调到刚好能看清。',
    noteEn: 'A player on the server spent two weeks building it. All I did was tune the sunset until you could see it clearly.',
    img: 'assets/qiyi-motion-server.jpg',
  },
  {
    title: '第三束郁金香',
    titleEn: 'The third bunch of tulips',
    date: '2025.09',
    note: '前两束没撑过一周。这束放在窗边，每天下午会亮一下。',
    noteEn: 'The first two bunches did not last a week. This one sits by the window and lights up every afternoon.',
    img: 'assets/qiyi-motion-tulip.jpg',
  },
  {
    title: '下午四点的光',
    titleEn: 'Four o’clock light',
    date: '2025.06',
    note: '同一束花，换个时间就是另一张照片。这天光从窗缝里斜进来。',
    noteEn: 'The same flowers become another photograph at another hour. This day the light came in sideways through the window gap.',
    img: 'assets/qiyi-motion-tulip2.jpg',
  },
];

export const qiyiTimeline: QiTimelineItem[] = [
  { y: '2020', text: '第一次改 Minecraft 的配置文件，把村庄生成得密了一些。', textEn: 'Edited Minecraft config files for the first time and made villages generate a little closer together.' },
  { y: '2021', text: '开始写 Vue，第一个项目是一个给自己用的服务器状态页。', textEn: 'Started writing Vue; my first project was a server-status page for myself.' },
  { y: '2022', text: '加入云术工作室，负责前端与一部分后端。', textEn: 'Joined ClouderyStudio, working on the front end and part of the back end.' },
  { y: '2023', text: '上线竹像素，同时重做云术官网。', textEn: 'Launched the Zhuxiangsu server and rebuilt the ClouderyStudio website.' },
  { y: '2024', text: '做心灵驿站，第一次把量表计分写进服务端。', textEn: 'Built Psychology Station and put scale scoring on the server for the first time.' },
  { y: '2025', text: '做心光与统一认证，也在写这个站。', textEn: 'Built Xinguang and Cloudery Auth, and kept working on this site.' },
];

export const qiyiSkills = {
  zh: { 熟练: ['Vue', 'C#', 'TypeScript', 'Rust'], 会用: ['C', 'Java', 'Spring', 'JavaScript', 'Lua', 'Svelte'] },
  en: { Proficient: ['Vue', 'C#', 'TypeScript', 'Rust'], Familiar: ['C', 'Java', 'Spring', 'JavaScript', 'Lua', 'Svelte'] },
};

export const qiyiStackGroups: {
  id: string;
  zone: number;
  title: string;
  call: string;
  tags: string[];
  zh: { body: string; note: string };
  en: { body: string; note: string };
  sources: { label: string; url: string }[];
}[] = [
  {
    id: 'frontend', zone: 1, title: '前端开发', call: 'render_page',
    tags: ['Vue', 'TypeScript', 'Svelte', 'JavaScript', 'Rust'],
    zh: { body: '前端开发是主线：Vue 为主，TypeScript 写业务，需要时用 Rust 处理性能敏感的中间层。', note: '这个站也是自己写的：当前用 React + TypeScript + Vite。' },
    en: { body: 'Front-end development is the main line: mostly Vue, TypeScript for application code, and Rust when a performance-sensitive middle layer needs it.', note: 'This site is hand-built too, currently with React + TypeScript + Vite.' },
    sources: [{ label: 'GitHub', url: qi.github }],
  },
  {
    id: 'backend', zone: 2, title: '后端与接口', call: 'handle_request',
    tags: ['C#', 'Spring', 'Java', 'REST', '认证'],
    zh: { body: '后端用 C# 和 Spring，够用到能上线的程度；认证、论坛、测评计分这些接口都在这里落地。', note: '写接口时更愿意把规则放服务端，前端只提交事实。' },
    en: { body: 'Back ends use C# and Spring, enough to ship: auth, forums and assessment scoring all land here.', note: 'When writing APIs I prefer keeping rules on the server; the client only submits facts.' },
    sources: [{ label: '云术工作室', url: qi.studio }],
  },
  {
    id: 'server', zone: 3, title: '竹像素服务器', call: 'keep_online',
    tags: ['Minecraft', '长期运营', '公益', '运维'],
    zh: { body: '运营 Minecraft 公益服务器「竹像素」，已经第三年。没有付费项，靠我自己贴钱和维护时间跑着。', note: '有人在线，才算数。' },
    en: { body: 'Operator of the free Minecraft server Zhuxiangsu for the third year now — no paid perks, funded and maintained by myself.', note: 'It only counts when someone is online.' },
    sources: [{ label: '云术工作室', url: qi.studio }],
  },
  {
    id: 'studio', zone: 3, title: '云术工作室', call: 'ship_together',
    tags: ['psychology', 'mhop', 'auth', 'docs', 'zhuxs-site', 'site'],
    zh: { body: '云术工作室人很少，所以分工不严格：从界面到接口到部署，基本都要碰。', note: '合作过的产品线：心灵驿站、心光、统一认证、文档与官网。' },
    en: { body: 'ClouderyStudio is small, so roles are loose: from interface to API to deployment, I touch most of it.', note: 'Product lines so far: Psychology Station, Xinguang, Cloudery Auth, docs and the studio site.' },
    sources: [{ label: '云术工作室', url: qi.studio }],
  },
  {
    id: 'method', zone: 4, title: '做事方式', call: 'ship_then_learn',
    tags: ['先做完', '再做好', '写清楚为什么', '长期维护'],
    zh: { body: '先做能跑的版本，再看别人怎么用。我很少一次成型——第一版把问题摆清楚，第二版才是回答。', note: '能做到八分就说八分，剩下的两分等做完再说。' },
    en: { body: 'Build a version that runs, watch how people use it, then revise. The first version frames the question; the second answers it.', note: 'If I can do eight tenths, I say eight tenths; the remaining two wait until they are done.' },
    sources: [{ label: 'GitHub', url: qi.github }],
  },
];

export const qiyiCaseHighlights = [
  { projectId: 'psychology', big: '20+', unit: { zh: '份标准量表', en: 'standard scales' } },
  { projectId: 'xinguang', big: '1', unit: { zh: '句即可发布', en: 'sentence to publish' } },
  { projectId: 'auth', big: '1', unit: { zh: '处登录入口', en: 'login entry' } },
];

export function projectText(project: QiProject, language: Language): QiLocalProject {
  return language === 'en' ? project.en : project.zh;
}
