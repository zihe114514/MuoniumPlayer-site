#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 build-pages.py 的 DOWNLOAD_BODY 换成「下载中心」版式，并新增 dl-center.js 支持。"""
import io, re

P = 'tools/build-pages.py'
s = io.open(P, encoding='utf-8').read()

start = s.index("DOWNLOAD_BODY = '''")
end = s.index("DOWNLOAD_JS = '''")
old = s[start:end]

NEW = '''DOWNLOAD_BODY = \'\'\'<!-- ============ 下载中心 ============ -->
<section class="page-head">
  <div class="wrap">
    <div class="eyebrow" data-reveal>Download Center</div>
    <h1 data-reveal>获取 MuoniumPlayer</h1>
    <p class="lead" data-reveal>五个 Minecraft 版本、全部加载器，同一份 jar。选好版本，从任一渠道取包。</p>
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
          <p class="dl-sub">Minecraft <b>1.20.1 / 1.21.1 / 1.21.11 / 26.2 / 26.3</b> · 纯客户端 Mod，服务器不用装</p>

          <div class="dl-selects">
            <div class="sel sel-wrap" id="selMc">
              <span class="sel-lab">Minecraft 版本</span>
              <button class="sel-btn" type="button" aria-haspopup="listbox" aria-expanded="false">
                <span class="sel-val">1.21.1</span><span class="ico" aria-hidden="true">▾</span>
              </button>
              <div class="sel-menu" role="listbox"></div>
            </div>
            <div class="sel sel-wrap" id="selLoader">
              <span class="sel-lab">加载器</span>
              <button class="sel-btn" type="button" aria-haspopup="listbox" aria-expanded="false">
                <span class="sel-val">Fabric</span><span class="ico" aria-hidden="true">▾</span>
              </button>
              <div class="sel-menu" role="listbox"></div>
            </div>
          </div>

          <!-- 网盘渠道 -->
          <div class="dl-net">
            <span class="dl-net-ic" aria-hidden="true">☁</span>
            <div class="dl-net-tx">
              <b>网盘下载</b>
              <span>国内用户推荐，下载更稳定 · 与 MC 百科同一份 jar</span>
            </div>
            <div class="dl-net-btns">
              <a class="net-btn" href="https://pan.baidu.com/s/5sHxOzLDNkoFuY-Brygkd_g" target="_blank" rel="noopener" referrerpolicy="no-referrer"><img src="assets/img/brands/baidu-pan.png" alt="" width="16" height="16">百度网盘</a>
              <a class="net-btn" href="https://pan.quark.cn/s/8b69a95da26c" target="_blank" rel="noopener" referrerpolicy="no-referrer"><img src="assets/img/brands/quark.png" alt="" width="16" height="16">夸克网盘</a>
              <a class="net-btn" href="https://pan.xunlei.com/s/VP0Cn_N7KwlvOXqeCY-Td3G5A1?pwd=mfhp#" target="_blank" rel="noopener" referrerpolicy="no-referrer"><img src="assets/img/brands/xunlei.png" alt="" width="16" height="16">迅雷网盘</a>
              <button class="net-btn" type="button" data-copy="" data-copy-text="mfhp">迅雷码 mfhp</button>
            </div>
          </div>

          <div class="dl-filelist-lab"><span aria-hidden="true">↓</span> 下载文件列表</div>
          <div class="dl-filelist" id="dlFiles"></div>

          <div class="dl-hint" style="margin-top:20px">
            Kotlin 前置不再随 Mod 打包 —— 缺任意一项的表现是游戏直接启动失败。
            必备前置已按所选版本列在右侧说明里。
          </div>
        </div>

        <div class="warnbox" data-reveal style="margin-top:24px">
          <b>四个渠道是同一份文件</b>，没有哪个「更新一点」。整包下完再放进
          <code class="fname">.minecraft/mods/</code> —— 边下边玩或第三方工具续传，偶发会拿到不完整的 jar。
        </div>
      </div>

      <!-- 右：发布说明 -->
      <aside class="dl-notes" data-reveal id="dlNotes">
        <div class="dl-notes-head"><i aria-hidden="true">ⓘ</i> 版本发布说明</div>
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
    </div>
  </div>
</section>\'\'\'

'''
s = s[:start] + NEW + s[end:]

# DOWNLOAD_JS 追加下载中心脚本
s = s.replace("DOWNLOAD_JS = '''\n<script src=\"assets/js/dl-page.js\"></script>'''",
              "DOWNLOAD_JS = '''\n<script src=\"assets/js/dl-center.js\"></script>'''")
io.open(P, 'w', encoding='utf-8', newline='\n').write(s)
print('DOWNLOAD_BODY replaced')
