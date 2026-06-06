# AI 代码生成模块

这个模块提供了将自然语言转换为可执行的 CAD 命令代码的功能。

## 目录结构

```
ai/
├── code-generator.ts    # 代码生成器，将自然语言转换为代码
├── code-executor.ts    # 代码执行器，在安全上下文中执行生成的代码
├── highlight-cad-code.ts  # 生成代码语法高亮（highlight.js）
└── README.md           # 本文件
```

## 功能说明

### 1. 代码生成器 (`code-generator.ts`)

- **功能**: 将用户的自然语言描述转换为可执行的 JavaScript 代码
- **支持方式**:
  - 模板匹配：内置常用命令模板（画圆、画线、移动等）
  - AI API：可配置外部 AI API 进行更复杂的代码生成

### 2. 代码执行器 (`code-executor.ts`)

- **功能**: 在安全的上下文中执行生成的代码
- **安全特性**:
  - 使用 Function 构造函数而非 eval
  - 限制可访问的上下文对象（Module、map、executeCommand）
  - 捕获所有执行错误

## 使用方法

### 在组件中使用

```vue
<script setup lang="ts">
import { generateCodeFromNaturalLanguage } from '@/ai/code-generator';
import { safeExecuteCode } from '@/ai/code-executor';

// 生成代码
const result = await generateCodeFromNaturalLanguage('画一个圆');

if (result.success && result.code) {
  // 执行代码
  const execResult = await safeExecuteCode(result.code, {
    Module: cadModule,
    map: cadMap,
    executeCommand: executeCommand,
  });
}
</script>
```

## 配置 AI 网关

官方站点通过 **后端** `POST /api/ai/cad-generate`（见 `code-generator.ts` 中的 `callBackendCadGenerate`）生成代码；在业务侧配置网关与 `VITE_API_BASE` 等即可，无需单独弹窗组件。

## 代码模板

当前支持的模板命令：

- `画圆` / `circle` - 绘制圆形
- `画线` / `line` - 绘制直线
- `移动` / `move` - 移动对象
- `矩形` / `rectangle` - 绘制矩形
- `圆弧` / `arc` - 绘制圆弧
- `复制` / `copy` - 复制对象
- `旋转` / `rotate` - 旋转对象

可以在 `code-generator.ts` 中的 `CODE_TEMPLATES` 对象中添加更多模板。

## 安全注意事项

代码执行器会检查并阻止以下危险操作：

- `eval()`
- `Function()` 构造函数（除了用于执行代码的特定用法）
- `import` / `require`
- `fetch()` / `XMLHttpRequest`
- `localStorage` / `sessionStorage`
- `document.*` / `window.*`

## 扩展

### 添加新的代码模板

在 `code-generator.ts` 的 `CODE_TEMPLATES` 中添加：

```typescript
const CODE_TEMPLATES: Record<string, string> = {
  // ... 现有模板
  '新命令': `
    // 你的代码模板
    await executeCommand('newcommand');
  `,
};
```

### 自定义 AI API 集成

修改 `code-generator.ts` 中的 `callAIAPI` 函数以适配你的 AI API 格式。




