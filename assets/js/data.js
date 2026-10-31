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
  var NOTES = [
    "2.3.0 是 2.2.0 之后的功能版本，五个 Minecraft 版本、全部加载器同步齐备：",
    "【场景声学】水下音效、空间有回声，播放输出随游戏环境实时变化；混响实测你所在空间的大小、材质与墙面方位，回声带方向；音效调音台新增场景声学子页，可逐项微调或整体关闭；",
    "【3D 歌词翻译行动效】翻译副行在主句下方逐字点亮，扫光、光晕、微飞径迹多种特效独立开关；辉光效果曝光与扩散可调；英文歌主行与翻译行均匀对齐；",
    "【Spotify 设备控制】手机、电脑、游戏互通，新增设备面板互相接管播放；适配 Spotify 接口新规；",
    "【Apple Music 纯 Java 引擎】不再依赖外部工具，装完 Mod 就能用，ffmpeg 成为可选加速组件；榜单封面与时长数据补齐；账号入口并入账号管理面板；",
    "【Gnetum 共存兼容】与 HUD 缓存优化 Mod 同装不再闪烁，首次进世界自动适配；",
    "【修复一批】电台直播流解码、卡片错位、分页漏歌；酷狗概念版会员每日权益自动领取、歌单解析补全；HUD 设置面板右下角缩放角标、文案全面重写；Apple 若干网络与兼容修复。"
  ].join("\n");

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
    var file = "MuoniumPlayer-" + mc + "-" + loaderId + "-2.3.0.jar";
    return {
      key: mc + "-" + loaderId,
      mc: mc,
      loader: loaderId,
      loaderName: loaderName,
      file: file,
      size: "约 12~15 MB",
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
    mcmodPage: DOWNLOAD_PAGE,
    version: "2.3.0",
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
