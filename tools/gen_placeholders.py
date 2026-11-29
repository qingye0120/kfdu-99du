# -*- coding: utf-8 -*-
"""
一次性工具：生成阶段一的 6 个占位页（about / members / projects / archive / join / inner）。
它们共用首页的导航、页脚和样式，只把正文换成「施工中」。
后续阶段会用真实内容替换这些正文，导航结构保持一致。
运行：python tools/gen_placeholders.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

NAV = """  <header class="nav">
    <div class="nav__inner">
      <a class="brand" href="index.html" aria-label="99度创客空间 首页">
        <span class="brand__mark">99°</span>
        <span class="brand__text">
          <b>创客空间</b>
          <i>Kaifeng Univ.</i>
        </span>
      </a>

      <nav class="nav__links" id="navLinks" aria-label="主导航">
        <a href="about.html">关于</a>
        <a href="members.html">历届</a>
        <a href="projects.html">作品</a>
        <a href="archive.html">档案</a>
        <a href="join.html">加入</a>
        <a class="nav__inner-link" href="inner.html">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="4" y="10" width="16" height="10" rx="2"></rect>
            <path d="M8 10V7a4 4 0 0 1 8 0v3"></path>
          </svg>
          内部区
        </a>
      </nav>

      <button class="nav__toggle" type="button" aria-label="打开菜单" aria-controls="navLinks" aria-expanded="false">
        <span></span><span></span>
      </button>
    </div>
  </header>
"""

FOOTER = """  <footer class="footer">
    <div class="container">
      <div class="footer__inner">
        <div class="footer__brand">
          <a class="brand" href="index.html">
            <span class="brand__mark">99°</span>
            <span class="brand__text">
              <b>创客空间</b>
              <i>Kaifeng Univ.</i>
            </span>
          </a>
          <p>开封大学 99度创客空间。<br>差一度，就沸腾。</p>
        </div>

        <div class="footer__col">
          <h4>站内</h4>
          <ul>
            <li><a href="about.html">关于我们</a></li>
            <li><a href="members.html">历届</a></li>
            <li><a href="projects.html">作品库</a></li>
            <li><a href="archive.html">传承档案</a></li>
            <li><a href="join.html">加入我们</a></li>
          </ul>
        </div>

        <div class="footer__col">
          <h4>内部</h4>
          <ul>
            <li><a href="inner.html">负责人专区</a></li>
            <li><a href="inner.html">交接说明</a></li>
          </ul>
        </div>

        <div class="footer__col">
          <h4>说明</h4>
          <ul>
            <li><a href="about.html">本站怎么维护</a></li>
            <li><a href="about.html">内容更新记录</a></li>
          </ul>
        </div>
      </div>

      <div class="footer__base">
        <span>© 2009–<span data-year>2026</span> 99度创客空间 · 开封大学</span>
        <span class="mono">NO TRACKING · NO COOKIES · STATIC SITE</span>
      </div>
    </div>
  </footer>
"""

BODY = """    <section class="page-head">
      <div class="container">
        <p class="section-head__kicker">«KICKER»</p>
        <h1 class="page-head__title">«TITLE»</h1>
        <p class="page-head__desc">«DESC»</p>
      </div>
    </section>

    <section class="soon">
      <div class="container">
        <div class="soon__box">
          <p class="soon__code">// «CODE»</p>
          <h2 class="soon__title">«SOON_TITLE»</h2>
          <p class="soon__text">«SOON_TEXT»</p>
          <a class="btn btn--ghost" href="index.html">← 回到首页</a>
        </div>
      </div>
    </section>
"""

# 注意：这里用单花括号 + 字符串替换，不做 str.format，
# 这样模板里的 CSS 花括号不用转义。
TEMPLATE = """<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#05070e">
  <title>«TITLE» · 99度创客空间</title>
  <meta name="description" content="«DESC»">

  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230b1220'/%3E%3Ctext x='32' y='43' font-family='monospace' font-size='26' font-weight='700' fill='%2322d3ee' text-anchor='middle'%3E99%3C/text%3E%3C/svg%3E">
  <link rel="stylesheet" href="css/tokens.css">
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/components.css">
  <link rel="stylesheet" href="css/pages.css">

  <noscript><style>.reveal{opacity:1;transform:none}</style></noscript>
</head>

<body>

  <div class="bg-glow" aria-hidden="true"></div>
  <div class="bg-grid" aria-hidden="true"></div>
  <canvas id="bg-canvas" aria-hidden="true"></canvas>
  <div class="bg-scan" aria-hidden="true"></div>

«NAV»
  <main id="main">
«BODY»
  </main>

«FOOTER»

  <script src="js/bg.js"></script>
  <script src="js/site.js"></script>
</body>
</html>
"""

PAGES = [
    dict(
        file="about.html", title="关于我们", kicker="About the Space",
        desc="开封大学 99度创客空间，2009 年创立至今。关于我们怎么开始、现在在做什么、以后想留下什么。",
        code="PAGE UNDER CONSTRUCTION", soon_title="这一页正在铺",
        soon_text="工作室简介、历史沿革、指导老师会放在这里，阶段三写文案时一起来。",
    ),
    dict(
        file="members.html", title="历届", kicker="Generations",
        desc="按届浏览，每一届的负责人、成员，和他们留下的作品。",
        code="PAGE UNDER CONSTRUCTION", soon_title="这一页正在铺",
        soon_text="会按「届 → 人 → 作品」组织，毕业了也能找到自己那一届。",
    ),
    dict(
        file="projects.html", title="作品库", kicker="Projects",
        desc="比赛作品、课程作业、自己做着玩的东西——能看、能点、能复盘。",
        code="PAGE UNDER CONSTRUCTION", soon_title="这一页正在铺",
        soon_text="每个作品会有图、简介、用到的技术，和一段「当时怎么解决」的复盘。",
    ),
    dict(
        file="archive.html", title="传承档案", kicker="Archive",
        desc="讲稿、模板、工具链、踩坑记录、招新题。让下一届不用从零开始。",
        code="PAGE UNDER CONSTRUCTION", soon_title="这一页正在铺",
        soon_text="按「课程 / 比赛 / 工具 / 复盘」分类，能搜、能下载。",
    ),
    dict(
        file="join.html", title="加入我们", kicker="Join Us",
        desc="招新说明、往届题目、常见问题，以及怎么找到我们。",
        code="PAGE UNDER CONSTRUCTION", soon_title="这一页正在铺",
        soon_text="会写清楚：我们招什么样的人、零基础能不能来、进来之后做什么。",
    ),
    dict(
        file="inner.html", title="负责人专区", kicker="Restricted",
        desc="只有现任与往届负责人可以进入。",
        code="ACCESS GATE · PHASE 2", soon_title="密码门还没装",
        soon_text="阶段二会做：输入密码 → 浏览器本地解密 → 显示内部资料。服务器不存密码。",
    ),
]


def main():
    for p in PAGES:
        html = TEMPLATE
        html = html.replace("«NAV»", NAV)
        html = html.replace("«FOOTER»", FOOTER)
        html = html.replace("«BODY»", BODY)

        mapping = {
            "«TITLE»": p["title"],
            "«DESC»": p["desc"],
            "«KICKER»": p["kicker"],
            "«CODE»": p["code"],
            "«SOON_TITLE»": p["soon_title"],
            "«SOON_TEXT»": p["soon_text"],
        }
        for token, value in mapping.items():
            html = html.replace(token, value)

        (ROOT / p["file"]).write_text(html, encoding="utf-8")
        print("written:", p["file"])


if __name__ == "__main__":
    main()
