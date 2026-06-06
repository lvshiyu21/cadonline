<template>
  <div class="command-line-overlay" @mousedown.stop>
    <!-- 子命令快捷键按钮 -->
    <div v-if="promptKeywords.length" class="keyword-buttons">
      <button
        v-for="kw in promptKeywords"
        :key="kw.key"
        type="button"
        class="keyword-btn"
        @click="submitKeyword(kw.key)"
      >
        <span class="keyword-label">{{ kw.label }}</span>
        <span class="keyword-key">{{ kw.key }}</span>
      </button>
    </div>

    <!-- 命令搜索建议 -->
    <ul v-if="showSuggestions" class="command-suggestions">
      <li
        v-for="(item, index) in commandSuggestions"
        :key="item.name"
        :class="['suggestion-item', { active: index === suggestionIndex }]"
        @mousedown.prevent="selectSuggestion(item)"
      >
        <span class="suggestion-name">{{ item.name }}</span>
        <span class="suggestion-label">{{ item.label }}</span>
      </li>
    </ul>

    <!-- 输出历史（可折叠） -->
    <div
      v-show="isOutputVisible"
      class="console-output custom-scrollbar"
      ref="outputRef"
      @click="focusInput"
    >
      <div
        v-for="(item, index) in outputHistory"
        :key="index"
        :class="['output-line', 'cmd-' + item.type]"
      >
        <span v-if="item.type === 'command'" class="cmd-prefix">命令: </span>
        <span v-else-if="item.type === 'error'" class="cmd-prefix cmd-err">错误: </span>
        <span v-else-if="item.type === 'prompt'" class="cmd-prefix cmd-prompt-prefix">提示: </span>
        {{ item.text }}
      </div>
    </div>

    <!-- 主命令栏 -->
    <div class="command-bar" @click="focusInput">
      <span class="cli-prefix">&gt;_</span>
      <span v-if="currentPrompt" class="prompt-text">{{ currentPrompt }}</span>
      <input
        ref="inputRef"
        v-model="inputText"
        type="text"
        class="command-input-field"
        :placeholder="currentPrompt ? '' : '输入命令或搜索…'"
        autocomplete="off"
        spellcheck="false"
        @keydown="handleKeyDown"
      />
      <button
        type="button"
        class="toggle-output-btn"
        @click.stop="toggleOutput"
        :title="isOutputVisible ? '隐藏输出' : '显示输出'"
      >
        {{ isOutputVisible ? '▼' : '▲' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { cadEventBus } from '@cad/utils/cadEventBus';
import { getCadCallback } from '@cad/utils/cad-module-manager';
import { parsePromptKeywords } from '@cad/utils/commandPromptParser';
import { resolveCommandName, searchCommands, type CadCommandEntry } from '@cad/constants/cad-commands';

interface Props {
  executeCommand?: (commandName: string) => Promise<void>;
}

type OutputType = 'command' | 'output' | 'error' | 'prompt';

interface OutputItem {
  type: OutputType;
  text: string;
}

const props = defineProps<Props>();

const outputRef = ref<HTMLDivElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);
const inputText = ref('');
const outputHistory = ref<OutputItem[]>([]);
const commandHistory = ref<string[]>([]);
const historyIndex = ref(-1);
const isOutputVisible = ref(false);
const currentPrompt = ref('');
const suggestionIndex = ref(-1);
const commandListVersion = ref(0);

const isInCommand = computed(() => !!currentPrompt.value);

const promptKeywords = computed(() =>
  currentPrompt.value ? parsePromptKeywords(currentPrompt.value) : []
);

const commandSuggestions = computed(() => {
  void commandListVersion.value;
  return !isInCommand.value ? searchCommands(inputText.value) : [];
});

const showSuggestions = computed(
  () => !isInCommand.value && inputText.value.trim().length > 0 && commandSuggestions.value.length > 0
);

watch(inputText, () => {
  suggestionIndex.value = -1;
});

watch(currentPrompt, () => {
  suggestionIndex.value = -1;
});

function addOutput(text: string, type: OutputType = 'output') {
  outputHistory.value.push({ type, text });
  scrollToBottom();
}

function scrollToBottom() {
  nextTick(() => {
    if (outputRef.value) outputRef.value.scrollTop = outputRef.value.scrollHeight;
  });
}

function handleKeyDown(e: KeyboardEvent) {
  if (showSuggestions.value) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      suggestionIndex.value = Math.min(
        suggestionIndex.value + 1,
        commandSuggestions.value.length - 1
      );
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (suggestionIndex.value <= 0) {
        suggestionIndex.value = -1;
        handleArrowUpHistory();
      } else {
        suggestionIndex.value--;
      }
      return;
    }
    if (e.key === 'Tab' && commandSuggestions.value.length) {
      e.preventDefault();
      const idx = suggestionIndex.value >= 0 ? suggestionIndex.value : 0;
      selectSuggestion(commandSuggestions.value[idx]);
      return;
    }
  }

  if (e.key === 'Escape') {
    e.preventDefault();
    handleEscape();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    if (showSuggestions.value && suggestionIndex.value >= 0) {
      void executeCommandFromSuggestion(commandSuggestions.value[suggestionIndex.value]);
      return;
    }
    void handleEnter();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    handleArrowUpHistory();
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    handleArrowDownHistory();
  } else if (isInCommand.value && !inputText.value && promptKeywords.value.length) {
    handleKeywordShortcut(e);
  }
}

function handleKeywordShortcut(e: KeyboardEvent) {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key.length !== 1) return;

  const key = e.key;
  const matched = promptKeywords.value.find(
    (kw) => kw.key.toLowerCase() === key.toLowerCase()
  );
  if (matched) {
    e.preventDefault();
    submitKeyword(matched.key);
  }
}

function submitKeyword(key: string) {
  addOutput(`${currentPrompt.value} ${key}`, 'command');
  inputText.value = '';
  try {
    getCadCallback()?.handleUserString(key);
  } catch (err) {
    console.warn('[CommandLine] submitKeyword error:', err);
  }
}

function handleEscape() {
  inputText.value = '';
  currentPrompt.value = '';
  suggestionIndex.value = -1;
  try {
    getCadCallback()?.handleUserString('\x1b');
  } catch { /* ignore */ }
  addOutput('*取消*', 'output');
}

async function handleEnter() {
  const text = inputText.value.trim();
  inputText.value = '';
  suggestionIndex.value = -1;

  if (currentPrompt.value) {
    addOutput(`${currentPrompt.value} ${text}`, 'command');
    try {
      getCadCallback()?.handleUserString(text);
    } catch (e) {
      console.warn('[CommandLine] handleUserString error:', e);
    }
    return;
  }

  if (!text) return;

  if (!commandHistory.value.length || commandHistory.value[commandHistory.value.length - 1] !== text) {
    commandHistory.value.push(text);
  }
  historyIndex.value = -1;

  addOutput(text, 'command');

  if (props.executeCommand) {
    try {
      await props.executeCommand(resolveCommandName(text));
    } catch (error) {
      addOutput(`执行失败: ${error}`, 'error');
    }
  }
}

function selectSuggestion(item: CadCommandEntry) {
  inputText.value = item.name;
  suggestionIndex.value = -1;
  focusInput();
}

async function executeCommandFromSuggestion(item: CadCommandEntry) {
  const text = item.name;
  inputText.value = '';
  suggestionIndex.value = -1;

  if (!commandHistory.value.length || commandHistory.value[commandHistory.value.length - 1] !== text) {
    commandHistory.value.push(text);
  }
  historyIndex.value = -1;

  addOutput(text, 'command');

  if (props.executeCommand) {
    try {
      await props.executeCommand(resolveCommandName(text));
    } catch (error) {
      addOutput(`执行失败: ${error}`, 'error');
    }
  }
}

function handleArrowUpHistory() {
  if (!commandHistory.value.length) return;
  if (historyIndex.value < commandHistory.value.length - 1) {
    historyIndex.value++;
    inputText.value = commandHistory.value[commandHistory.value.length - 1 - historyIndex.value];
  }
}

function handleArrowDownHistory() {
  if (!commandHistory.value.length) return;
  if (historyIndex.value > 0) {
    historyIndex.value--;
    inputText.value = commandHistory.value[commandHistory.value.length - 1 - historyIndex.value];
  } else if (historyIndex.value === 0) {
    historyIndex.value = -1;
    inputText.value = '';
  }
}

function focusInput() {
  nextTick(() => {
    if (inputRef.value) {
      inputRef.value.focus();
      const len = inputRef.value.value.length;
      inputRef.value.setSelectionRange(len, len);
    }
  });
}

/** 画布键盘输入转发：非命令状态下将字符写入命令行 */
function focusAndType(char: string) {
  if (isInCommand.value) return;
  inputText.value += char;
  focusInput();
}

function handleBackspace() {
  if (isInCommand.value) return;
  if (inputText.value.length > 0) {
    inputText.value = inputText.value.slice(0, -1);
  }
  focusInput();
}

function isCommandActive() {
  return isInCommand.value;
}

function toggleOutput() {
  isOutputVisible.value = !isOutputVisible.value;
}

let unsubscribe: (() => void) | null = null;

onMounted(() => {
  addOutput('命令行已就绪', 'output');
  setTimeout(focusInput, 100);

  unsubscribe = cadEventBus.on(({ type, text }) => {
    if (type === 'commands-changed') {
      commandListVersion.value++;
      return;
    }
    if (type === 'prompt') {
      currentPrompt.value = text;
      if (text) {
        addOutput(text, 'prompt');
        focusInput();
      }
    } else if (type === 'output' || type === 'error' || type === 'command') {
      addOutput(text, type);
    }
  });
});

onUnmounted(() => {
  unsubscribe?.();
});

defineExpose({
  addOutput,
  focusInput,
  focusAndType,
  handleBackspace,
  isCommandActive,
});
</script>

<style scoped>
.command-line-overlay {
  position: absolute;
  left: 50%;
  bottom: 28px;
  transform: translateX(-50%);
  width: min(760px, calc(100% - 48px));
  z-index: 20;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  pointer-events: none;
}

.command-line-overlay > * {
  pointer-events: auto;
}

.keyword-buttons {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
  max-width: 100%;
}

.keyword-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 6px;
  background: rgba(30, 30, 47, 0.92);
  color: #e5e7eb;
  font-size: 12px;
  cursor: pointer;
  backdrop-filter: blur(8px);
  transition: background-color 0.15s, border-color 0.15s;
}

.keyword-btn:hover {
  background: rgba(58, 58, 85, 0.95);
  border-color: rgba(147, 197, 253, 0.35);
}

.keyword-label {
  color: #f3f4f6;
}

.keyword-key {
  color: #93c5fd;
  font-weight: 600;
  font-family: 'Consolas', 'Courier New', monospace;
}

.command-suggestions {
  width: 100%;
  margin: 0;
  padding: 4px 0;
  list-style: none;
  border-radius: 8px;
  background: rgba(26, 26, 44, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  max-height: 220px;
  overflow-y: auto;
}

.suggestion-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 14px;
  cursor: pointer;
  font-size: 12px;
}

.suggestion-item:hover,
.suggestion-item.active {
  background: rgba(79, 195, 247, 0.12);
}

.suggestion-name {
  color: #93c5fd;
  font-family: 'Consolas', 'Courier New', monospace;
  font-weight: 600;
}

.suggestion-label {
  color: #9ca3af;
}

.console-output {
  width: 100%;
  max-height: 120px;
  overflow-y: auto;
  padding: 8px 12px;
  border-radius: 8px;
  background: rgba(26, 26, 44, 0.88);
  border: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(8px);
  font-family: 'Consolas', 'Courier New', monospace;
  font-size: 12px;
  color: #e0e0e0;
  line-height: 1.5;
  cursor: text;
}

.output-line {
  word-wrap: break-word;
}

.cmd-prefix {
  color: #93c5fd;
}

.cmd-err {
  color: #f87171;
}

.cmd-prompt-prefix {
  color: #fbbf24;
}

.command-bar {
  width: 100%;
  min-height: 40px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 8px 0 14px;
  border-radius: 8px;
  background: rgba(45, 45, 63, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  cursor: text;
}

.cli-prefix {
  flex-shrink: 0;
  color: #4fc3f7;
  font-family: 'Consolas', 'Courier New', monospace;
  font-size: 13px;
  font-weight: 700;
  user-select: none;
}

.prompt-text {
  flex-shrink: 1;
  color: #e5e7eb;
  font-size: 12px;
  font-family: 'Consolas', 'Courier New', monospace;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 45%;
}

.command-input-field {
  flex: 1;
  min-width: 80px;
  background: transparent;
  font-size: 12px;
  color: #fff;
  outline: none;
  border: none;
  font-family: 'Consolas', 'Courier New', monospace;
  padding: 8px 0;
}

.command-input-field:focus {
  outline: none;
}

.command-input-field::placeholder {
  color: #6b7280;
}

.toggle-output-btn {
  flex-shrink: 0;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #9ca3af;
  cursor: pointer;
  padding: 4px 7px;
  font-size: 10px;
  line-height: 1;
  border-radius: 4px;
  transition: background-color 0.15s, border-color 0.15s;
}

.toggle-output-btn:hover {
  background: rgba(58, 58, 85, 0.8);
  border-color: rgba(255, 255, 255, 0.2);
  color: #e0e0e0;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
  height: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #4b5563;
  border-radius: 10px;
}
</style>
