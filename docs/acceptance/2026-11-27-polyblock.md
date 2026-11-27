# PolyBlock 入口上架

日期：2026-11-27。阶段：已随工具箱 `v1.9.0` 正式提交、打标签并部署至 GitHub Pages，线上资源与新入口已核验通过。

## 范围与依据

用户要求将 [PolyBlock · 多语言积木编程工作台](https://loogg.github.io/polyblock/) 加入 `toolbox` 首页。本次仅更新 `toolbox` 目录配置、本地图标与说明，不修改 PolyBlock 源仓库，也不记录或读取工具版本。

## 实施前标准

- 在 `src/tools-config.json` 新增唯一 `polyblock` 记录：名称为“PolyBlock · 多语言积木编程工作台”，分类为“开发”，稳定 URL 指向 `https://loogg.github.io/polyblock/`，不包含版本字段，保留既有 11 条工具和站点文案不变。
- 复用源仓库既有 `public/favicon.svg` 为 `public/tool-icons/polyblock.svg`，并在 `public/tool-icons/README.md` 登记来源与源 Git blob SHA。
- 校验全部 12 个配置工具 URL 可达（HTTP 200），执行 `npm ci`、`npm run lint`（排除未跟踪 `temp/`，保持源码范围完整）与 `npm run build`。
- 实际浏览器验证：全部 12 张卡片完整显示、PolyBlock 图标加载正常、名称/关键词（PolyBlock、Lua、WASM）搜索命中、分类筛选正常、跳转链接与桌面/390×844 窄屏布局无溢出，控制台无 error/warning。

## 执行结果

- 目录变更：`src/tools-config.json` 新增唯一 `polyblock` 记录，共 12 项，无重复 ID/URL，无 `version` 字段；其余 11 条工具和站点文案保持不变。
- 图标复用：`public/tool-icons/polyblock.svg` 原样复用于 `https://loogg.github.io/polyblock/favicon.svg`（SHA256: `B0953FAA12B0080625161934FBF2B2B9DE9099F3137F1E118CD09301E9E00D65`），来源与源 Git blob（`a7754d879f7daa515937f580b09d793cca7e9ae1`）已登记在 `public/tool-icons/README.md`。
- URL 可达性：全部 12 个配置工具 URL 均返回 HTTP 200。
- 工具链检查：`npm ci`、`npx eslint . --ignore-pattern "temp/**"`、`npm run build` 均通过（`npm ci` 仍报告既有 14 项 dev 依赖告警，未触碰依赖锁）。
- 浏览器验证（本地 `vite preview` `http://127.0.0.1:4173/`，1440×900 桌面与 390×844 窄屏）：
  - 业务与交互：首页共显示 12 张卡片；PolyBlock 卡片 `href` 为 `https://loogg.github.io/polyblock/`，分类徽章为“开发”，入口文案为“立即使用”；搜索 `PolyBlock`、`Lua`、`WASM` 均命中唯一正确卡片，清空后恢复 12 张；分类筛选“开发”10 张（含 PolyBlock）、“效率”2 张（隐藏 PolyBlock）、“全部”12 张。
  - 视觉与资源：`polyblock.svg` 返回 HTTP 200 并按 48×48 清晰渲染；1440×900 下标题两行完整无截断，390×844 下单行显示且无横向溢出；控制台无报错、网络请求 0 失败。
  - 既有界面观察（供后续视觉美化参考）：吸顶导航与卡片内部同为 `z-10` 导致向下滚动时卡片内容会覆盖顶栏；390px 窄屏顶栏文字换行。

## 远程发布

- 功能提交：`19a2614`；工具箱发布提交与标签：`a9c47ee691b8fd6224bb459876f60b6312ae5672`（`v1.9.0`）。
- [CI 45949365754](https://github.com/loogg/toolbox/actions/runs/45949365754) 成功；[Release to GitHub Pages 45949365940](https://github.com/loogg/toolbox/actions/runs/45949365940) 成功。
- 线上 [工具箱首页](https://loogg.github.io/toolbox/)、`index-C6Copx4Q.js`、`index-CoU4dPnm.css`、`tool-icons/polyblock.svg`、`logo.svg` 均返回 HTTP 200；JS、CSS、图标 SHA256 与本地 `/toolbox/` 生产构建逐字节一致，线上 JS 包含精确的 `PolyBlock · 多语言积木编程工作台` 与 `https://loogg.github.io/polyblock/`。
- 仅发布 `toolbox` 自身更新，未触碰 PolyBlock 或其他工具子仓库；本次仅追加发布记录，不移动 `v1.9.0` 标签。
