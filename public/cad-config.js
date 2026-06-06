// 全局 CAD 配置文件（部署可直接改 dist/config.js，无需重新编译）
//
// serverUrl:
//   - 空字符串 ''：使用当前页面同源路径 /api/...（npm run dev / vite preview 已配置代理到 CAD 服务；
//     生产环境需 Nginx 等将 /api 反代到 CAD 后端）
//   - 完整 URL：浏览器直连该后端（须后端已开 CORS；https 页面不可填 http，否则会被浏览器拦截）
//
// fontCdnBaseUrl:
//   - CAD 字体资源 CDN 根目录
//   - 建议保留与原 fonts 目录一致的结构，例如：
//     https://oss.yuxingcad.com/cad_data/fonts/
//
// fontManifestApiUrl:
//   - 字体清单文件地址，建议和字体文件放在同一目录
//   - 例如：
//     https://oss.yuxingcad.com/cad_data/fonts/manifest.json
//
// 目录结构建议直接参照原来仓库：
//   fonts/
//     simsun.ttf
//     *.ttf
//     *.otf
//     *.woff
//     *.woff2
//     *.shx

window.CAD_CONFIG = {
  serverUrl: '',
  fontCdnBaseUrl: 'https://oss.yuxingcad.com/cad_data/fonts/',
  fontManifestApiUrl: 'https://oss.yuxingcad.com/cad_data/fonts/manifest.json',
};
