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
    "2.8.0 Beta 预览版更新——整体提速将近 4 倍，中继一起听、快捷键随处可用：",
    "【快将近 4 倍】翻歌单、切歌、滚动歌词、加载封面，综合体验比上一版快了将近 4 倍：长歌单不再越滚越卡，滚轮和拖动滚动条更跟手；切歌和换歌词不再一卡一卡，3D 歌词长句更顺；同一首歌的封面在多个页面同时出现时只加载一次，封面、自动配色和模糊背景都来得更快。",
    "【一起听】新增中继房间：房主不用开端口、不用管公网地址，开房后把 6 位房间号告诉朋友就能加入；房主下线房间自动解散。",
    "【快捷键】上一首 / 下一首 / 暂停在主菜单、暂停菜单、设置页等任意界面都能用，打字和改键时不会误触发。",
    "【播放与缓存】新增「仅内存播放」，在线歌曲边听边播、不在硬盘留下缓存；缓存占用可按歌曲 / 封面 / 歌词 / 混音分类清理，也能自己选缓存文件夹。",
    "【更顺手】搜索框更宽、热搜前三高亮；歌单卡片和标题不再重叠；开着光影也能正常看到 3D 歌词（「更激进的适配」默认开启，被其它界面挡住时可在 全局设置 → 3D 歌词 里关掉）；酷狗扫码时「标准版 / 概念版」挪到最上面，先选对再扫码。",
    "【修复】播放记忆超过 1000 首时重启后续播位置错位；连续快速切歌时下一首的准备会被上一首打断。",
    "本版为 Beta 预览版，如遇问题请先用回 2.7.5；七个 Minecraft 版本同步到 2.8.0，共提供 14 个构建。"
  ].join("\n");

  function api(v, url) {
    return { name: "Fabric API", min: v, url: url };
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
    var file = "MuoniumPlayer-" + mc + "-" + loaderId + "-2.8.0-beta.jar";
    return {
      key: mc + "-" + loaderId,
      mc: mc,
      loader: loaderId,
      loaderName: loaderName,
      file: file,
      size: "约 19~23 MB",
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
      api1201
    ]),
    b("1.20.1", "forge", "Forge", 17, [
      loader("Forge", "1.20.1-47.0.0+", FORGE)
    ]),
    b("1.21.1", "fabric", "Fabric", 21, [
      loader("Fabric Loader", "0.15.11+", FABRIC),
      api1211
    ]),
    b("1.21.1", "neoforge", "NeoForge", 21, [
      loader("NeoForge", "21.1.0+", NEO)
    ]),
    b("1.21.10", "fabric", "Fabric", 21, [
      loader("Fabric Loader", "0.17.0+", FABRIC),
      api12110
    ]),
    b("1.21.10", "neoforge", "NeoForge", 21, [
      loader("NeoForge", "21.10.0+", NEO)
    ]),
    b("1.21.11", "fabric", "Fabric", 21, [
      loader("Fabric Loader", "0.17.3+", FABRIC),
      api12111
    ]),
    b("1.21.11", "neoforge", "NeoForge", 21, [
      loader("NeoForge", "21.11.0+", NEO)
    ]),
    b("26.1.2", "fabric", "Fabric", 25, [
      loader("Fabric Loader", "0.18.4+", FABRIC),
      api2612
    ]),
    b("26.1.2", "neoforge", "NeoForge", 25, [
      loader("NeoForge", "26.1.2+", NEO)
    ]),
    b("26.2", "fabric", "Fabric", 25, [
      loader("Fabric Loader", "0.18.4+", FABRIC),
      api262
    ]),
    b("26.2", "neoforge", "NeoForge", 25, [
      loader("NeoForge", "26.2.0+", NEO)
    ]),
    b("26.3", "fabric", "Fabric", 25, [
      loader("Fabric Loader", "0.19.3+", FABRIC),
      api263
    ]),
    b("26.3", "neoforge", "NeoForge", 25, [
      loader("NeoForge", "26.3.0.0-beta+", NEO)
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
    version: "2.8.0-beta",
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
