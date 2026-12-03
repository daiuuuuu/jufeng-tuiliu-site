# 官网五导航初版

线上预览：https://daiuuuuu.github.io/jufeng-tuiliu-site/

仓库：https://github.com/daiuuuuu/jufeng-tuiliu-site

按 MarkAge360 的页面层级做的静态初版，服务页就是首页。中文主层级，英文用 Instrument Serif 做第二层；数字、标签用 Mono / Condensed。

## 页面

| 页面 | 文件 | 结构 |
|---|---|---|
| 服务 / 首页 | `index.html` | Hero、信任条、获客难点、方法、五段服务、案例、基准、FAQ、页脚 |
| 关于 | `about.html` | 首屏定义、位置与数字、公司/创始人、照片墙、原则、团队、CTA |
| 案例 | `work.html` | 结果 Hero、数据带、3 个重点案例、客资墙、GEO 案例、数据口径、CTA |
| 资源 | `resources.html` | 线索成本 Hero、基准报告、名词库、FAQ、领取表单 |
| 联系 | `contact.html` | 诊断 Hero、表单、联系方式、FAQ |

## 设计说明

- 中文标题用 Noto Sans SC 900，英文第二层用 Instrument Serif，形成中英双语对比。
- 颜色沿用品牌蓝、黑、白、暖灰，黄色只做小面积强调。
- 版式大量使用分栏、细线、编号、留白，结构照 MarkAge，但不复制它的图片和动效。
- Header 按 MarkAge 做：左侧 logo、中间磨砂胶囊导航、右侧白色胶囊 CTA，当前项蓝色。
- Header 全宽贴边，内容留白加宽。
- 照片来自《科奕特克网络科技公司简介.pdf》内嵌原图，已放到 ssets/photos/；公开前确认肖像授权。

## 现在能做什么

- 顶部导航：关于 / 服务 / 案例 / 资源 / 联系
- 手机端：菜单抽屉
- FAQ：点击展开
- 表单：前端成功提示，没有后端 / CRM
- 页面之间互相跳转

## 还没做的

- 服务详情页（5 个）
- 案例详情页（3 个）
- 资源文章详情
- 页面配图、团队照片、工地照片
- 电话、邮箱、ICP、案例授权
- 真正的表单提交和统计

## 打开方式

直接打开 `index.html`，或本地起一个静态服务器。

## 文件

- `assets/style.css` — 全站样式
- `assets/site.js` — 导航、FAQ、表单
- `assets/logo_*.png` — 现有标志
- `index.png` / `about.png` / `work.png` / `resources.png` / `contact.png` — 桌面整页截图
- `index-mobile.png` / `about-mobile.png` / `work-mobile.png` / `resources-mobile.png` / `contact-mobile.png` — 移动端截图
