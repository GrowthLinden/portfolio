# GrowthLinden 的作品集

[打开作品集](https://growthlinden.github.io/portfolio/)

五组项目图集分别记录园区服务、Windows 工具「伪装者」、个人专属黄历、公众号编辑和多模态客服。「伪装者」图集依次展示使用前后的检测拼图和软件运行界面。访客可点开图片阅读图注、切换截图，再点图片放大。园区购票截图来自本地演示版本。

## 修改图片和介绍

网站文件在 `docs/`。把可公开的图片放到 `docs/media/`，然后编辑 `docs/content.js` 中的 `projects`。每个项目的 `summary` 是首页简介，`images` 中每张图对应文件路径 `src`、简短名称 `label` 和图注 `caption`。第一个项目在首页大图展示，其他项目依次排列。更新首页项目名称时，一起更新可选的大屏分行标题 `titleLines`。

首页和图集按显示宽度选择 `srcset` 中的预览图，点击放大时加载 `src` 指向的高清原图。更换精选项目的两张手机封面时，同步更新首页 `<head>` 中的图片预加载候选。生成预览图时，可以用装有 Pillow 的 Python 运行下面的命令，在 `docs/media/previews/` 生成相应尺寸，并把输出复制到该图片的 `srcset` 字段。

```powershell
python scripts/make-previews.py almanac-workbench.webp 480 720 1080
```

图集在当前预览就绪后提前准备下一张。开启节省流量或浏览器报告为 2G 网络时，按点击加载。要复查快速翻页，可启动本地站点，在可使用 Playwright 和 Chrome 的环境运行 `node tests/gallery-navigation.cjs`。

## 添加 AI 视频

在同一个内容文件中，找到 `export const videos = [];`，按下面的示例添加作品。把示例文件名换成实际文件名，封面使用 JPG、PNG 或 WebP。

```js
export const videos = [
  {
    title: '第一部短片',
    poster: 'media/first-film.webp',
    src: 'media/first-film.mp4',
  },
];
```

小视频与封面可以一起上传到 `docs/media/`。较大的视频可将 `src` 填为支持外部播放的 HTTPS MP4 文件直链，建议使用 H.264 视频和 AAC 音频。页面中的原生播放器提供播放、暂停、拖动进度和全屏。清单有内容时，首页自动显示「AI 影像」。

## 预览和发布

在仓库根目录运行 `python -m http.server 8000 --directory docs`，浏览器打开 `http://localhost:8000/`。也可以在 GitHub 网页上上传图片、编辑清单，将改动提交到 `main`。GitHub Pages 使用 `main` 分支的 `/docs` 目录，部署进度可在仓库的 Actions 页面查看。
发布新脚本、样式或项目清单时，同步更新首页样式、入口脚本和项目清单的资源版本号。首页预加载和入口脚本导入的项目清单地址要一致，让回访者也能看到新内容。
