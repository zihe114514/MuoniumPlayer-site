/* ============================================================
   下载数据源
   与 tools/update-manifest/update.json 的 channels 一一对应；
   发版时只改这里（latest / page / notes / file / url / requires）。
   ============================================================ */

window.MP_DATA = (function () {
  // 主下载入口与百科介绍页分开维护。
  var DOWNLOAD_PAGE = "https://pan.quark.cn/s/8b69a95da26c";
  var RELEASES = "https://www.mcmod.cn/class/30544.html";
  var NOTES = "3.2.8 可选更新，所有玩家均可从夸克网盘免费下载。手动更新请退出游戏，替换旧播放器 JAR。赞助玩家可使用 VIP 自动更新器，在启动游戏时检查并安装更新。";
  var SIZES = {
  "MuoniumPlayer-1.20.1-fabric-3.2.8.jar": "33.0 MiB",
  "MuoniumPlayer-1.20.1-forge-3.2.8.jar": "29.7 MiB",
  "MuoniumPlayer-1.21.1-fabric-3.2.8.jar": "32.9 MiB",
  "MuoniumPlayer-1.21.1-neoforge-3.2.8.jar": "29.8 MiB",
  "MuoniumPlayer-1.21.10-fabric-3.2.8.jar": "33.1 MiB",
  "MuoniumPlayer-1.21.10-neoforge-3.2.8.jar": "29.8 MiB",
  "MuoniumPlayer-1.21.11-fabric-3.2.8.jar": "33.1 MiB",
  "MuoniumPlayer-1.21.11-neoforge-3.2.8.jar": "29.8 MiB",
  "MuoniumPlayer-26.1.2-fabric-3.2.8.jar": "33.0 MiB",
  "MuoniumPlayer-26.1.2-neoforge-3.2.8.jar": "29.8 MiB",
  "MuoniumPlayer-26.2-fabric-3.2.8.jar": "33.1 MiB",
  "MuoniumPlayer-26.2-neoforge-3.2.8.jar": "29.9 MiB",
  "MuoniumPlayer-26.3-fabric-3.2.8.jar": "33.1 MiB",
  "MuoniumPlayer-26.3-neoforge-3.2.8.jar": "30.0 MiB",
  "MuoniumPlayer-26.4-fabric-3.2.8.jar": "33.1 MiB",
  "MuoniumPlayer-26.4-neoforge-3.2.8.jar": "29.9 MiB",
  "MuoniumPlayer-26.4.1-fabric-3.2.8.jar": "33.1 MiB",
  "MuoniumPlayer-26.4.1-neoforge-3.2.8.jar": "29.9 MiB",
  "MuoniumPlayer-1.7.10-lwjgl3ify-3.1.0.jar": "1.7.10 专用版"
};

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
    var file = mc === "1.7.10" ? "MuoniumPlayer-1.7.10-lwjgl3ify-3.1.0.jar" : "MuoniumPlayer-" + mc + "-" + loaderId + "-3.2.8.jar";
    return {
      key: mc + "-" + loaderId,
      mc: mc,
      loader: loaderId,
      loaderName: loaderName,
      file: file,
      size: SIZES[file],
      java: java,
      requires: requires,
      page: RELEASES,
      url: DOWNLOAD_PAGE,
      notes: mc === "1.7.10" ? "1.7.10 专用包待推送，请继续使用原版本。" : NOTES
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
    ]),
    b("26.4.1", "fabric", "Fabric", 25, [
      loader("Fabric Loader", "0.20.1+", FABRIC),
      api("0.170.1+26.4.1", "https://modrinth.com/mod/fabric-api/versions?g=26.4.1")
    ]),
    b("26.4.1", "neoforge", "NeoForge", 25, [
      loader("NeoForge", "26.4.1.7-beta+", NEO)
    ])
  ];

  var mcList = ["1.7.10", "1.20.1", "1.21.1", "1.21.10", "1.21.11", "26.1.2", "26.2", "26.3", "26.4", "26.4.1"];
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
    mcmodPage: RELEASES,
    version: "3.2.8",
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
