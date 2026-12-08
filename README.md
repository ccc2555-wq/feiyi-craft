# 非遗里的中国 · 匠心

> 《Web 前端技术》期末考核作品 —— 一个以中国非物质文化遗产为主题的展示型网站。
> 纯手写 HTML / CSS / JavaScript，**不使用任何第三方框架**，双击 `index.html` 即可离线浏览。

- **在线预览（GitHub Pages）**：<https://ccc2555-wq.github.io/feiyi-craft/>
- **源码仓库**：<https://github.com/ccc2555-wq/feiyi-craft>

---

## 一、目录结构

```
feiyi/
├── index.html            首页
├── heritage.html         子页一：非遗名录（分类筛选 + 数据表）
├── crafts.html           子页二：匠心技艺（工序时间轴 + 图文交错 + 图片瀑布）
├── story.html            子页三：传承故事（传承人 + 表单 + 寄语墙）
├── ai.txt                AI 提示词记录（考核要求：根目录存放）
├── CREDITS.md            素材来源与授权说明（图片/音频/视频逐项标注）
├── README.md             本说明
├── css/
│   ├── reset.css         重置、设计变量、基础排版、通用动效
│   ├── style.css         页头导航、首页横幅、卡片、音频、页脚
│   └── pages.css         页面级版块：引用、浮动图文、表格、时间轴、表单
├── js/
│   └── main.js           全站交互（10 个模块，原生 JS）
├── images/               10 张实拍图片 + 2 个原创矢量装饰（印章、祥云）
├── audio/
│   └── bgm.mp3           免版权背景音乐（约 1 分 57 秒，循环播放）
└── video/
    └── feiyi.mp4         占位视频片段（红灯笼夜景，需替换为自录演示视频）
```

---

## 二、本地预览

**方式一（最简单）**：直接双击 `index.html`，用浏览器打开。

**方式二（推荐，模拟真实服务器环境）**：

```bash
cd feiyi
python -m http.server 8000
# 然后访问 http://localhost:8000
```

> 说明：音频与视频通过相对路径引用，用 `http://` 打开比 `file://` 更稳定；
> 直接双击也能正常浏览，只是个别浏览器对本地媒体加载较严格。

---

## 三、技术点对照表（对应考核要求）

| 考核要求 | 实现位置 |
| --- | --- |
| 首页 + 2 个以上子页面、可正常跳转 | `index.html` + `heritage/crafts/story.html`（共 4 页） |
| 导航栏 | `.site-header` / `.site-nav`，滚动变色、移动端汉堡菜单、当前页高亮 |
| 图文展示区域 | 首页「一剪之巧」段、`crafts.html` 三组图文交错 `.split` |
| 卡片布局 | 首页三绝卡片、`heritage.html` 八项目卡片（`grid` + `auto-fit`） |
| 图片排版 | `crafts.html` 图片瀑布 `.gallery`（CSS 多列 + `break-inside` + `object-fit: cover`） |
| 配色贴合主题 | 宣纸 `#f7f1e6` / 朱砂 `#a8261f` / 描金 `#c8a45c` / 黛青 `#33544f` |
| CSS 选择器 | 类、后代、子代、属性、伪类（`:hover` `:focus-visible` `:nth-child`）、伪元素（`::before` `::after` `::first-letter`） |
| 盒子模型 | 全局 `box-sizing: border-box`，卡片/表单/玩家控件的内外边距 |
| 浮动布局 | 首页 `.float-block` + `.float-figure`（图文环绕，`clear` 清除浮动） |
| 弹性 / 网格布局 | 导航、页脚、卡片、表单均为 `flex` / `grid` |
| 背景样式 | 宣纸纹理（多层渐变）、`.cta-band` 云纹背景图、横幅渐变蒙版 |
| 边框 | 卡片描金角标、引用块上下细线、表格表头 1.5px 朱砂线 |
| hover 交互 | 导航下划线展开、卡片上浮 + 图片缩放、按钮填充、时间轴节点填色 |
| 表格 | `heritage.html` 名录数据表（`thead/tbody/tfoot`、`caption`、横向滚动） |
| 无序 / 有序列表 | 导航、页脚、`crafts.html` 六道工序（`ol`）、名录读法（`ul`） |
| 表单控件 | `story.html`：text / email / select / radio / checkbox / textarea / range / date |
| 音频 | 首页自定义播放器（波形、进度、时间、点击跳转），`audio/bgm.mp3` |
| 视频 | 首页 `<video>` + 实拍海报帧 + 缺失容错提示，源文件 `video/feiyi.mp4` |
| 动画 | 首屏逐字入场、滚动显现、数字滚动、声波跳动、播放键呼吸光环、卡片入场 |
| JavaScript | `js/main.js`：10 个独立模块（详见文件内注释） |
| 页脚版权 + 制作人员 + 联系方式 | 全站 `.site-footer`（版权、班级姓名、邮箱/电话/地址） |
| 无空链接、无错误链接 | 所有 `href` 指向真实页面、锚点或外部站点 |
| 代码注释与缩进 | 三份 CSS 分节注释、HTML 分区注释、JS 模块化注释 |

---

## 四、已完成 / 待确认的信息

页脚的个人信息已填入：

| 项目 | 值 |
| --- | --- |
| 制作人 | 曹煜林（计科 17 班） |
| 联系邮箱 | 282718538@qq.com |
| 联系电话 | +86 159 8415 2371 |
| 指导教师 | 无（按需在页脚自行添加） |
| 地址 | 已移除（未提供） |

仍需你补一项：

- **GitHub 仓库链接**：四页页脚中的 `https://github.com/` 目前是占位地址。
  建好仓库后，搜索替换成 `https://github.com/<你的用户名>/<仓库名>` 即可。

> 页码无需替换：`<span id="year">` 由脚本自动写入当前年份。

## 五、放入演示视频

考核要求演示视频 3 分钟以内、压缩至 10 MB 以内。把视频命名为 **`feiyi.mp4`**
放进 `video/` 目录即可，首页视频区会自动播放。建议：

- 分辨率 1280×720，H.264 编码，码率 800 kbps 左右，正好控制在 10 MB 内；
- 若视频过大，可用 FFmpeg 压缩：
  ```bash
  ffmpeg -i 原视频.mp4 -vcodec libx264 -crf 30 -preset slow -vf scale=1280:-2 feiyi.mp4
  ```

首页视频区已做容错：文件不存在时只显示海报与提示文字，不会出现黑屏报错。

---

## 六、发布到 GitHub Pages

```bash
# 1. 在项目根目录初始化仓库
git init
git add .
git commit -m "feat: 非遗里的中国 · 匠心 前端期末作品"

# 2. 关联远程仓库（先在 GitHub 上新建一个空仓库）
git remote add origin https://github.com/<你的用户名>/feiyi-craft.git
git branch -M main
git push -u origin main
```

然后进入仓库 **Settings → Pages**：

- Source 选择 `Deploy from a branch`
- Branch 选择 `main`，目录选 `/ (root)`
- 保存后等待 1—2 分钟，访问 `https://<你的用户名>.github.io/feiyi-craft/`

> 注意：`index.html` 必须位于仓库根目录（本项目的 `feiyi/` 就是仓库根），
> 否则 Pages 打开后会是 404。

---

## 七、素材说明

本站素材**已按真实网络素材替换**（初版为手绘 SVG + 合成音频）。逐项来源见 **[CREDITS.md](CREDITS.md)**。

| 类别 | 内容 | 授权 |
| --- | --- | --- |
| 图片（4 张） | 飞檐斗拱、戏曲人物、桂林山水、视频海报 | ✅ Pexels / Mixkit，可免费商用 |
| 图片（5 张） | 剪纸、织锦、青瓷、皮影、古琴 | ⚠️ 图片站/资讯站，**仅建议用于作业演示** |
| 音频 | *A Decade in Beijing* | ✅ Mixkit，免版权 |
| 视频 | 红灯笼夜景片段（占位） | ✅ Mixkit，免版权 |
| 矢量装饰 | 朱砂印章、祥云纹 | ✅ 本站手绘，原创 |

- **若用于公开上线**：请按 `CREDITS.md` 第五节把 ⚠️ 条目替换为 CC0 素材，文件名保持不变即可，无需改代码。
- **页脚已加「素材来源与授权」入口**，指向 `CREDITS.md`，符合署名惯例。
- **文字**：统计数据引自中国非物质文化遗产网公开资料；传承人故事为教学演示而虚构，已在页面注明。
- **AI 使用**：全部提示词记录在根目录 `ai.txt`（含素材检索与筛选的提示）。

---

## 八、浏览器兼容

| 浏览器 | 版本 | 结果 |
| --- | --- | --- |
| Chrome / Edge | 100+ | 完整支持 |
| Firefox | 100+ | 完整支持 |
| Safari | 15.4+ | 完整支持（`aspect-ratio`、`backdrop-filter` 需该版本以上） |
| IE | 全部 | 不支持（使用了 CSS 变量与 ES6，属预期行为） |

已针对窄屏（≤860px、≤560px）做响应式适配，移动端导航折叠为汉堡菜单。
