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
    ]
    return f'''<header class="nav">
  <div class="nav-in">
    <a class="brand" href="index.html">
      <img src="assets/img/logo.svg" alt=""> MuoniumPlayer <em>v2.1.0</em>
    </a>
    <button class="nav-toggle" aria-label="菜单" aria-expanded="false">☰</button>
    <nav class="nav-links" aria-label="主导航">
{chr(10).join(items)}
    </nav>
    <a class="nav-cta" href="download.html">下载 <span aria-hidden="true">↓</span></a>
  </div>
</header>'''

def footer():
    return '''<footer>
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        <a class="brand" href="index.html">
          <img src="assets/img/logo.svg" alt=""> MuoniumPlayer
        </a>
        <p>把音乐装进 Minecraft。MuoniumPlayer v2.1.0 · Melodify v2.2 · MusicParty v1.3.0 · Apache License 2.0。</p>
      </div>
      <div>
        <h4>产品</h4>
        <ul>
          <li><a href="download.html">下载</a></li>
          <li><a href="docs.html">文档</a></li>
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
        <h4>相关</h4>
        <ul>
          <li><a href="about.html#community">交流群</a></li>
          <li><a href="developers.html">开发者</a></li>
          <li><a href="sponsor.html">赞助与感谢榜</a></li>
          <li><a href="about.html#license">授权与致谢</a></li>
          <li><a href="https://www.mcmod.cn/class/30544.html" target="_blank" rel="noopener">MC 百科 ↗</a></li>
        </ul>
      </div>
    </div>
    <div class="foot-bottom">
      <span>© 2026 MuoniumPlayer · 作者 云杉、心事抱抱、N0ne、eyz2021 · Apache License 2.0</span>
      <span>音频由各平台 CDN 直发 · 凭据只留在你自己的电脑上</span>
    </div>
  </div>
</footer>'''

def head(title, desc, og_url, og_type='website', extra=''):
    return f'''<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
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
<link rel="icon" href="assets/img/logo.svg" type="image/svg+xml">
{extra}<link rel="stylesheet" href="assets/css/fonts.css">
<link rel="stylesheet" href="assets/css/tokens.css">
<link rel="stylesheet" href="assets/css/site.css">
</head>'''

def scripts(extra=''):
    return f'''<script src="assets/js/data.js"></script>{extra}
<script src="assets/js/site.js"></script>'''

def page(title, desc, og_url, cur, body, og_type='website', extra_head='', extra_scripts=''):
    return f'''<!DOCTYPE html>
<html lang="zh-CN">
{head(title, desc, og_url, og_type, extra_head)}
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

def write(name, content):
    p = os.path.join(ROOT, name)
    io.open(p, 'w', encoding='utf-8', newline='\n').write(content)
    print('written', name, len(content), 'bytes')

# ---------------- 下载页 ----------------

DOWNLOAD_BODY = '''<!-- ============ 下载 ============ -->
<section class="page-head">
  <div class="wrap">
    <div class="eyebrow" data-reveal>Download · v2.1.0</div>
    <h1 data-reveal>下载 MuoniumPlayer</h1>
    <p class="lead" data-reveal>选你的 Minecraft 版本和加载器 —— 文件名、取包入口和必须的前置，一次给全。四个入口是同一份 jar，哪个方便用哪个。</p>
  </div>
</section>

<section style="padding-top:0">
  <div class="wrap">
    <div class="dl-status" data-reveal>
      <div class="dock-row">
        <div class="dock-lab">Minecraft 版本</div>
        <div class="vchips" id="mcChips"></div>
      </div>
      <div class="dock-row">
        <div class="dock-lab">加载器</div>
        <div class="vchips" id="loaderChips"></div>
      </div>
      <div class="dl-facts">
        <span class="pill" id="dlJava">Java 21</span>
        <span class="pill">约 12~15 MB</span>
        <span class="pill">Windows / Linux / 安卓启动器</span>
        <span class="pill">纯客户端 · 服务器不用装</span>
      </div>
      <div class="dl-reqs" id="dlReqs"></div>
      <div class="dl-hint">Kotlin 前置不再随 Mod 打包 —— 缺任意一项的表现是游戏直接启动失败。</div>
      <div class="dl-file-line">
        <code class="fname" id="dlFileName">MuoniumPlayer-1.21.1-fabric-2.1.0.jar</code>
        <button class="btn btn-ghost btn-sm" type="button" data-copy="#dlFileName">复制文件名</button>
      </div>
      <div class="dl-channels">
        <div class="dock-lab">取包渠道 · 四个入口是同一份 jar，主发在 MC 百科，网盘为镜像</div>
        <div class="dl-chip-row">
          <a class="btn btn-primary" id="dockDownload" href="https://www.mcmod.cn/class/30544.html" target="_blank" rel="noopener" referrerpolicy="no-referrer"><img class="btn-ico" src="assets/img/brands/mcmod.png" alt="" width="18" height="18">MC 百科（主发） <span class="ar" aria-hidden="true">→</span></a>
          <a class="btn btn-ghost btn-sm" href="https://pan.xunlei.com/s/VP0Cn_N7KwlvOXqeCY-Td3G5A1?pwd=mfhp#" target="_blank" rel="noopener" referrerpolicy="no-referrer"><img class="btn-ico" src="assets/img/brands/xunlei.png" alt="" width="18" height="18">迅雷网盘</a>
          <a class="btn btn-ghost btn-sm" href="https://pan.baidu.com/s/5sHxOzLDNkoFuY-Brygkd_g" target="_blank" rel="noopener" referrerpolicy="no-referrer"><img class="btn-ico" src="assets/img/brands/baidu-pan.png" alt="" width="18" height="18">百度网盘</a>
          <a class="btn btn-ghost btn-sm" href="https://pan.quark.cn/s/8b69a95da26c" target="_blank" rel="noopener" referrerpolicy="no-referrer"><img class="btn-ico" src="assets/img/brands/quark.png" alt="" width="18" height="18">夸克网盘</a>
          <button class="btn btn-ghost btn-sm" type="button" data-copy="" data-copy-text="mfhp">复制迅雷提取码 mfhp</button>
        </div>
        <p class="dl-hint">MC 百科词条页内也提供各网盘的转载入口；打不开时可换任一镜像，文件一致。</p>
      </div>
      <noscript><p class="dl-hint">选择器需要 JavaScript。十个构建的文件名都列在下面的表里，取包统一走 <a href="https://www.mcmod.cn/class/30544.html" target="_blank" rel="noopener">MC 百科这一页</a>。</p></noscript>
    </div>
  </div>
</section>

<section class="band" id="matrix">
  <div class="wrap">
    <div class="sec-head" data-reveal>
      <div class="eyebrow">All builds</div>
      <h2 class="sec-title">十个构建一览</h2>
      <p class="sec-desc">文件名里带 MC 版本号是必要的：1.21.1 和 1.21.11 只差一个字符，不带的话两份产物会同名互相覆盖。</p>
    </div>
    <div class="tbl-wrap" data-reveal>
      <table>
        <thead>
          <tr><th>Minecraft</th><th>加载器</th><th>文件名</th><th>Java</th><th>关键前置</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>1.20.1</strong></td><td>Fabric</td><td><code>MuoniumPlayer-1.20.1-fabric-2.1.0.jar</code></td><td>17</td><td>Fabric API 0.92.11+ · FLK 1.13.12+</td></tr>
          <tr><td><strong>1.20.1</strong></td><td>Forge</td><td><code>MuoniumPlayer-1.20.1-forge-2.1.0.jar</code></td><td>17</td><td>Forge 47.0.0+ · Kotlin for Forge 4.3.0+</td></tr>
          <tr><td><strong>1.21.1</strong></td><td>Fabric</td><td><code>MuoniumPlayer-1.21.1-fabric-2.1.0.jar</code></td><td>21</td><td>Fabric API 0.116.15+ · FLK 1.13.12+</td></tr>
          <tr><td><strong>1.21.1</strong></td><td>NeoForge</td><td><code>MuoniumPlayer-1.21.1-neoforge-2.1.0.jar</code></td><td>21</td><td>NeoForge 21.1.0+ · Kotlin for Forge 5.4.0+</td></tr>
          <tr><td><strong>1.21.11</strong></td><td>Fabric</td><td><code>MuoniumPlayer-1.21.11-fabric-2.1.0.jar</code></td><td>21</td><td>Fabric API 0.141.6+ · FLK 1.13.12+</td></tr>
          <tr><td><strong>1.21.11</strong></td><td>NeoForge</td><td><code>MuoniumPlayer-1.21.11-neoforge-2.1.0.jar</code></td><td>21</td><td>NeoForge 21.11.0+ · Kotlin for Forge 6.0.0+</td></tr>
          <tr><td><strong>26.2</strong></td><td>Fabric</td><td><code>MuoniumPlayer-26.2-fabric-2.1.0.jar</code></td><td>25</td><td>Fabric API 0.158.0+ · FLK 1.13.12+</td></tr>
          <tr><td><strong>26.2</strong></td><td>NeoForge</td><td><code>MuoniumPlayer-26.2-neoforge-2.1.0.jar</code></td><td>25</td><td>NeoForge 26.2.0+ · Kotlin for Forge 6.3.0+</td></tr>
          <tr><td><strong>26.3</strong></td><td>Fabric</td><td><code>MuoniumPlayer-26.3-fabric-2.1.0.jar</code></td><td>25</td><td>Fabric API 0.161.0+ · FLK 1.13.12+</td></tr>
          <tr><td><strong>26.3</strong></td><td>NeoForge</td><td><code>MuoniumPlayer-26.3-neoforge-2.1.0.jar</code></td><td>25</td><td>NeoForge 26.3.0.0-beta+ · Kotlin for Forge 6.3.0+</td></tr>
        </tbody>
      </table>
    </div>
    <div style="max-width:820px;display:grid;gap:12px" data-reveal>
      <p class="dl-hint"><b>2.1.0 亮点</b>：3D 世界歌词新增心象词云与绘光动效、触屏手势全面跟手、游戏内 Ctrl+F 快捷搜索、HUD 设置 12 页收成 7 页、安卓 MobileGL 显示修复 —— 逐条改动看<a class="lk" href="changelog.html">更新日志</a>。</p>
      <p class="dl-hint">整包下完再放进 <code class="fname">.minecraft/mods/</code> —— 边下边玩或第三方工具续传，偶发会拿到不完整的 jar，表现是启动直接报错。</p>
      <p class="dl-hint">单 jar 约 12~15 MB：图形渲染引擎与音频解码器装在包里，界面字体、脚本转译器与图形原生库在首次需要时自动下载（进度与结果写在游戏内提示上），这个体积是正常的。</p>
      <p class="dl-hint">两个可选组件：<b>OneConfig 或 ModernUI</b> 把 HUD 设置挪到那边调（OneConfig 面向 Fabric 1.21.1 / 1.21.11 / 26.2 / 26.3；ModernUI 面板编进 Fabric 1.20.1 / 1.21.1 / 1.21.11）；<b>FFmpeg</b> 支持动态封面、特殊音频容器和哔哩哔哩解析，放系统 PATH 或 <code class="fname">config/muonium/bin/</code>。不装也能正常听歌。</p>
    </div>
  </div>
</section>

<section id="more">
  <div class="wrap">
    <div class="sec-head" data-reveal>
      <div class="eyebrow">Other downloads</div>
      <h2 class="sec-title">还要别的</h2>
      <p class="sec-desc">1.8.9 的存档版和另一个客户端 —— 这两份都不在上面那条多版本线上。</p>
    </div>
    <div class="dgrid">
      <div class="dcard" data-reveal id="legacy-189">
        <h3>还在玩 1.8.9 <span class="pill">已停更 · v1.4.0</span></h3>
        <p>这一条线已经停止更新：最后一个版本是 v1.4.0（2026-08-26 发的），之后不再加功能、也不再修 bug。这份仍然能装能用，想要老版本的味道可以下它。</p>
        <div class="pills">
          <span class="pill">Minecraft 1.8.9</span><span class="pill">Forge 11.15.1.2318</span>
          <span class="pill">Java 8</span><span class="pill">约 49 MB</span>
        </div>
        <p>Java 8 请装最新版；已内置 InputFix，与其他中文输入类 Mod 二选一；不支持 OptiFine「快速渲染」，开着会花屏。</p>
        <div class="cta">
          <a class="btn btn-primary btn-sm" href="https://github.com/zihe114514/MuoniumPlayer/releases/download/v1.4.0/MuoniumPlayer-1.4.0.jar" target="_blank" rel="noopener">下载 v1.4.0 jar <span class="ar" aria-hidden="true">↗</span></a>
          <a class="btn btn-ghost btn-sm" href="https://github.com/zihe114514/MuoniumPlayer" target="_blank" rel="noopener">更早的版本 <span class="ar" aria-hidden="true">↗</span></a>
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
          <a class="btn btn-primary btn-sm" href="https://www.mcmod.cn/class/29602.html" target="_blank" rel="noopener">进 MC 百科取包 <span class="ar" aria-hidden="true">→</span></a>
          <a class="btn btn-ghost btn-sm" href="melodify.html">看 Melodify 文档</a>
        </div>
      </div>
    </div>
    <div class="warnbox" style="margin-top:28px" data-reveal>
      <b>别拿两条线的版本号比新旧。</b>
      1.8.9 那边也发过 <code class="fname">1.4.0</code>，跟多版本线的 1.4.x / 1.6.x 不是同一个东西 —— 认 Minecraft 版本，别认数字。
      配置也不通用：1.8.9 的配置在游戏根目录，新版本全部收进了 <code class="fname">config/muonium/</code>。
    </div>
  </div>
</section>'''

DOWNLOAD_JS = '''
<script src="assets/js/dl-page.js"></script>'''

# ---------------- 输出 ----------------

if __name__ == '__main__':
    write('download.html', page(
        '下载 MuoniumPlayer 2.1.0 · Minecraft 音乐播放器 Mod',
        '下载 MuoniumPlayer：支持 Minecraft 1.20.1 / 1.21.1 / 1.21.11 / 26.2 / 26.3 的 Fabric 与 Forge / NeoForge，MC 百科与三个网盘同步提供，含完整前置清单与文件名对照。',
        'https://melodifymc.cc.cd/download.html', 'download', DOWNLOAD_BODY, extra_scripts=DOWNLOAD_JS))
    print('done.')
