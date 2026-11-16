#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
MuoniumPlayer 官网 · 内页生成器（开发期工具）
用共享的 NAV / FOOTER 模板渲染内页正文，输出纯静态 HTML 到仓库根目录。
运行：python tools/build-pages.py
提交进仓库的产物仍是纯静态文件，部署端零构建。
"""
import io, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ---------------- 共享外壳 ----------------

def nav(cur):
    """cur: 'index'|'download'|'docs'|'changelog'|'gallery'|'about'|'developers'|'sponsor'|'melodify'|''"""
    def a(href, label, key=None, ext=False):
        c = ' class="is-cur" aria-current="page"' if key and key == cur else ''
        e = ' target="_blank" rel="noopener"' if ext else ''
        return f'      <a href="{href}"{c}>{label}</a>'
    items = [
        a('index.html', '首页', 'index'),
        a('download.html', '下载', 'download'),
        a('gallery.html', '画廊', 'gallery'),
        a('docs.html', '文档', 'docs'),
        a('changelog.html', '更新日志', 'changelog'),
        a('about.html', '关于', 'about'),
        a('sponsor.html', '赞助', 'sponsor'),
    ]
    return f'''<header class="nav">
  <div class="nav-in">
    <a class="brand" href="index.html">
      <img src="assets/img/logo.svg" alt="">
      <span class="bt"><b>MuoniumPlayer</b><em>v2.5.2 · Apache-2.0</em></span>
    </a>
    <button class="nav-toggle" aria-label="菜单" aria-expanded="false"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#menu"></use></svg></button>
    <nav class="nav-links" aria-label="主导航">
{chr(10).join(items)}
    </nav>
    <a class="nav-cta" href="download.html">获取 <svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#download"></use></svg></a>
  </div>
</header>'''

def footer():
    return '''<footer>
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        <a class="brand" href="index.html">
          <img src="assets/img/logo.svg" alt="">
          <span class="bt"><b>MuoniumPlayer</b><em>Minecraft 音乐客户端</em></span>
        </a>
        <p>给 Minecraft 玩家一个完整的音乐客户端。开源、社区维护、纯客户端。</p>
        <div class="foot-social">
          <a href="https://www.mcmod.cn/class/30544.html" target="_blank" rel="noopener" aria-label="MC 百科" title="MC 百科"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#book"></use></svg></a>
          <a href="https://qm.qq.com/q/uNHkCoTusU" target="_blank" rel="noopener" aria-label="QQ 交流群" title="QQ 交流群"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#message"></use></svg></a>
        </div>
      </div>
      <div>
        <h4>产品</h4>
        <ul>
          <li><a href="download.html">下载中心</a></li>
          <li><a href="docs.html">使用文档</a></li>
          <li><a href="changelog.html">更新日志</a></li>
          <li><a href="melodify.html">Melodify</a></li>
          <li><a href="gallery.html">画廊</a></li>
        </ul>
      </div>
      <div>
        <h4>上手</h4>
        <ul>
          <li><a href="docs.html#getting-started">安装与上手</a></li>
          <li><a href="docs.html#sources">音源与账号</a></li>
          <li><a href="docs.html#listen-together">一起听</a></li>
          <li><a href="docs.html#faq">常见问题</a></li>
        </ul>
      </div>
      <div>
        <h4>支持</h4>
        <ul>
          <li><a href="about.html#community">交流群</a></li>
          <li><a href="developers.html">开发者</a></li>
          <li><a href="sponsor.html">赞助与感谢榜</a></li>
          <li><a href="about.html#license">授权与致谢</a></li>
          <li><a href="https://www.mcmod.cn/class/30544.html" target="_blank" rel="noopener">MC 百科<svg class="ext ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#arrow-up-right"></use></svg></a></li>
        </ul>
      </div>
    </div>
    <div class="foot-bottom">
      <span>© 2026 MuoniumPlayer Team. 保留所有权利。Minecraft 是 Mojang AB 的商标，本项目与 Mojang AB 无关。</span>
      <span class="info">
        <span>v2.5.2 · Apache-2.0</span>
        <span>构建: 2026-10-25</span>
      </span>
    </div>
  </div>
</footer>'''

def head(title, desc, og_url, og_type='website', extra='', canonical='', keywords='', jsonld=''):
    can = f'<link rel="canonical" href="{canonical}">\n' if canonical else ''
    kw = f'<meta name="keywords" content="{keywords}">\n' if keywords else ''
    ld = f'<script type="application/ld+json">\n{jsonld}\n</script>\n' if jsonld else ''
    return f'''<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{kw}<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="{og_type}">
<meta property="og:url" content="{og_url}">
<meta property="og:site_name" content="MuoniumPlayer">
<meta property="og:image" content="https://melodifymc.cc.cd/assets/img/player-main-interface.png">
<meta property="og:image:width" content="1920">
<meta property="og:image:height" content="1032">
<meta property="og:image:alt" content="MuoniumPlayer 播放器主界面">
<meta property="og:locale" content="zh_CN">
<meta name="twitter:card" content="summary_large_image">
{can}<link rel="icon" href="assets/img/logo.svg" type="image/svg+xml">
{extra}{ld}<link rel="stylesheet" href="assets/css/fonts.css">
<link rel="stylesheet" href="assets/css/tokens.css">
<link rel="stylesheet" href="assets/css/site.css?v=7">
</head>'''

def scripts(extra=''):
    return f'''<script src="assets/js/data.js?v=7"></script>{extra}
<script src="assets/js/site.js?v=7"></script>'''

def page(title, desc, og_url, cur, body, og_type='website', extra_head='', extra_scripts='',
         canonical='', keywords='', jsonld=''):
    return f'''<!DOCTYPE html>
<html lang="zh-CN">
{head(title, desc, og_url, og_type, extra_head, canonical, keywords, jsonld)}
<body>

<a class="skip" href="#main">跳到主内容</a>

{nav(cur)}

<main id="main">

{body}

</main>

{footer()}

{scripts(extra_scripts)}
</body>
</html>
'''

def write(name, content, force=False):
    """写盘前先确认不会冲掉手写内容。

    download.html 已经手写过 SEO(head canonical/keywords/JSON-LD)与整段 noscript
    支持矩阵，这些本模板并不生成 —— 直接写回会把它们删掉。所以默认只在
    产物与生成结果一致时静默通过；不一致就中止并列出丢失的片段。
    确实要重新生成，加 --force 并先把手写部分搬进模板。
    """
    p = os.path.join(ROOT, name)
    if os.path.exists(p) and not force:
        old = io.open(p, encoding='utf-8', newline='').read()
        # 行尾按平台归一 —— Windows 上 git checkout 出来是 CRLF，生成器写 LF，
        # 逐字节比较会永远报不一致；这里只比内容。
        if old.replace('\r\n', '\n') != content.replace('\r\n', '\n'):
            lost = []
            for marker, label in (
                ('rel="canonical"', 'canonical'),
                ('name="keywords"', 'keywords'),
                ('application/ld+json', 'JSON-LD'),
                ('<noscript>', 'noscript 支持矩阵'),
            ):
                if marker in old and marker not in content:
                    lost.append(label)
            print('SKIP %s —— 生成结果与现有文件不一致' % name)
            if lost:
                print('     会被冲掉的手写区块: ' + '、'.join(lost))
            print('     请把对应内容补进模板，或加 --force 强制覆盖。')
            return False
    io.open(p, 'w', encoding='utf-8', newline='\n').write(content)
    print('written', name, len(content), 'bytes')
    return True

# ---------------- 下载页 ----------------

DOWNLOAD_BODY = '''<!-- ============ 下载中心 ============ -->
<section class="page-head">
  <div class="wrap">
    <div class="eyebrow" data-reveal>Download Center</div>
    <h1 data-reveal>获取 MuoniumPlayer</h1>
    <p class="lead" data-reveal>七个 Minecraft 版本、全部加载器。免费渠道按所选版本取包；高速下载已迁到 QQ 内测群，点下方按钮看流程。</p>
  </div>
</section>

<section class="dl-page" style="padding-top:0">
  <div class="wrap">

    <div class="dl-tabs" data-reveal role="tablist" aria-label="客户端版本">
      <button class="dl-tab on" type="button" role="tab" aria-selected="true" data-tab="muonium">MuoniumPlayer <span style="opacity:.6">2.5.2</span></button>
      <button class="dl-tab" type="button" role="tab" aria-selected="false" data-tab="melodify">Melodify <span style="opacity:.6">2.2</span></button>
    </div>

    <div class="dl-layout">
      <!-- 左：版本与文件 -->
      <div>
        <div class="dl-card" data-reveal>
          <div class="dl-ver-row">
            <span class="dl-ver">2.5.2</span>
            <span class="dl-date">发布于 2026-11-12</span>
          </div>
          <p class="dl-sub">Minecraft <b>1.20.1 / 1.21.1 / 1.21.10 / 1.21.11 / 26.1.2 / 26.2 / 26.3</b> · 纯客户端 Mod，普通播放服务器不用装</p>
          <p class="dl-honesty">本站不直接存放 jar。所有取包入口都在下面 —— 十四个构建是同一份代码按版本 × 加载器编译的产物，进任一渠道后挑与你环境对应的那一个文件名。</p>

          <!-- 高速下载（已迁移到 QQ 内测群） -->
          <div class="dl-vip" data-reveal>
            <div class="dl-vip-main">
              <span class="dl-vip-ic" aria-hidden="true"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#bolt"></use></svg></span>
              <div class="dl-vip-tx">
                <span class="dl-vip-label">原资源站已停用 · 改由 QQ 内测群分发</span>
                <h3>高速下载</h3>
                <p>原来的高速下载站已经停止使用，<b>不会再恢复</b>。现在高速包只发在 QQ 内测群里：先赞助支持项目，再加群在群文件取包。</p>
                <ul class="tier-list" style="margin-top:12px">
                  <li><span class="tier-amt">满 5 元</span><span class="tier-desc">进群 + 群内高速下载</span></li>
                  <li><span class="tier-amt">满 15 元</span><span class="tier-desc">内测抢先体验新版本 30 天</span></li>
                  <li class="tier-top"><span class="tier-amt">满 30 元</span><span class="tier-desc">内测资格永久有效</span></li>
                </ul>
                <p class="tier-note">单次赞助计。加群申请须带订单号，找管理核对。</p>
              </div>
            </div>
            <button class="btn btn-primary btn-sm" type="button" data-hs-open>获取高速下载 <svg class="ar ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#download"></use></svg></button>
            <p class="dl-vip-note">点按钮看完整流程：爱发电 / 微信赞助 → 加入 QQ 内测群 1132205464 → 按文件名取包。不赞助也可使用下方免费渠道，内容完全一样。</p>
          </div>

          <!-- 网盘渠道 -->
          <div class="dl-net">
            <span class="dl-net-ic" aria-hidden="true"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#cloud"></use></svg></span>
            <div class="dl-net-tx">
              <b>网盘下载</b>
              <span>国内用户推荐，下载更稳定 · 与 MC 百科同一份 jar</span>
            </div>
            <div class="dl-net-btns">
              <a class="net-btn" href="https://pan.baidu.com/s/5sHxOzLDNkoFuY-Brygkd_g" target="_blank" rel="noopener" referrerpolicy="no-referrer"><img src="assets/img/brands/baidu-pan.png" alt="" width="16" height="16">百度网盘</a>
              <a class="net-btn" href="https://pan.quark.cn/s/8b69a95da26c" target="_blank" rel="noopener" referrerpolicy="no-referrer"><img src="assets/img/brands/quark.png" alt="" width="16" height="16">夸克网盘</a>
              <a class="net-btn" href="https://pan.xunlei.com/s/VP0Cn_N7KwlvOXqeCY-Td3G5A1?pwd=mfhp#" target="_blank" rel="noopener" referrerpolicy="no-referrer"><img src="assets/img/brands/xunlei.png" alt="" width="16" height="16">迅雷网盘</a>
              <button class="net-btn" type="button" data-copy="" data-copy-text="mfhp"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#copy"></use></svg> 迅雷码 mfhp</button>
            </div>
          </div>

          <div class="dl-filelist-lab"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#download"></use></svg> 取包入口</div>
          <div class="dl-filelist" id="dlFiles"></div>

          <div class="dl-hint" style="margin-top:20px">
            Kotlin 前置不再随 Mod 打包 —— 缺任意一项的表现是游戏直接启动失败。
            十四个构建各自的前置清单见下面的支持矩阵。
          </div>
        </div>

        <div class="warnbox" data-reveal style="margin-top:24px">
          <b>四个免费渠道与 MC 百科是同一份文件</b>，没有哪个「更新一点」。整包下完再放进
          <code class="fname">.minecraft/mods/</code> —— 边下边玩或第三方工具续传，偶发会拿到不完整的 jar。
        </div>

        <div class="dl-card" data-reveal style="margin-top:24px" id="matrix">
          <h3 style="font-size:19px;margin-bottom:6px">版本 × 加载器 · 支持矩阵</h3>
          <p class="dl-hint" style="margin-bottom:6px">认准文件名里的 MC 版本与加载器 —— <b>1.21.1 和 1.21.11 只差一个字符</b>，装错不工作。</p>
          <div id="dlMatrix"></div>
          <noscript>
            <table>
              <caption>MuoniumPlayer 2.5.2 十四个构建：Minecraft 版本 × 加载器 × Java 要求 × 前置 Mod</caption>
              <thead><tr><th>Minecraft</th><th>加载器</th><th>文件名</th><th>Java</th><th>前置</th></tr></thead>
              <tbody>
                <tr><td>1.20.1</td><td>Fabric</td><td>MuoniumPlayer-1.20.1-fabric-2.5.2.jar</td><td>17</td><td>Fabric Loader 0.18.2+ · Fabric API 0.92.11+1.20.1 · Fabric Language Kotlin 1.13.12+</td></tr>
                <tr><td>1.20.1</td><td>Forge</td><td>MuoniumPlayer-1.20.1-forge-2.5.2.jar</td><td>17</td><td>Forge 1.20.1-47.0.0+ · Kotlin for Forge 4.3.0+</td></tr>
                <tr><td>1.21.1</td><td>Fabric</td><td>MuoniumPlayer-1.21.1-fabric-2.5.2.jar</td><td>21</td><td>Fabric Loader 0.15.11+ · Fabric API 0.116.15+1.21.1 · Fabric Language Kotlin 1.13.12+</td></tr>
                <tr><td>1.21.1</td><td>NeoForge</td><td>MuoniumPlayer-1.21.1-neoforge-2.5.2.jar</td><td>21</td><td>NeoForge 21.1.0+ · Kotlin for Forge 5.4.0+</td></tr>
                <tr><td>1.21.10</td><td>Fabric</td><td>MuoniumPlayer-1.21.10-fabric-2.5.2.jar</td><td>21</td><td>Fabric Loader 0.17.0+ · Fabric API 0.138.4+1.21.10 · Fabric Language Kotlin 1.13.12+</td></tr>
                <tr><td>1.21.10</td><td>NeoForge</td><td>MuoniumPlayer-1.21.10-neoforge-2.5.2.jar</td><td>21</td><td>NeoForge 21.10.0+ · Kotlin for Forge 6.0.0+</td></tr>
                <tr><td>1.21.11</td><td>Fabric</td><td>MuoniumPlayer-1.21.11-fabric-2.5.2.jar</td><td>21</td><td>Fabric Loader 0.17.3+ · Fabric API 0.141.6+1.21.11 · Fabric Language Kotlin 1.13.12+</td></tr>
                <tr><td>1.21.11</td><td>NeoForge</td><td>MuoniumPlayer-1.21.11-neoforge-2.5.2.jar</td><td>21</td><td>NeoForge 21.11.0+ · Kotlin for Forge 6.0.0+</td></tr>
                <tr><td>26.1.2</td><td>Fabric</td><td>MuoniumPlayer-26.1.2-fabric-2.5.2.jar</td><td>25</td><td>Fabric Loader 0.18.4+ · Fabric API 0.155.3+26.1.2 · Fabric Language Kotlin 1.13.12+</td></tr>
                <tr><td>26.1.2</td><td>NeoForge</td><td>MuoniumPlayer-26.1.2-neoforge-2.5.2.jar</td><td>25</td><td>NeoForge 26.1.2+ · Kotlin for Forge 6.3.0+</td></tr>
                <tr><td>26.2</td><td>Fabric</td><td>MuoniumPlayer-26.2-fabric-2.5.2.jar</td><td>25</td><td>Fabric Loader 0.18.4+ · Fabric API 0.158.0+26.2 · Fabric Language Kotlin 1.13.12+</td></tr>
                <tr><td>26.2</td><td>NeoForge</td><td>MuoniumPlayer-26.2-neoforge-2.5.2.jar</td><td>25</td><td>NeoForge 26.2.0+ · Kotlin for Forge 6.3.0+</td></tr>
                <tr><td>26.3</td><td>Fabric</td><td>MuoniumPlayer-26.3-fabric-2.5.2.jar</td><td>25</td><td>Fabric Loader 0.19.3+ · Fabric API 0.161.0+26.3 · Fabric Language Kotlin 1.13.12+</td></tr>
                <tr><td>26.3</td><td>NeoForge</td><td>MuoniumPlayer-26.3-neoforge-2.5.2.jar</td><td>25</td><td>NeoForge 26.3.0.0-beta+ · Kotlin for Forge 6.3.0+</td></tr>
              </tbody>
            </table>
          </noscript>
          <div style="margin-top:14px" class="sr-only">
            <p>MuoniumPlayer 2.5.2 提供 14 个下载构建，覆盖 Minecraft 1.20.1、1.21.1、1.21.10、1.21.11、26.1.2、26.2、26.3 七个版本与 Fabric、Forge、NeoForge 三种加载器：
            MuoniumPlayer-1.20.1-fabric-2.5.2.jar（Java 17）、MuoniumPlayer-1.20.1-forge-2.5.2.jar（Java 17）、
            MuoniumPlayer-1.21.1-fabric-2.5.2.jar（Java 21）、MuoniumPlayer-1.21.1-neoforge-2.5.2.jar（Java 21）、
            MuoniumPlayer-1.21.10-fabric-2.5.2.jar（Java 21）、MuoniumPlayer-1.21.10-neoforge-2.5.2.jar（Java 21）、
            MuoniumPlayer-1.21.11-fabric-2.5.2.jar（Java 21）、MuoniumPlayer-1.21.11-neoforge-2.5.2.jar（Java 21）、
            MuoniumPlayer-26.1.2-fabric-2.5.2.jar（Java 25）、MuoniumPlayer-26.1.2-neoforge-2.5.2.jar（Java 25）、
            MuoniumPlayer-26.2-fabric-2.5.2.jar（Java 25）、MuoniumPlayer-26.2-neoforge-2.5.2.jar（Java 25）、
            MuoniumPlayer-26.3-fabric-2.5.2.jar（Java 25）、MuoniumPlayer-26.3-neoforge-2.5.2.jar（Java 25）。
            Fabric 构建前置 Fabric API 与 Fabric Language Kotlin，Forge 构建前置 Kotlin for Forge，NeoForge 构建前置 Kotlin for Forge。</p>
          </div>
        </div>
      </div>

      <!-- 右：发布说明 -->
      <aside class="dl-notes" data-reveal id="dlNotes">
        <div class="dl-notes-head"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#info"></use></svg> 版本发布说明</div>
        <div id="dlNotesBody"></div>
      </aside>
    </div>

  </div>
</section>

<!-- ============ 还要别的 ============ -->
<section class="band" id="more">
  <div class="wrap">
    <div class="sec-head" data-reveal>
      <div class="eyebrow">Other downloads</div>
      <h2 class="sec-title">还要别的</h2>
      <p class="sec-desc">1.8.9 的存档版和另一个客户端 —— 这两份都不在上面那条多版本线上。</p>
    </div>
    <div class="dgrid">
      <div class="dcard" data-reveal id="legacy-189">
        <h3>还在玩 1.8.9 <span class="pill">已停更 · v1.4.0</span></h3>
        <p>这一条线已经停止更新：最后一个版本是 v1.4.0（2026-08-26 发的），之后不再加功能、也不再修 bug。这份仍然能装能用。</p>
        <div class="pills">
          <span class="pill">Minecraft 1.8.9</span><span class="pill">Forge 11.15.1.2318</span>
          <span class="pill">Java 8</span><span class="pill">约 49 MB</span>
        </div>
        <p>Java 8 请装最新版；已内置 InputFix，与其他中文输入类 Mod 二选一；不支持 OptiFine「快速渲染」，开着会花屏。</p>
        <div class="cta">
          <a class="btn btn-primary btn-sm" href="https://github.com/zihe114514/MuoniumPlayer/releases/download/v1.4.0/MuoniumPlayer-1.4.0.jar" target="_blank" rel="noopener">下载 v1.4.0 jar <svg class="ar ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#download"></use></svg></a>
          <a class="btn btn-ghost btn-sm" href="https://github.com/zihe114514/MuoniumPlayer-multiversion" target="_blank" rel="noopener">更早的版本 <svg class="ar ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#arrow-up-right"></use></svg></a>
        </div>
      </div>
      <div class="dcard" data-reveal id="melodify-dl">
        <h3>想装另一个客户端 <span class="pill">Melodify · v2.2</span></h3>
        <p>同一拨人做的另一个客户端：多一份海外曲库（YouTube Music），加上词云样式（Cadenza）、环境感知切歌（Ambient Mood）和节拍同步（Beat）。房间协议跟这边互通。</p>
        <div class="pills">
          <span class="pill">1.20.1 Fabric</span><span class="pill">1.20.1 Forge</span>
          <span class="pill">1.21.11 Fabric</span><span class="pill">1.21.11 NeoForge</span>
        </div>
        <p>它不维护 26.2 / 26.3。共 4 个包，单个约 60 MB，跟这边共用同一份 Kotlin 前置。</p>
        <div class="cta">
          <a class="btn btn-primary btn-sm" href="https://www.mcmod.cn/class/29602.html" target="_blank" rel="noopener">进 MC 百科取包 <svg class="ar ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg?v=3#download"></use></svg></a>
          <a class="btn btn-ghost btn-sm" href="melodify.html">看 Melodify 文档</a>
        </div>
      </div>
    </div>
    <div class="warnbox" style="margin-top:28px" data-reveal>
      <b>别拿两条线的版本号比新旧。</b>
      1.8.9 那边也发过 <code class="fname">1.4.0</code>，跟多版本线的 1.4.x / 1.6.x 不是同一个东西 —— 认 Minecraft 版本，别认数字。
    </div>
  </div>
</section>'''

DOWNLOAD_JS = '''
<script src="assets/js/dl-center.js?v=7"></script>'''

DOWNLOAD_KEYWORDS = 'MuoniumPlayer 下载,MuoniumPlayer 下载最新版,MuoniumPlayer jar下载,我的世界音乐mod下载,Minecraft 音乐mod下载,MC音乐mod下载,我的世界音乐播放器下载,MC音乐mod免费下载,我的世界mod下载,Minecraft mod下载,音乐mod下载 1.21.1,音乐mod下载 1.20.1,Minecraft 1.21.11 mod下载,我的世界26.2 mod,Minecraft 26.3 mod下载,Fabric 音乐mod,Forge 音乐mod,NeoForge 音乐mod,MC mod Fabric下载,我的世界Fabric mod,MuoniumPlayer 1.8.9,MuoniumPlayer 旧版本,MC音乐mod百度网盘,MuoniumPlayer 夸克网盘,MuoniumPlayer 迅雷,mcmod MuoniumPlayer,Melodify 下载,modernMP 下载,MC音乐mod安卓下载,我的世界手机版音乐mod,MC音乐mod安装教程,mod前置下载,Fabric API下载,Kotlin for Forge下载,Fabric Language Kotlin下载,MuoniumPlayer 前置要求,MuoniumPlayer Java版本,我的世界听歌mod下载,Minecraft 歌词mod下载,一起听mod下载'

DOWNLOAD_JSONLD = '''{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "MuoniumPlayer",
  "applicationCategory": "GameApplication",
  "operatingSystem": "Windows, Linux, macOS, Android",
  "softwareVersion": "2.5.2",
  "datePublished": "2026-11-12",
  "description": "Minecraft 音乐客户端 Mod 下载：支持 MC 1.20.1 / 1.21.1 / 1.21.10 / 1.21.11 / 26.1.2 / 26.2 / 26.3，Fabric / Forge / NeoForge 共 14 个构建，免费。",
  "url": "https://melodifymc.cc.cd/download.html",
  "downloadUrl": "https://melodifymc.cc.cd/download.html",
  "isAccessibleForFree": true,
  "license": "https://opensource.org/licenses/Apache-2.0",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "CNY" },
  "author": { "@type": "Organization", "name": "MuoniumPlayer Team", "url": "https://melodifymc.cc.cd/developers.html" },
  "inLanguage": "zh-CN"
}'''

# ---------------- 输出 ----------------

if __name__ == '__main__':
    force = '--force' in sys.argv
    ok = write('download.html', page(
        '下载 MuoniumPlayer 2.5.2 · Minecraft 音乐 Mod 我的世界音乐播放器',
        '免费下载 MuoniumPlayer 2.5.2：支持 Minecraft 1.20.1 / 1.21.1 / 1.21.10 / 1.21.11 / 26.1.2 / 26.2 / 26.3，Fabric / Forge / NeoForge 共 14 个构建。MC 百科、百度网盘、夸克网盘、迅雷网盘免费取包；高速下载已迁至 QQ 内测群（爱发电 / 微信赞助支持项目后进群取包）。附版本 × 加载器支持矩阵与 Kotlin 前置清单（Fabric API、Fabric Language Kotlin、Kotlin for Forge）。',
        'https://melodifymc.cc.cd/download.html', 'download', DOWNLOAD_BODY,
        extra_scripts=DOWNLOAD_JS,
        canonical='https://melodifymc.cc.cd/download.html',
        keywords=DOWNLOAD_KEYWORDS,
        jsonld=DOWNLOAD_JSONLD),
        force=force)
    print('done.' if ok else 'aborted: download.html 未改动。')
