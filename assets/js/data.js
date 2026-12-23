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
  "本次为强制更新。可暂缓 3 次，次数用完后需更新才能继续。请先退出游戏，在 mods 文件夹中用对应版本的新 JAR 替换旧包。",
  "【新增】新增 Minecraft 1.7.10（GTNH）专用版，需要 lwjgl3ify 和 Java 17–25。支持世界音响、3D 歌词和 Angelica 光影。新增 IRC 聊天。房主与好友登录 IRC 后，使用 6 位邀请码加入好友房间。旧邀请串不再适用。",
  "【引导】首次进入世界时显示快捷键提示，按下后收起。默认右 Shift 打开播放器，右 Alt 打开 IRC 聊天。与这两个快捷键冲突的其他模组绑定会自动解除，可到游戏控制设置中重新分配。",
  "【存储】同一系统用户下的整合包默认共享播放器设置。导入旧设置会覆盖同名共享设置。账号统一加密保存，移除账号隔离开关。支持迁移用户数据和媒体缓存，AUTOMIX 与六轨分离共用模型。",
  "【优化】优化播放器响应、灵动岛动画、3D 歌词和播放列表拖动。26.3 和 26.4 的输入法候选窗可跟随光标。",
  "【修复】修复 1.21.1 引导黑屏、HUD 重绘引发的闪烁、灵动岛切歌卡片不收起及房间投票提示异常。"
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
  var api264 = api("0.169.4+26.4", "https://modrinth.com/mod/fabric-api/versions?g=26.4");
  var api12110 = api("0.138.4+1.21.10", "https://modrinth.com/mod/fabric-api/versions?g=1.21.10");
  var api2612 = api("0.155.3+26.1.2", "https://modrinth.com/mod/fabric-api/versions?g=26.1.2");

  function b(mc, loaderId, loaderName, java, requires) {
    var file = mc === "1.7.10" ? "MuoniumPlayer-1.7.10-lwjgl3ify-3.0.0.jar" : "MuoniumPlayer-" + mc + "-" + loaderId + "-3.0.0.jar";
    return {
      key: mc + "-" + loaderId,
      mc: mc,
      loader: loaderId,
      loaderName: loaderName,
      file: file,
      size: "约 29–34 MB",
      java: java,
      requires: requires,
      page: RELEASES,
      url: DOWNLOAD_PAGE,
      notes: NOTES
    };
  }

  var builds = [
    b("1.7.10", "forge-lwjgl3ify", "Forge + lwjgl3ify", "17–25", [loader("Forge", "10.13.4.1614", FORGE), loader("lwjgl3ify", "", "")]),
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
    ]),
    b("26.4", "fabric", "Fabric", 25, [
      loader("Fabric Loader", "0.20.0+", FABRIC),
      api264
    ]),
    b("26.4", "neoforge", "NeoForge", 25, [
      loader("NeoForge", "26.4.0.34-beta+", NEO)
    ])
  ];

  var mcList = ["1.7.10", "1.20.1", "1.21.1", "1.21.10", "1.21.11", "26.1.2", "26.2", "26.3", "26.4"];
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
    version: "3.0.0",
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
