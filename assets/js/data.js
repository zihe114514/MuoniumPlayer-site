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
    "2.6.0 大版本更新——M3 Expressive 界面换新、可交互灵动岛、跟唱歌词、SMTC 防冻结：",
    "【M3 Expressive】界面全面换新：弹性动效贯穿播放器与全部弹层；播放器场景新增七项表达性提示；加歌单、确认、模型安装、导入、更新提示等弹层统一换用新对话框样式（自适应缩放、成功勾线、弹性入场）；",
    "【灵动岛】切歌、切页、展开收起全程丝滑，开合与换页改由物理弹簧动效驱动；歌词跟唱揭示——唱到哪显示到哪；胶囊宽度可调（160~720），短句自然伸展、长句才滚动；模型推理进度实时展示，完成后气泡提示「下一首就绪」；",
    "【主菜单播放器】主菜单直接按播放器键进播放器，关闭后回到打开前的界面；",
    "【卡点运镜】Hermite 平滑运镜——节拍间镜头过渡带速度样条插值，不在节拍点急停急起；镜头库扩展与环境镜头比例预设；拍点自动取整；",
    "【桌面歌词】新增对齐设置（贴左/居中/贴右，缩放锚点跟随）；歌词排版整体更新（社区贡献者 LPFVG）；",
    "【SMTC】发布管道全链路防冻结：音乐发布到系统浮窗的链路重做，彻底消除远程镜像时画面卡死、音乐照放的事故形态；",
    "【场景声学】站定与移动双姿态差异化采样，混响拟合与双耳空间定位更稳；持续闷音的硬伤根治；",
    "【AUTOMIX】智能动态均衡接入：按低/中/高频冲突动态压低进场曲，默认开启；配对选点链路默认启用；智能混音持续掉帧修复；切曲判定按实际时长精确换算；",
    "【修复】OneConfig 冲突与 ImBlocker 输入法失效（社区贡献者 WJiangzhi）；B 站分 P 时长校准；config 首次加载落盘；",
    "【下载与体验】运行时组件统一下载管理：字体、FFmpeg、人声分离模型、Skija 伴生等集中成清单，状态一目了然、逐项可操作；设置中心升级到 1.9.0；字体选择工作台重构，选中即生效；赞助提示与公告中心。"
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
  var api12110 = api("0.138.4+1.21.10", "https://modrinth.com/mod/fabric-api/versions?g=1.21.10");
  var api2612 = api("0.155.3+26.1.2", "https://modrinth.com/mod/fabric-api/versions?g=26.1.2");

  function b(mc, loaderId, loaderName, java, requires) {
    var file = "MuoniumPlayer-" + mc + "-" + loaderId + "-2.6.0.jar";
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
    b("1.21.10", "fabric", "Fabric", 21, [
      loader("Fabric Loader", "0.17.0+", FABRIC),
      api12110,
      FLK
    ]),
    b("1.21.10", "neoforge", "NeoForge", 21, [
      loader("NeoForge", "21.10.0+", NEO),
      kff("6.0.0+")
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
    b("26.1.2", "fabric", "Fabric", 25, [
      loader("Fabric Loader", "0.18.4+", FABRIC),
      api2612,
      FLK
    ]),
    b("26.1.2", "neoforge", "NeoForge", 25, [
      loader("NeoForge", "26.1.2+", NEO),
      kff("6.3.0+")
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

  var mcList = ["1.20.1", "1.21.1", "1.21.10", "1.21.11", "26.1.2", "26.2", "26.3"];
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
    version: "2.6.0",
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
