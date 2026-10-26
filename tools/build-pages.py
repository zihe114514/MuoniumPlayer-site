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
      <span class="bt"><b>MuoniumPlayer</b><em>v2.1.0 · Apache-2.0</em></span>
    </a>
    <button class="nav-toggle" aria-label="菜单" aria-expanded="false"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#menu"></use></svg></button>
    <nav class="nav-links" aria-label="主导航">
{chr(10).join(items)}
    </nav>
    <a class="nav-cta" href="download.html">获取 <svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#download"></use></svg></a>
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
          <a href="https://www.mcmod.cn/class/30544.html" target="_blank" rel="noopener" aria-label="MC 百科" title="MC 百科"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#book"></use></svg></a>
          <a href="https://qm.qq.com/q/uNHkCoTusU" target="_blank" rel="noopener" aria-label="QQ 交流群" title="QQ 交流群"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#message"></use></svg></a>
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
          <li><a href="https://www.mcmod.cn/class/30544.html" target="_blank" rel="noopener">MC 百科<svg class="ext ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#arrow-up-right"></use></svg></a></li>
        </ul>
      </div>
    </div>
    <div class="foot-bottom">
      <span>© 2026 MuoniumPlayer Team. 保留所有权利。Minecraft 是 Mojang AB 的商标，本项目与 Mojang AB 无关。</span>
      <span class="info">
        <span>v2.1.0 · Apache-2.0</span>
        <span>构建: 2026-10-25</span>
      </span>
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
<link rel="stylesheet" href="assets/css/site.css?v=5">
</head>'''

def scripts(extra=''):
    return f'''<script src="assets/js/data.js"></script>{extra}
<script src="assets/js/site.js?v=5"></script>'''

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

DOWNLOAD_BODY = '''<!-- ============ 下载中心 ============ -->
<section class="page-head">
  <div class="wrap">
    <div class="eyebrow" data-reveal>Download Center</div>
    <h1 data-reveal>获取 MuoniumPlayer</h1>
    <p class="lead" data-reveal>五个 Minecraft 版本、全部加载器。免费渠道按所选版本取包；官方高速下载请在资源站独立选择资源。</p>
  </div>
</section>

<section class="dl-page" style="padding-top:0">
  <div class="wrap">

    <div class="dl-tabs" data-reveal role="tablist" aria-label="客户端版本">
      <button class="dl-tab on" type="button" role="tab" aria-selected="true" data-tab="muonium">MuoniumPlayer <span style="opacity:.6">2.1.0</span></button>
      <button class="dl-tab" type="button" role="tab" aria-selected="false" data-tab="melodify">Melodify <span style="opacity:.6">2.2</span></button>
    </div>

    <div class="dl-layout">
      <!-- 左：版本与文件 -->
      <div>
        <div class="dl-card" data-reveal>
          <div class="dl-ver-row">
            <span class="dl-ver">2.1.0</span>
            <span class="dl-date">发布于 2026-10-25</span>
          </div>
          <p class="dl-sub">Minecraft <b>1.20.1 / 1.21.1 / 1.21.11 / 26.2 / 26.3</b> · 纯客户端 Mod，普通播放服务器不用装</p>

          <div class="dl-selects">
            <div class="sel sel-wrap" id="selMc">
              <span class="sel-lab">Minecraft 版本</span>
              <button class="sel-btn" type="button" aria-haspopup="listbox" aria-expanded="false">
                <span class="sel-val">1.21.1</span><span class="ico" aria-hidden="true"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#chevron-down"></use></svg></span>
              </button>
              <div class="sel-menu" role="listbox"></div>
            </div>
            <div class="sel sel-wrap" id="selLoader">
              <span class="sel-lab">加载器</span>
              <button class="sel-btn" type="button" aria-haspopup="listbox" aria-expanded="false">
                <span class="sel-val">Fabric</span><span class="ico" aria-hidden="true"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#chevron-down"></use></svg></span>
              </button>
              <div class="sel-menu" role="listbox"></div>
            </div>
          </div>

          <!-- 官方高速下载 -->
          <div class="dl-vip" data-reveal>
            <div class="dl-vip-main">
              <span class="dl-vip-ic" aria-hidden="true"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#bolt"></use></svg></span>
              <div class="dl-vip-tx">
                <span class="dl-vip-label">官方服务器 · 赞助解锁</span>
                <h3>官方高速下载</h3>
                <p>通过官方服务器分发。前往资源站单次赞助满 2 元后，按站内指引解锁高速下载。</p>
              </div>
            </div>
            <a class="btn btn-primary btn-sm" href="https://filevip.melodifymc.cc.cd/" target="_blank" rel="noopener noreferrer">前往高速下载站 <svg class="ar ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#download"></use></svg></a>
            <p class="dl-vip-note">资源站独立选择资源，请核对版本和加载器；不赞助也可使用下方免费渠道。</p>
          </div>

          <!-- 网盘渠道 -->
          <div class="dl-net">
            <span class="dl-net-ic" aria-hidden="true"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#cloud"></use></svg></span>
            <div class="dl-net-tx">
              <b>网盘下载</b>
              <span>国内用户推荐，下载更稳定 · 与 MC 百科同一份 jar</span>
            </div>
            <div class="dl-net-btns">
              <a class="net-btn" href="https://pan.baidu.com/s/5sHxOzLDNkoFuY-Brygkd_g" target="_blank" rel="noopener" referrerpolicy="no-referrer"><img src="assets/img/brands/baidu-pan.png" alt="" width="16" height="16">百度网盘</a>
              <a class="net-btn" href="https://pan.quark.cn/s/8b69a95da26c" target="_blank" rel="noopener" referrerpolicy="no-referrer"><img src="assets/img/brands/quark.png" alt="" width="16" height="16">夸克网盘</a>
              <a class="net-btn" href="https://pan.xunlei.com/s/VP0Cn_N7KwlvOXqeCY-Td3G5A1?pwd=mfhp#" target="_blank" rel="noopener" referrerpolicy="no-referrer"><img src="assets/img/brands/xunlei.png" alt="" width="16" height="16">迅雷网盘</a>
              <button class="net-btn" type="button" data-copy="" data-copy-text="mfhp"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#copy"></use></svg> 迅雷码 mfhp</button>
            </div>
          </div>

          <div class="dl-filelist-lab"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#download"></use></svg> 下载文件列表</div>
          <div class="dl-filelist" id="dlFiles"></div>

          <div class="dl-hint" style="margin-top:20px">
            Kotlin 前置不再随 Mod 打包 —— 缺任意一项的表现是游戏直接启动失败。
            必备前置已按所选版本列在右侧说明里。
          </div>
        </div>

        <div class="warnbox" data-reveal style="margin-top:24px">
          <b>下方四个免费渠道是同一份文件</b>，没有哪个「更新一点」。整包下完再放进
          <code class="fname">.minecraft/mods/</code> —— 边下边玩或第三方工具续传，偶发会拿到不完整的 jar。
        </div>
      </div>

      <!-- 右：发布说明 -->
      <aside class="dl-notes" data-reveal id="dlNotes">
        <div class="dl-notes-head"><svg class="ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#info"></use></svg> 版本发布说明</div>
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
          <a class="btn btn-primary btn-sm" href="https://github.com/zihe114514/MuoniumPlayer/releases/download/v1.4.0/MuoniumPlayer-1.4.0.jar" target="_blank" rel="noopener">下载 v1.4.0 jar <svg class="ar ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#download"></use></svg></a>
          <a class="btn btn-ghost btn-sm" href="https://github.com/zihe114514/MuoniumPlayer" target="_blank" rel="noopener">更早的版本 <svg class="ar ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#arrow-up-right"></use></svg></a>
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
          <a class="btn btn-primary btn-sm" href="https://www.mcmod.cn/class/29602.html" target="_blank" rel="noopener">进 MC 百科取包 <svg class="ar ui-icon" aria-hidden="true" focusable="false"><use href="assets/img/icons.svg#download"></use></svg></a>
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
<script src="assets/js/dl-center.js?v=2"></script>'''

# ---------------- 输出 ----------------

if __name__ == '__main__':
    write('download.html', page(
        '下载 MuoniumPlayer 2.1.0 · Minecraft 音乐播放器 Mod',
        '下载 MuoniumPlayer：支持 Minecraft 1.20.1 / 1.21.1 / 1.21.11 / 26.2 / 26.3。MC 百科与三个网盘提供免费渠道，也可前往官方资源站赞助满 2 元解锁高速下载。',
        'https://melodifymc.cc.cd/download.html', 'download', DOWNLOAD_BODY, extra_scripts=DOWNLOAD_JS))
    print('done.')
