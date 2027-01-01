# HU.

原创个人网站 · Personal Space

## 开发 / Development

- `index.html`：静态双语首页、手绘奇遇场景和无障碍入口。
- `guide.js`：欢迎、入境、两拍步态、点击随行、隐藏及重游控制。
- `fubao3d.js`：Three.js 独立三维小符宝角色、材质、真三维毛绒几何、关节与动作。
- `world.jpg`：优化后的原创手绘背景；`world-art.png` 是原图；`mascot-small.jpg` 为低性能设备备用原画。
- `guide.bundle.js`：生产构建，依赖自托管，不调用第三方 CDN。

```sh
npm ci
npm run build
python3 -m http.server 8000 --bind 127.0.0.1
```

Three.js 0.188.0 / esbuild 0.28.2 固定版本。Three.js MIT 许可见 `THREE-LICENSE.txt`。

GitHub Pages 从 main 根目录发布，不需额外后台。内容维护保持语义 HTML 和公开信息，不放私人数据。未来按需扩展栏目与角色动作。
