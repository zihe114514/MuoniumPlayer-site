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
    "1.5.0 是修 bug 的版本：彻底修掉酷狗音乐「播放的歌曲和点的那首不是一个曲子」。根因是取流端点" +
    "album_audio_id 一直填的是另一套 ID 空间（Audioid 而非 MixSongID），服务端拿错 ID 当权威解析、" +
    "不报错地返回另一首歌的完整文件，旧缓存还会把错文件固化。本版让 album_audio_id 只认 MixSongID、" +
    "取不到时传 0 回落按 hash 解析，并在取流最后一跳核对交付身份，挡住任何形式的静默换文件；缓存名加入" +
    "世代标记，旧错文件自然失配、无需手动清理。万一仍有档位被换会自动降到下一档放正确的歌；三档都不可信时" +
    "报「无法播放」+ 灵动岛提示，而不是偷偷放别人的歌。";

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

  function b(mc, loaderId, loaderName, java, requires) {
    var file = "MuoniumPlayer-" + mc + "-" + loaderId + "-1.5.0.jar";
    return {
      key: mc + "-" + loaderId,
      mc: mc,
      loader: loaderId,
      loaderName: loaderName,
      file: file,
      size: "约 55~57 MB",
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
    ])
  ];

  var mcList = ["1.20.1", "1.21.1", "1.21.11", "26.2"];
  var map = {};
  builds.forEach(function (x) { map[x.key] = x; });

  // ===== Melodify / modernMP（姊妹项目：海外曲库 + 词云 + 环境感知 + 节拍感知）=====
  var MP_PAGE = "https://www.mcmod.cn/class/29602.html"; // Melodify 在 MC 百科的下载/说明页
  var MP_VERSION = "2.1";
  var MP_NOTES =
    "v2.1 新增 Cadenza 词云「漂移」动画、Ambient Mood 13 个标签体系与决策树强制优先级、Beat 离线 BPM + EmbeatMLP " +
    "跨歌过渡接拍；继续与 MuoniumPlayer 共用房间协议，可同房混用。";
  var MP_BUILDS = [
    { file: "musicplayer-1.20.1-fabric-2.1.jar", mc: "1.20.1", loader: "fabric",  loaderName: "Fabric", size: "约 60 MB" },
    { file: "musicplayer-1.20.1-forge-2.1.jar",   mc: "1.20.1", loader: "forge",   loaderName: "Forge",  size: "约 60 MB" },
    { file: "musicplayer-1.21.11-fabric-2.1.jar", mc: "1.21.11", loader: "fabric", loaderName: "Fabric", size: "约 60 MB" },
    { file: "musicplayer-1.21.11-forge-2.1.jar",  mc: "1.21.11", loader: "forge",  loaderName: "Forge",  size: "约 60 MB" }
  ];

  return {
    version: "1.5.0",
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
