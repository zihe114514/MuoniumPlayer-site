# MuoniumPlayer 官方网站

MuoniumPlayer 的官方介绍站点 —— 一个让 Minecraft 拥有完整音乐体验的 Mod。

纯静态站点，零依赖、零构建步骤：直接把仓库根目录当作网站根目录即可。

## 页面

| 文件 | 内容 |
| --- | --- |
| `index.html` | 首页：粒子聚合 Hero、滚动字轮换、功能与生态概览 |
| `melodify.html` | Melodify（modernMP）介绍：版本、安装、房间协议、常见问题 |
| `download.html` | 下载页：MuoniumPlayer 与 Melodify 双入口（均指向 MC 百科） |
| `docs.html` | 使用文档 |
| `gallery.html` | 界面展示 |
| `developers.html` | 开发者介绍 |
| `about.html` | 关于与开源授权说明 |

## 目录结构

```
.
├── index.html / *.html      # 页面
├── assets/
│   ├── css/style.css        # 全站样式
│   ├── js/                  # app.js、particles.js、at-fx.js、at-cursor.js、data.js
│   └── img/                 # 图片与矢量资源
├── LICENSE                  # Apache License 2.0
└── NOTICE                   # 第三方组件声明
```

## 本地预览

```bash
# 任选其一，在仓库根目录执行
python -m http.server 8123
npx serve .
```

然后访问 http://127.0.0.1:8123/

直接双击 `index.html` 也可以浏览，但建议用本地服务器，以免个别浏览器对本地资源的限制影响效果。

## 授权

本项目以 **Apache License 2.0** 授权发布，详见 [LICENSE](LICENSE)；第三方组件声明见 [NOTICE](NOTICE)。

## 相关链接

- MuoniumPlayer（MC 百科）：https://www.mcmod.cn/class/30544.html
- Melodify（MC 百科）：https://www.mcmod.cn/class/29602.html
