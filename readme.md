# 宇星本地 CAD

这是一个提取发布用的本地解析版 CAD 前端，基于 `Vue 3 + TypeScript + Vite + WebAssembly`，支持在浏览器中直接打开本地 `DWG/DXF` 文件进行查看和基础编辑。

## 说明

当前这个版本的定位是：

- 纯本地解析
- 纯前端运行
- 适合做 GitHub 开源仓库发布

需要特别说明：

- 当前本地解析能力还不完善
- 某些 DWG 图纸在字体、形文件、复杂实体、兼容性上可能解析不完整
- 这个版本更适合演示、基础查看、基础编辑和二次开发

如果你需要更完整的解析、保存和整体产品能力，请使用官网版本：

- [https://yuxingcad.com](https://yuxingcad.com)

## 与其他版本的关系

这个仓库面向“提取后的本地解析版”发布。

项目原始工程内部还存在另外两种构建形态：

- `official`
  官网网盘版，包含登录、云盘、AI、分享等完整站点能力
- `local-server`
  本地服务版，打开、保存、导出依赖本地 CAD 服务

如果你现在发布的是本地版仓库，只需要理解为：

- 本仓库主角是 `local`
- 其他两种是原始工程里的扩展版本，不是这个 GitHub 本地版仓库的重点

## 功能范围

当前版本保留：

- 本地打开 `DWG/DXF`
- 浏览器内直接解析图纸
- 基础查看
- 基础编辑
- 图层、属性、命令行、状态栏等基础 CAD UI
- 本地字体资源加载

当前版本不强调保证：

- 所有 DWG 特性的完整兼容
- 所有字体和 SHX 结果都完全一致
- 复杂图纸 100% 正确解析

## 开发环境

- `Node.js 18+`
- `npm 9+`

安装依赖：

```bash
npm install
```

## 开发

```bash
npm run dev
```

## 构建

```bash
npm run build
```

输出目录：

```text
dist
```


## 字体资源

本地解析 DWG 时，文字和形文件通常依赖字体资源。

当前项目支持按需拉取字体资源，字体源地址：

- [https://cdn.jsdelivr.net/gh/mlightcad/cad-data/fonts/](https://cdn.jsdelivr.net/gh/mlightcad/cad-data/fonts/)

仓库中也保留了部分本地资源：

- `public/simsun.ttf`
- `public/icons`

如果你想把当前字体 CDN 换成你自己的 GitHub 仓库，并继续使用 jsDelivr，直接修改：

- `public/cad-config.js` 中的 `fontCdnBaseUrl`
- `public/cad-config.js` 中的 `fontManifestApiUrl`

建议你的字体仓库目录结构直接保持与之前一致：

```text
fonts/
├─ simsun.ttf
├─ *.ttf
├─ *.otf
├─ *.woff
├─ *.woff2
└─ *.shx
```

例如你自己的仓库叫 `yuxingcad-fonts`，GitHub 用户名是 `yourname`，那么可以配置为：

```js
window.CAD_CONFIG = {
  serverUrl: '',
  fontCdnBaseUrl: 'https://cdn.jsdelivr.net/gh/yourname/yuxingcad-fonts/fonts/',
  fontManifestApiUrl: 'https://api.github.com/repos/yourname/yuxingcad-fonts/contents/fonts',
};
```

## 已知限制

- 本地解析能力目前还不完善
- 部分复杂 DWG 图纸可能显示不完整
- 字体缺失时文字显示可能异常
- 与桌面 CAD 或官网完整版本相比，能力边界更收敛

## 官网

如果你需要更完整的产品能力，请访问：

- [https://yuxingcad.com](https://yuxingcad.com)

## 交流

- QQ群：`719424250`
