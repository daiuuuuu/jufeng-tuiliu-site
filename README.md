# 飓风推流官网

线上预览：https://daiuuuuu.github.io/jufeng-tuiliu-site/

仓库：https://github.com/daiuuuuu/jufeng-tuiliu-site

静态站，GitHub Pages 直接托管 `main` 根目录；没有后端、表单提交或 CMS。

## 当前状态

- 代码、内容、字体和视频已定稿；
- ICP 备案审核中；
- 当前 GitHub Pages 仅作预览，正式域名尚未切换；
- 备案通过后迁入阿里云云虚拟主机。

详细进度：[docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md)

## 页面与逻辑

| 页面 | 文件 | 主要内容 |
|---|---|---|
| 首页 / 服务总览 | `index.html` | 首屏、数据卡、七项服务、案例、基准报告、FAQ、结尾 CTA |
| 关于 | `about.html` | 首屏、公司位置与数字、公司实力、能力条、幕后照片、企业文化 |
| 案例 | `work.html` | 首屏、12 个商家信息卡、案例数据、基准报告 |
| 资源 | `resources.html` | 基准报告、报告内容、名词解释、FAQ、公众号领取 |
| 联系 | `contact.html` | 公众号二维码、微信二维码、电话 |
| 服务详情 ×7 | `service-*.html` | IP 孵化、前期搭建、自然流、硬广、投放、GEO、私信到店 |
| 隐私政策 / 使用条款 | `privacy.html` / `terms.html` | 信息处理、网站使用、责任边界 |

另有 `404.html` 兜底页，不参与导航和 sitemap。

### 导航与转化路径

- 顶部五导航：关于 / 服务 / 案例 / 资源 / 联系。
- 服务导航打开七项服务目录。
- 所有“预约投流诊断”按钮统一到 `contact.html#contact`。
- “领取基准报告”按钮统一到 `contact.html`；报告说明里引导微信搜索「飓风推流」。
- 案例页 12 张商家卡直接打开对应抖音主页，不经过搜索页。
- 页脚联系方式、二维码和电话在联系页收口。

### 交互

- 开屏动画：首次进入/刷新播放，站内跳转不重播。
- 页面转场：当前页蓝色幕布预加载，点击后上升；目标页轻量交接。
- 首屏文字进入动画。
- 首页数据卡悬停切换公司介绍和背景模糊。
- 七项服务卡悬停展开详细说明。
- 企业文化滚动钉住，逐条交叉淡入淡出。
- 案例商家四列手动滚动；幕后双向循环滚动画廊。
- 移动端菜单抽屉，支持 Esc 关闭。

## 内容与素材状态

- 公司数据：240+ 人 / 400+ 账号 / 6万+ 月线索 / 80+ 城市。
- 商家信息按飞书商家档案补齐；部分公司名使用认证主体简称。
- 公众号、微信二维码为真实图。
- 电话：`18962181112`。
- 公司宣传片截帧在 `assets/photos/behind-*.jpg`。
- 商家形象照、公司名称、案例数字对外使用前，仍需确认肖像与案例授权。

## 代码结构

```text
*.html                 15 个静态页面（含隐私、条款、404）；顶部有页面结构说明
assets/style.css       单文件 CSS；文件头有阅读顺序和层叠约定
assets/site.js         导航、菜单、文化滚动、卡片、商家列、进入动画
assets/page-transition.js  页面转场
assets/preloader.js    开屏
assets/video/          12 条网页版视频（480p 上限 / 24fps / 无音轨）
assets/merchants/      商家肖像
assets/photos/         公司照片、宣传片截帧
assets/qr/             公众号、微信二维码
docs/screenshots/      历史页面截图，不参与网站运行
robots.txt             搜索引擎与 AI 爬虫规则
sitemap.xml            可索引页面清单
```

### 交接说明

- 没有构建步骤，直接把仓库根目录当静态站点部署。
- 每个 HTML 都完整包含 header/footer；没有模板引擎。改导航或页脚时，需要同步 15 个页面。
- `style.css` 后半部分是页面级美术覆盖，**不要重排顺序**；新增覆盖追加到文件末尾。
- JS 全部使用原生 API，无外部依赖；模块在页面没有对应 DOM 时会静默跳过。
- 目前没有后端、表单提交、统计脚本或 CMS。
- 视频原片不放在仓库里，避免把 30MB 原始素材带到托管空间。

## 部署

- 当前预览：`https://daiuuuuu.github.io/jufeng-tuiliu-site/`
- 分支：`main`
- 根目录：站点根目录
- 生产目标：阿里云中国内地云虚拟主机 + 正式域名
- 当前状态：ICP 备案审核中，备案通过前不切换正式域名
- 字体已本地化到 `assets/fonts/`，页面不再请求 Google Fonts
- 备案号、公安备案号在备案通过后接入；隐私政策、使用条款已上线

## 主要文件

- `assets/style.css` — 全站样式
- `assets/site.js` — 导航、FAQ、文化滚动、卡片悬停
- `assets/page-transition.js` — 页面转场
- `assets/preloader.js` — 开屏
- `assets/logo-lines.svg` — 首屏线稿
- `assets/fonts/` — 本地字体与 OFL 授权
- `assets/qr/official-account-qr.jpg` — 公众号二维码
- `assets/qr/wechat-qr.jpg` — 微信二维码
- `assets/merchants/` — 商家形象照
- `assets/photos/` — 公司照片和宣传片截帧
- `assets/video/` — 首屏视频，网页版为 480p / 24fps / 无音轨，原片不在仓库内

## 本地预览

```bash
python -m http.server 8000
```

打开 `http://127.0.0.1:8000/`。
