<template>
  <div class="ai-panel">
    <div class="section-title">AI 设计助手</div>
    <div class="ai-desc">描述你的设计需求，AI 将自动生成并执行 CAD 图形。</div>

    <!-- 输入区 -->
    <textarea
      v-model="inputText"
      class="ai-prompt"
      placeholder="例如：画一个圆心在(100,100)半径50的圆..."
      @keydown.enter.exact.prevent="handleGenerate"
    ></textarea>

    <div class="ai-actions-row">
      <button
        type="button"
        class="btn btn-primary btn-generate"
        :disabled="isRunning || !inputText.trim()"
        @click="handleGenerate"
      >
        <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
          <polygon points="3,2 14,8 3,14" fill="currentColor" stroke="none" />
        </svg>
        {{ isRunning ? '生成中...' : '生成并执行' }}
      </button>
      <div v-if="history.length" class="history-dropdown">
        <button type="button" class="history-trigger" title="最近记录">
          最近记录
          <span class="history-badge">{{ history.length }}</span>
        </button>
        <div class="history-menu-outer">
          <ul class="history-menu" role="menu">
            <li v-for="(h, i) in history" :key="i" role="none">
              <button type="button" class="history-menu-item" role="menuitem" :title="h" @click="applyHistory(h)">
                {{ h }}
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 状态反馈 -->
    <div v-if="statusMsg" class="status-msg" :class="statusType">{{ statusMsg }}</div>

    <!-- 生成的代码预览 -->
    <template v-if="lastCode">
      <div class="section-title" style="margin-top: 12px">生成的代码</div>
      <pre class="code-preview"><code class="hljs" v-html="highlightCadJavaScript(lastCode)"></code></pre>
      <button
        type="button"
        class="btn btn-reexec"
        :disabled="isRunning || !lastCode.trim()"
        @click="handleReexecute"
      >
        再次执行
      </button>
    </template>

    <!-- 常用模板 -->
    <div class="section-title" style="margin-top: 12px">常用模板</div>
    <div class="template-list">
      <button
        v-for="tpl in templates"
        :key="tpl.label"
        class="btn"
        :disabled="isRunning"
        @click="runTemplate(tpl.prompt)"
      >
        {{ tpl.label }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import type { CADModule, mxCadMap } from '@cad/types/cad';
import { highlightCadJavaScript } from '@cad/ai/highlight-cad-code';
import {
  generateCodeFromNaturalLanguage,
  MAX_CAD_EXEC_REPAIR_ROUNDS,
  repairCadCodeAfterExecutionFailure,
} from '@cad/ai/code-generator';
import { safeExecuteCode } from '@cad/ai/code-executor';
import { useApi } from '@/composables/useApi';

interface Props {
  module?: CADModule | null;
  map?: mxCadMap | null;
  executeCommand?: (cmd: string) => Promise<void>;
}

const props = withDefaults(defineProps<Props>(), {
  module: null,
  map: null,
});

const { apiGet, apiPostJson } = useApi();

const inputText = ref('');
const isRunning = ref(false);
const statusMsg = ref('');
const statusType = ref<'success' | 'error' | ''>('');
const lastCode = ref('');
const history = ref<string[]>([]);

const templates = [
  { label: '标准房间（4000×3000）', prompt: '画一个宽4000高3000的矩形' },
  { label: '同心圆组（r=50/100/150）', prompt: '分别画三个圆心在原点半径为50、100、150的圆' },
  { label: '水平直线（长200）', prompt: '水平直线200' },
];

function applyHistory(h: string) {
  inputText.value = h;
}

async function loadPromptHistory(): Promise<void> {
  try {
    const { ok, body } = await apiGet<string[]>('/api/v1/me/cad-ai-prompts');
    if (ok && body?.success && Array.isArray(body.data)) {
      history.value = body.data;
    }
  } catch {
    /* 未登录或网络失败时保持本地为空 */
  }
}

async function savePromptToBackend(prompt: string): Promise<void> {
  const p = prompt.trim();
  if (!p) return;
  try {
    const { ok } = await apiPostJson<unknown, { prompt: string }>(
      '/api/v1/me/cad-ai-prompts',
      { prompt: p },
    );
    if (ok) {
      await loadPromptHistory();
    }
  } catch {
    /* 忽略同步失败，不阻塞 CAD 流程 */
  }
}

onMounted(() => {
  void loadPromptHistory();
});

async function handleReexecute() {
  const code = lastCode.value.trim();
  if (!code || isRunning.value) return;

  if (!props.module || !props.map || !props.executeCommand) {
    statusMsg.value = '❌ CAD 模块未初始化，请等待加载完成';
    statusType.value = 'error';
    return;
  }

  isRunning.value = true;
  statusMsg.value = '正在再次执行...';
  statusType.value = '';

  try {
    const execResult = await safeExecuteCode(code, {
      Module: props.module,
      map: props.map,
      executeCommand: props.executeCommand,
    });

    if (execResult.success) {
      statusMsg.value = '✅ 再次执行成功';
      statusType.value = 'success';
    } else {
      statusMsg.value = `❌ 执行失败: ${execResult.error}`;
      statusType.value = 'error';
    }
  } finally {
    isRunning.value = false;
  }
}

async function handleGenerate() {
  const text = inputText.value.trim();
  if (!text || isRunning.value) return;

  if (!props.module || !props.map || !props.executeCommand) {
    statusMsg.value = '❌ CAD 模块未初始化，请等待加载完成';
    statusType.value = 'error';
    return;
  }

  isRunning.value = true;
  statusMsg.value = '正在生成代码...';
  statusType.value = '';
  lastCode.value = '';

  try {
    const result = await generateCodeFromNaturalLanguage(text, {
      Module: props.module,
      map: props.map,
      executeCommand: props.executeCommand,
    });

    if (!result.success || !result.code) {
      statusMsg.value = `❌ ${result.error || '生成失败'}`;
      statusType.value = 'error';
      return;
    }

    lastCode.value = result.code;
    statusMsg.value = '正在执行...';

    let code = result.code;
    let execResult = await safeExecuteCode(code, {
      Module: props.module,
      map: props.map,
      executeCommand: props.executeCommand,
    });

    let repairRound = 0;
    while (!execResult.success && repairRound < MAX_CAD_EXEC_REPAIR_ROUNDS) {
      repairRound += 1;
      statusMsg.value = `执行失败，正在第 ${repairRound} 次修复...`;
      statusType.value = '';

      const repair = await repairCadCodeAfterExecutionFailure(
        text,
        code,
        execResult.error || '未知执行错误',
        repairRound,
      );

      if (!repair.success || !repair.code) {
        statusMsg.value = `❌ 第 ${repairRound} 次修复失败: ${repair.error || '未返回代码'}`;
        statusType.value = 'error';
        break;
      }

      code = repair.code;
      lastCode.value = code;
      statusMsg.value = `第 ${repairRound} 次修复完成，正在执行...`;

      execResult = await safeExecuteCode(code, {
        Module: props.module,
        map: props.map,
        executeCommand: props.executeCommand,
      });
    }

    if (execResult.success) {
      statusMsg.value =
        repairRound > 0 ? `✅ 经 ${repairRound} 次修复后执行成功` : '✅ 执行成功';
      statusType.value = 'success';
      await savePromptToBackend(text);
      inputText.value = '';
    } else if (repairRound >= MAX_CAD_EXEC_REPAIR_ROUNDS) {
      statusMsg.value = `❌ 已重试 ${MAX_CAD_EXEC_REPAIR_ROUNDS} 次仍失败: ${execResult.error}`;
      statusType.value = 'error';
    } else if (repairRound === 0) {
      statusMsg.value = `❌ 执行失败: ${execResult.error}`;
      statusType.value = 'error';
    }
  } finally {
    isRunning.value = false;
  }
}

function runTemplate(prompt: string) {
  inputText.value = prompt;
  handleGenerate();
}
</script>

<style scoped>
.ai-panel {
  padding: 12px;
  display: flex;
  flex-direction: column;
}
.section-title {
  font-size: 10px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 8px;
}
.ai-desc {
  font-size: 11px;
  color: #9ca3af;
  margin-bottom: 8px;
  line-height: 1.6;
}
.ai-prompt {
  width: 100%;
  height: 72px;
  background: #1a1a2c;
  border: 1px solid #4b5563;
  border-radius: 4px;
  color: #e0e0e0;
  font-size: 12px;
  padding: 6px 8px;
  resize: vertical;
  font-family: inherit;
  outline: none;
  line-height: 1.5;
  margin-bottom: 8px;
  box-sizing: border-box;
}
.ai-prompt:focus {
  border-color: #0078d7;
}
.ai-actions-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.ai-actions-row .btn-generate {
  flex: 1;
  min-width: 0;
  width: auto;
  margin-bottom: 0;
}
.btn {
  width: 100%;
  font-size: 12px;
  padding: 6px 8px;
  border-radius: 4px;
  background: #3a3a55;
  color: #e0e0e0;
  border: 1px solid #4b5563;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-bottom: 4px;
}
.btn:hover:not(:disabled) {
  background: #4b5563;
}
.btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.btn-primary {
  background: #0078d7;
  border-color: #0078d7;
}
.btn-primary:hover:not(:disabled) {
  background: #005fa3;
}
.btn-reexec {
  margin-bottom: 8px;
}
.status-msg {
  font-size: 11px;
  padding: 5px 8px;
  border-radius: 4px;
  margin-bottom: 8px;
  line-height: 1.5;
  background: rgba(255, 255, 255, 0.05);
  color: #9ca3af;
}
.status-msg.success {
  color: #4ade80;
  background: rgba(74, 222, 128, 0.08);
}
.status-msg.error {
  color: #f87171;
  background: rgba(248, 113, 113, 0.08);
}
.code-preview {
  box-sizing: border-box;
  max-height: 200px;
  background: #0d1117;
  border: 1px solid #374151;
  border-radius: 4px;
  padding: 8px;
  font-size: 11px;
  font-family: 'Consolas', 'Cascadia Code', monospace;
  overflow: auto;
  margin: 0 0 4px;
}

.code-preview code.hljs {
  display: block;
  padding: 0;
  margin: 0;
  background: transparent;
  font-size: inherit;
  font-family: inherit;
  line-height: 1.55;
  white-space: pre;
  overflow-x: visible;
  word-break: normal;
}
.code-preview::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.code-preview::-webkit-scrollbar-track {
  background: #0d1117;
}
.code-preview::-webkit-scrollbar-thumb {
  background: #3e3e42;
  border-radius: 4px;
}
.code-preview::-webkit-scrollbar-thumb:hover {
  background: #4e4e52;
}
.template-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* 历史：与「生成并执行」同一行，悬停/聚焦展开菜单 */
.history-dropdown {
  position: relative;
  flex-shrink: 0;
  z-index: 20;
}
.history-trigger {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  color: #d1d5db;
  padding: 6px 8px;
  min-height: 34px;
  box-sizing: border-box;
  border-radius: 4px;
  border: 1px solid #4b5563;
  cursor: pointer;
  user-select: none;
  font-family: inherit;
  background: #3a3a55;
  white-space: nowrap;
}
.history-trigger:hover {
  color: #fff;
  border-color: #6b7280;
  background: #4b5563;
}
.history-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  font-size: 10px;
  font-weight: 600;
  color: #e0e0e0;
  background: #3a3a55;
  border-radius: 999px;
}
.history-menu-outer {
  display: none;
  position: absolute;
  right: 0;
  left: auto;
  top: 100%;
  padding-top: 4px;
  min-width: 220px;
  max-width: min(280px, 85vw);
}
.history-dropdown:hover .history-menu-outer,
.history-dropdown:focus-within .history-menu-outer {
  display: block;
}
.history-menu {
  margin: 0;
  padding: 4px;
  list-style: none;
  background: #2d2d3a;
  border: 1px solid #4b5563;
  border-radius: 6px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
  max-height: 220px;
  overflow-y: auto;
}
.history-menu-item {
  display: block;
  width: 100%;
  text-align: left;
  font-size: 11px;
  color: #e0e0e0;
  padding: 6px 8px;
  margin: 0;
  border: none;
  border-radius: 4px;
  background: transparent;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-family: inherit;
}
.history-menu-item:hover {
  background: #3d3d4d;
}
.history-menu::-webkit-scrollbar {
  width: 6px;
}
.history-menu::-webkit-scrollbar-thumb {
  background: #4b5563;
  border-radius: 4px;
}
</style>
