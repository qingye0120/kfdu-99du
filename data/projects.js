/* ============================================================
   99度创客空间 · 作品库数据
   ------------------------------------------------------------
   结构：window.PROJECTS 数组，每项：
     id        唯一编号
     title     作品名
     year      年份
     gen       届（如 "25 级"）
     category  分类（智能硬件 / 文化创意 / 电子商务 / 软件应用 / 比赛）
     tags      标签数组
     cover     封面图路径（留空 "" 则显示渐变占位）
     summary   一句话简介
     tech      用到的技术/工具
     reflection 复盘：当时怎么解决、踩了什么坑
     award     获奖情况（没有就 ""）
     scope     "studio" 工作室自己 | "school" 学校/学院公开档案
     source    出处链接（学校档案填链接，内部作品可留空）
   ============================================================ */

window.PROJECTS = [

  // —— 工作室成员的获奖（据学校官网 2026 年报道）——
  {
    id: "p2026-wangzhechong",
    title: "王泽崇 · 灯具设计师赛项",
    year: 2026,
    gen: "在校",
    category: "比赛",
    tags: ["工业设计", "灯具", "国赛", "省第一"],
    cover: "assets/photos/gongyesheji-2026.jpg",
    summary: "第五届全国工业设计职业技能大赛：河南省选拔赛灯具设计师赛项（学生组）第一名，晋级全国总决赛，最终获全国三等奖。",
    tech: "工业设计 / 灯具设计",
    reflection: "指导老师：李辉、尹甜甜、王春光、孟凡鹏（孟凡鹏老师同时获灯具职工组省第五）。备赛由 99度创客空间提供平台支撑。",
    award: "河南省第一 · 全国三等奖（铜奖）",
    scope: "studio",
    source: "http://www.kfu.edu.cn/info/1014/28422.htm"
  },
  {
    id: "p2026-lisamin",
    title: "李撒民 · 小型家用电器制造工赛项",
    year: 2026,
    gen: "在校",
    category: "比赛",
    tags: ["工业设计", "小家电", "省赛"],
    cover: "assets/photos/gongyesheji-2026.jpg",
    summary: "第五届全国工业设计职业技能大赛河南省选拔赛，小型家用电器制造工赛项（学生组）第六名。",
    tech: "工业设计 / 小家电",
    reflection: "（复盘待补）",
    award: "河南省第六名",
    scope: "studio",
    source: "http://www.kfu.edu.cn/info/1014/28422.htm"
  },

  // —— 工作室自己的（据学校官网 2021 开放周新闻）——
  {
    id: "p2021-maker",
    title: "3D 打印与智能机器人路演",
    year: 2021,
    gen: "（届数待补）",
    category: "智能硬件",
    tags: ["3D打印", "智能机器人"],
    cover: "",
    summary: "众创空间开放周上，99度创客空间现场展示 3D 打印作品与智能机器人，带 500 余名学生上手体验。",
    tech: "3D 打印、机器人",
    reflection: "（复盘待补）",
    award: "",
    scope: "studio",
    source: "http://www.kfu.edu.cn/info/1012/14577.htm"
  },
  {
    id: "p2020-expo",
    title: "首届创新创业作品展 · 激光切割与 3D 打印展品",
    year: 2020,
    gen: "（届数待补）",
    category: "智能硬件",
    tags: ["激光切割", "3D打印", "校庆40周年"],
    cover: "",
    summary: "开封大学 40 周年校庆，99度创客空间用激光切割与 3D 打印制作科创类展品，在首届创新创业作品展上向母校献礼（共 40 余件作品）。",
    tech: "激光切割、3D 打印",
    reflection: "（复盘待补）",
    award: "",
    scope: "studio",
    source: "http://www.kfu.edu.cn/info/1146/13256.htm"
  },

  // —— 学校层面档案（供传承参考）——
  {
    id: "s2026-tiaozhan",
    title: "2026「挑战杯」河南省赛 · 全校 14 项获奖",
    year: 2026,
    gen: "全校",
    category: "比赛",
    tags: ["挑战杯", "创业计划", "金奖", "银奖", "铜奖"],
    cover: "",
    summary: "全校 15 个项目参赛、获奖 14 项（金奖 4、银奖 3、铜奖 7），16 名教师获评优秀指导老师，对接开封文旅、乡村振兴与地方产业。",
    tech: "",
    reflection: "（若其中有工作室参与的项目，请补充具体项目名与复盘）",
    award: "金奖 4 项 / 银奖 3 项 / 铜奖 7 项",
    scope: "school",
    source: "https://qiye.eastday.com/n35/n86/20260825/6003fe852df249a0b5e186987d6b54ba.html"
  },
  {
    id: "s2025-chuangxin",
    title: "2025 中国国际大学生创新大赛 · 河南赛区三等奖",
    year: 2025,
    gen: "全校",
    category: "比赛",
    tags: ["创新大赛", "互联网+", "职教赛道", "三等奖"],
    cover: "",
    summary: "中国国际大学生创新大赛（原「互联网+」）河南赛区职教赛道，智能制造学院团队获三等奖（学校层面）。",
    tech: "",
    reflection: "",
    award: "河南省赛区三等奖",
    scope: "school",
    source: "http://mp.weixin.qq.com/s?__biz=Mzg3NDYwNzExOQ==&mid=2247485730&idx=1&sn=d10659ea2e0faecb11fb7f1e429fa5f1"
  },
  {
    id: "s2022-denghui",
    title: "校友邓辉 · 全国五一劳动奖章",
    year: 2022,
    gen: "校友",
    category: "文化创意",
    tags: ["校友", "创客", "五一劳动奖章"],
    cover: "",
    summary: "开封大学走出的首位全国五一劳动奖章获得者，专创融合、师生共创的十年成果代表。",
    tech: "",
    reflection: "",
    award: "全国五一劳动奖章",
    scope: "studio",
    source: "https://www.sohu.com/a/542730830_460828"
  },

  // —— 待补：你们这一届自己的作品（删掉或替换）——
  {
    id: "p2025-01",
    title: "（待补）本届作品一",
    year: 2025,
    gen: "25 级",
    category: "智能硬件",
    tags: ["待补"],
    cover: "",
    summary: "把你们这届带新生做的作品放这里：名称、简介、用了什么、怎么做的。",
    tech: "",
    reflection: "",
    award: "",
    scope: "studio",
    source: ""
  }
];
