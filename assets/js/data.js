/* ============================================================
   下载数据源
   与 tools/update-manifest/update.json 的 channels 一一对应；
   发版时只改这里（latest / page / notes / file / url / requires）。
   ============================================================ */

window.MP_DATA = (function () {
  // 下载统一走 mcmod 页面（用户指定）：jar 直链每次发版失效一次，页面链接稳定
  var DOWNLOAD_PAGE = "https://www.mcmod.cn/class/30544.html";
  // 下载与发布说明统一走 mcmod 页面（不直链到源码仓库）
  var RELEASES = "https://www.mcmod.cn/class/30544.html";
  var NOTES =
    "1.9.0 带来多项重大升级：\n" +
    "【音乐频谱】接入实时音频 FFT 采样，支持 HUD 游戏内全宽底部 64 柱频谱与播放器控制栏微型频谱，跟随主题色彩自适应取色，全屏与背包界面智能避让；\n" +
    "【灵动岛四级调度】灵动岛通知重构为四级优先级抢占队列（HIGH / INSTANT / NORMAL / LOW），支持打断现场记忆与恢复，关键报错强占不漏；\n" +
    "【Automix 进阶与手动混音】点歌后台独立线程取流预备零断音，手动切歌交叠加频谱让位（出场低频 -12dB 让位、新歌带 1.25dB 余量进场），进场人声按帧减除，接缝粒子与交接环视觉动效；\n" +
    "【性能与流畅度优化】弹簧动画解析导数与零计算休眠，Skia 原生 TextBlob 布局 LRU 缓存，贴图直接内存复用与后台上传 tick 软预算，全屏歌词空闲协作预热；\n" +
    "【侧栏无闪断导航】左栏 FLIP 平滑过渡，搜索框跨组件树重建复用（保留文字/光标/焦点），NavigationRequestGate 票据机制防异步乱序覆盖；\n" +
    "【液态透镜真玻璃】真玻璃重做为整面液态透镜（squircle 物理距离场折射），全界面与灵动岛实时物理折射，解决 1.21.11 发黑与 1.20.1/1.21.1 闪烁；二级弹窗全量 NcmSheet 规范化与 PLATE/SHEET/RIM 边缘光分档；\n" +
    "【系统播放器镜像】支持 Windows SMTC，键盘多媒体键、耳机键与系统媒体浮层无缝联动；\n" +
    "【HUD 与界面】设置页重构为 7 大类并接入 ModernUI 渲染，私人 FM 升级为 Hero 唱片卡，新增 Mu 本地歌单与下一首播放；\n" +
    "【一起听 v2】队列插队/点歌/歌单三档优先级，支持整张灌歌单；分层代解析与跨平台救援（L0 原链 -> L1 VIP 贡献 -> L2 LX 自定义脚本 -> L3 跨平台检索替换与派单），答不上立刻弃权不干等，老玩家默认开启贡献；音频预热与单曲预分析；个人暂停与时钟静默窗；\n" +
    "【新版本与环境】新增 Minecraft 26.3（Fabric / NeoForge），JNA 嵌入版对齐 MC 原生 5.17.0。";

  var FLK = {
    name: "Fabric Language Kotlin",
    min: "1.13.12+kotlin.2.4.0",
    url: "https://modrinth.com/mod/fabric-language-kotlin"
  };
  function api(v, url) {
    return { name: "Fabric API", min: v, url: url };
  }
  function kff(v) {
    return {
      name: "Kotlin for Forge",
      min: v,
      url: "https://www.curseforge.com/minecraft/mc-mods/kotlin-for-forge"
    };
  }
  function loader(name, min, url) {
    return { name: name, min: min, url: url };
  }
  var FABRIC = "https://fabricmc.net/use/installer/";
  var FORGE = "https://files.minecraftforge.net/net/minecraftforge/forge/";
  var NEO = "https://neoforged.net/";

  var api1201 = api("0.92.11+1.20.1", "https://modrinth.com/mod/fabric-api/versions?g=1.20.1");
  var api1211 = api("0.116.15+1.21.1", "https://modrinth.com/mod/fabric-api/versions?g=1.21.1");
  var api12111 = api("0.141.6+1.21.11", "https://modrinth.com/mod/fabric-api/versions?g=1.21.11");
  var api262 = api("0.158.0+26.2", "https://modrinth.com/mod/fabric-api/versions?g=26.2");
  var api263 = api("0.161.0+26.3", "https://modrinth.com/mod/fabric-api/versions?g=26.3");

  function b(mc, loaderId, loaderName, java, requires) {
    var file = "MuoniumPlayer-" + mc + "-" + loaderId + "-1.9.0.jar";
    return {
      key: mc + "-" + loaderId,
      mc: mc,
      loader: loaderId,
      loaderName: loaderName,
      file: file,
      size: "约 54~56 MB",
      java: java,
      requires: requires,
      page: RELEASES,
      url: DOWNLOAD_PAGE,
      notes: NOTES
    };
  }

  var builds = [
    b("1.20.1", "fabric", "Fabric", 17, [
      loader("Fabric Loader", "0.18.2+", FABRIC),
      api1201,
      FLK
    ]),
    b("1.20.1", "forge", "Forge", 17, [
      loader("Forge", "1.20.1-47.0.0+", FORGE),
      kff("4.3.0+")
    ]),
    b("1.21.1", "fabric", "Fabric", 21, [
      loader("Fabric Loader", "0.15.11+", FABRIC),
      api1211,
      FLK
    ]),
    b("1.21.1", "neoforge", "NeoForge", 21, [
      loader("NeoForge", "21.1.0+", NEO),
      kff("5.4.0+")
    ]),
    b("1.21.11", "fabric", "Fabric", 21, [
      loader("Fabric Loader", "0.17.3+", FABRIC),
      api12111,
      FLK
    ]),
    b("1.21.11", "neoforge", "NeoForge", 21, [
      loader("NeoForge", "21.11.0+", NEO),
      kff("6.0.0+")
    ]),
    b("26.2", "fabric", "Fabric", 25, [
      loader("Fabric Loader", "0.18.4+", FABRIC),
      api262,
      FLK
    ]),
    b("26.2", "neoforge", "NeoForge", 25, [
      loader("NeoForge", "26.2.0+", NEO),
      kff("6.3.0+")
    ]),
    b("26.3", "fabric", "Fabric", 25, [
      loader("Fabric Loader", "0.19.3+", FABRIC),
      api263,
      FLK
    ]),
    b("26.3", "neoforge", "NeoForge", 25, [
      loader("NeoForge", "26.3.0.0-beta+", NEO),
      kff("6.3.0+")
    ])
  ];

  var mcList = ["1.20.1", "1.21.1", "1.21.11", "26.2", "26.3"];
  var map = {};
  builds.forEach(function (x) { map[x.key] = x; });

  // ===== Melodify / modernMP（姊妹项目：海外曲库 + 词云 + 环境感知 + 节拍感知 + 一起听）=====
  var MP_PAGE = "https://www.mcmod.cn/class/29602.html"; // Melodify 在 MC 百科的下载/说明页
  var MP_VERSION = "2.2";
  var MP_NOTES =
    "v2.2 带来深度升级：新增 YouTube Music 音源支持（1.21.11）；「一起听歌单」独立成栏，支持整张灌歌单与队列插队/点歌/歌单三档优先级；" +
    "房间队列音频预热与单曲预分析（RoomAudioPreloader）；平台身份三档自报（覆盖 14 家音源）；" +
    "Automix 补齐 AutoCue 接缝候选打分与 Flow 智能排列；全面对接服务端分层代解析与跨平台救援契约；同房间与 MuoniumPlayer 完美互通。";
  var MP_BUILDS = [
    { file: "musicplayer-1.20.1-fabric-2.2.jar", mc: "1.20.1", loader: "fabric",  loaderName: "Fabric", size: "约 60 MB" },
    { file: "musicplayer-1.20.1-forge-2.2.jar",   mc: "1.20.1", loader: "forge",   loaderName: "Forge",  size: "约 60 MB" },
    { file: "musicplayer-1.21.11-fabric-2.2.jar", mc: "1.21.11", loader: "fabric", loaderName: "Fabric", size: "约 60 MB" },
    { file: "musicplayer-1.21.11-neoforge-2.2.jar", mc: "1.21.11", loader: "neoforge", loaderName: "NeoForge", size: "约 60 MB" }
  ];

  return {
    version: "1.9.0",
    releases: RELEASES,
    downloadPage: DOWNLOAD_PAGE,
    repo: "https://www.mcmod.cn/class/30544.html",
    notes: NOTES,
    mcList: mcList,
    builds: builds,
    get: function (mc, loader) { return map[mc + "-" + loader]; },
    loadersOf: function (mc) {
      return builds.filter(function (x) { return x.mc === mc; });
    },
    // Melodify (modernMP) 独立信息
    melodify: {
      version: MP_VERSION,
      page: MP_PAGE,
      notes: MP_NOTES,
      builds: MP_BUILDS
    }
  };
})();
