import { getCADModuleSync } from '@cad/utils/cad-module-manager';

export interface PromptKeyword {
  label: string;
  key: string;
}

/** 正则解析 `[名称(快捷键)/...]` 片段 */
function parsePromptKeywordsRegex(prompt: string): PromptKeyword[] {
  const match = prompt.match(/\[([^\]]+)\]/);
  if (!match) return [];

  return match[1]
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const m = part.match(/^(.+?)\(([^)]+)\)$/);
      if (m) return { label: m[1].trim(), key: m[2].trim() };
      return { label: part, key: part.charAt(0) };
    });
}

/** 优先使用 C++ 侧 parseKeywordOptions，失败时回退到正则 */
export function parsePromptKeywords(prompt: string): PromptKeyword[] {
  if (!prompt) return [];

  const Module = getCADModuleSync();
  if (Module?.mxCommandDesc?.parseKeywordOptions) {
    try {
      const options = Module.mxCommandDesc.parseKeywordOptions(prompt);
      const result: PromptKeyword[] = [];
      for (let i = 0; i < options.size(); i++) {
        const opt = options.get(i);
        const label = opt.label()?.trim();
        const key = opt.key()?.trim();
        if (label && key) result.push({ label, key });
      }
      if (result.length) return result;
    } catch {
      /* fallback */
    }
  }

  return parsePromptKeywordsRegex(prompt);
}
