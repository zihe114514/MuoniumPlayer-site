/* ============================================================
   下载数据源
   与 tools/update-manifest/update.json 的 channels 一一对应；
   发版时只改这里（latest / page / notes / file / url / requires）。
   ============================================================ */

window.MP_DATA = (function () {
  // 主下载入口与百科介绍页分开维护。
  var DOWNLOAD_PAGE = "https://pan.quark.cn/s/8b69a95da26c";
  var RELEASES = "https://www.mcmod.cn/class/30544.html";
  var NOTES = "3.2.3 强制更新。新增独立渲染和国内组件下载加速，重做播放器与一起听。现代版支持动态加载。退出游戏后替换旧 JAR，IRC 已内置。\n\n本次更新从 3.1.0 直接升级至 3.2.3，带来了动态加载、独立渲染、播放器界面全面升级、一起听重构以及国内组件下载加速。\n\n✨ 全新动态加载\n\n适用于 1.20.1 至 26.4 的八个现代版本。1.7.10 不支持动态加载。\n\n- 无需重启 Minecraft，即可通过配套加载器打开或停用播放器。\n- 支持自动补齐运行组件、重复加载检测和再次启用。\n- 保留世界歌词、运镜、音效、IRC、一起听等功能。\n- 支持 IRC 账号授权与登录联动，修复动态加载时 IRC 登录失败的问题。\n- 普通安装与动态加载共用同一个 JAR，无需下载不同版本。\n\n🚀 全新独立渲染\n\n- 新增 Direct3D 12 和 Vulkan 独立渲染模式。\n- 支持游戏内热切换渲染后端、选择显卡、设置独立帧率及不限帧。\n- 即使游戏帧率较低，播放器和 HUD 也能独立刷新。\n- 优化实时玻璃、透明效果及双显卡兼容性。\n- 修复切换渲染后端出现的纹理错乱、画面异常等问题。\n\n独立渲染目前仅支持 Windows x64，其他平台继续跟随游戏渲染。\n\n🎨 播放器界面全面升级\n\n- 新增主界面分层入场动画、图标点击动效和收藏反馈。\n- 重做私人 FM 唱片界面与切歌动画。\n- 优化底栏、进度条、音量、音质选择和播放队列交互。\n- 新增「下一首播放」飞入动画，优化撤销提示。\n- 重做下载管理、统计页面、公告中心和更新提示。\n- 优化搜索、收藏、歌单及弹窗交互，移除右上角装饰频谱。\n- 减少选择本地文件时的界面卡顿。\n\n⚙️ 全局设置与 HUD 工作室\n\n- 重做全局设置，新增动态预览、分组定位和交互动效。\n- 新增全局封面配色与实时预览。\n- 账号管理与音源选择整合进全局设置，重做登录弹窗，精简 GD 音乐台。\n- 集中管理全屏歌词与自动换源偏好，支持拖动调整歌词来源优先级。\n- 优化 HUD 工作室的拖动、缩放和吸附对齐。\n\n🎧 音效与画面优化\n\n- 重做音效工作台，优化分类切换与声源复位动画。\n- 修复切换音效方案、场景声学时的界面闪动。\n- 优化 3D 歌词、「绘光」拖尾、HUD 文字、双翼及全宽频谱的渲染性能。\n- 改善世界歌词定位、电影运镜和镜头穿模问题。\n- 修复部分 ViPER 音效资源加载异常。\n\n💬 一起听与 IRC\n\n- 重做一起听界面，简化创建房间、加入房间、邀请和播放控制。\n- 优化好友房间、本服房间及直连房间的操作体验。\n- 好友中心移至 IRC 会话列表，支持快捷添加好友和查看成员头像。\n- 房间邀请改为私聊卡片，支持消息提醒。\n- 完善房间权限、操作确认、悬停提示和权益说明。\n- 优化聊天输入、字体、物品图标及歌单分享体验。\n- 新增动态加载权益展示入口，首页可手动关闭。\n\n📥 国内下载加速与存储优化\n\n- 新增国内组件下载镜像，改善首次启动和组件下载体验。\n- 覆盖字体、音频解码器、分轨模型、汽水音乐等运行组件。\n- 补齐 Windows 和 Android 部分组件，完善 Android x64 支持。\n- 缓存目录不可用或空间不足时自动尝试备用位置。\n- 修复部分 Android 设备无法保存存储模式的问题。\n\n🔧 播放修复与模组兼容\n\n- YouTube Music：恢复首页推荐，修复喜欢列表异常、分段下载卡顿，支持检测 Windows 本机代理。\n- 本地资料库：修复 FLAC 时长错误，重新扫描时自动修正旧记录。\n- 音频设备：修复设备重连后暂停、音量异常及退出时音频设备未释放的问题。\n- Gnetum：修复自动缓存导致的界面闪烁。\n- GGTU：完善动态加载时的插帧兼容。\n- 1.7.10（GTNH）：新增独立界面渲染，改进退出游戏时的资源释放，保留 Angelica 光影适配。\n- Forge 1.20.1：修复核心功能加载异常。\n- NeoForge：修复退出游戏时最后一段收听记录丢失的问题。\n- 1.21.10 与 26.x：完善动态加载、世界渲染及歌词兼容性。\n- 更新提示现已支持打开 MC 百科页面。\n\n❤️ 特别感谢\n\n特别感谢 YousaHay 为花信、极光天幕、3D 歌词性能优化、账号中心以及 Gnetum 兼容性作出的贡献。\n\n感谢 sablea 对 1.7.10 适配与中文输入法体验的帮助，也感谢所有参与测试和反馈问题的玩家！\n\n\n更新提醒\n\n本次更新覆盖 9 个 Minecraft 版本、17 个加载器组合。1.7.10（GTNH）请下载 lwjgl3ify 专用包，常规安装即可。\n\n普通安装请退出游戏后替换旧 JAR，IRC 已内置，无需单独安装。动态加载功能需配合专用加载器使用。";
  var SIZES = {
  "MuoniumPlayer-1.20.1-fabric-3.2.3.jar": "32.8 MiB",
  "MuoniumPlayer-1.20.1-forge-3.2.3.jar": "29.6 MiB",
  "MuoniumPlayer-1.21.1-fabric-3.2.3.jar": "32.8 MiB",
  "MuoniumPlayer-1.21.1-neoforge-3.2.3.jar": "29.6 MiB",
  "MuoniumPlayer-1.21.10-fabric-3.2.3.jar": "32.9 MiB",
  "MuoniumPlayer-1.21.10-neoforge-3.2.3.jar": "29.6 MiB",
  "MuoniumPlayer-1.21.11-fabric-3.2.3.jar": "32.9 MiB",
  "MuoniumPlayer-1.21.11-neoforge-3.2.3.jar": "29.6 MiB",
  "MuoniumPlayer-1.7.10-lwjgl3ify-3.1.0.jar": "1.7.10 专用版",
  "MuoniumPlayer-26.1.2-fabric-3.2.3.jar": "32.8 MiB",
  "MuoniumPlayer-26.1.2-neoforge-3.2.3.jar": "29.6 MiB",
  "MuoniumPlayer-26.2-fabric-3.2.3.jar": "32.9 MiB",
  "MuoniumPlayer-26.2-neoforge-3.2.3.jar": "29.7 MiB",
  "MuoniumPlayer-26.3-fabric-3.2.3.jar": "33.0 MiB",
  "MuoniumPlayer-26.3-neoforge-3.2.3.jar": "29.8 MiB",
  "MuoniumPlayer-26.4-fabric-3.2.3.jar": "32.9 MiB",
  "MuoniumPlayer-26.4-neoforge-3.2.3.jar": "29.7 MiB"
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
    var file = mc === "1.7.10" ? "MuoniumPlayer-1.7.10-lwjgl3ify-3.1.0.jar" : "MuoniumPlayer-" + mc + "-" + loaderId + "-3.2.3.jar";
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
    mcmodPage: RELEASES,
    version: "3.2.3",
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
