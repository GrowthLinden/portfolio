# GrowthLinden 的作品集

[打开作品集](https://growthlinden.github.io/portfolio/)

五组项目图集分别记录园区服务、Windows 工具「伪装者」、个人专属黄历、公众号编辑和多模态客服。「伪装者」图集依次展示使用前后的检测拼图和软件运行界面。访客可点开图片阅读图注、切换截图，再点图片放大。园区购票截图来自本地演示版本。

## 修改图片和介绍

网站文件在 `docs/`。把可公开的图片放到 `docs/media/`，然后编辑 `docs/content.js` 中的 `projects`。每个项目的 `summary` 是首页简介，`images` 中每张图对应文件路径 `src`、简短名称 `label` 和图注 `caption`。第一个项目在首页大图展示，其他项目依次排列。更新首页项目名称时，一起更新可选的大屏分行标题 `titleLines`。

首页和每张图集的小预览随 HTML 一起到达。打开图集后按屏幕宽度补充 AVIF 清晰图，兼容路径使用 WebP，放大时使用原图。当前图先加载，图集随后依次准备最多三张相邻图。节省流量和 2G 模式按点击加载。

更新原图后，可用 Pillow 和 FFmpeg 生成两种阅读尺寸。原图、项目文案、样式或交互改动完成后，运行 `build-home.py` 更新 `docs/index.html`。构建读取 `docs/content.js`、`docs/site.css`、`scripts/home.template.html` 和 `scripts/gallery-ui.js`，需要 Node.js 与装有 Pillow 的 Python。

```powershell
python scripts/make-previews.py almanac-workbench.webp 480 720 1080
python scripts/make-reading-images.py
python scripts/build-home.py
```

可以在本地站点运行时用 Playwright 和 Chrome 执行 `node tests/gallery-navigation.cjs`，复查快速翻页和弱网重试。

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

在仓库根目录运行 `python -m http.server 8000 --directory docs`，浏览器打开 `http://localhost:8000/`。把更新后的 HTML 和对应图片一起提交到 `main`。GitHub Pages 使用 `main` 分支的 `/docs` 目录，部署进度可在仓库的 Actions 页面查看。
