/**
 * CAD AI 生成代码的语法高亮（highlight.js，仅注册 javascript，减小体积）。
 * 主题 CSS 在此模块一次性导入，供 AIPanel 等展示生成代码时使用。
 */
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import 'highlight.js/styles/github-dark.min.css';

let languageRegistered = false;

function ensureJavaScriptLanguage(): void {
  if (!languageRegistered) {
    hljs.registerLanguage('javascript', javascript);
    languageRegistered = true;
  }
}

/** 返回已转义、带 hljs class 的 HTML，供 v-html 使用 */
export function highlightCadJavaScript(code: string | undefined): string {
  if (!code) return '';
  ensureJavaScriptLanguage();
  try {
    return hljs.highlight(code, { language: 'javascript', ignoreIllegals: true }).value;
  } catch {
    return hljs.highlightAuto(code, ['javascript', 'typescript']).value;
  }
}
