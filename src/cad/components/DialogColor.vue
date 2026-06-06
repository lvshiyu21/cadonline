<template>
  <div v-if="isVisible" class="dialog-overlay" @click="handleOverlayClick">
    <div class="dialog-container" @click.stop>
      <div class="dialog-header">
        <div class="dialog-title">选择颜色</div>
        <button class="dialog-close" @click="close">×</button>
      </div>
      <div class="dialog-body">
        <div class="color-wrapper">
          <!-- 颜色网格 -->
          <div class="color-item-box">
            <div
              v-for="(color, index) in colorsList"
              :key="index"
              class="color-item"
              :class="{ 'color-active': colorIndex === index }"
              :style="{ background: color }"
              @click="checkColor(index, color)"
              :title="`颜色索引: ${index}`"
            ></div>
          </div>
          
          <!-- 底部区域 -->
          <div class="color-footer">
            <div class="color-common-box">
              <!-- 常用颜色 -->
              <div class="common-item-box">
                <div
                  v-for="color in commonColors"
                  :key="color.index"
                  class="common-item"
                  :class="{ 'color-active': colorIndex === color.index }"
                  :style="{ background: color.color }"
                  @click="checkColor(color.index, color.color)"
                  :title="color.name || `索引: ${color.index}`"
                ></div>
              </div>

              <!-- 颜色输入 -->
              <div class="color-input-box">
                <label class="color-input-label">颜色(C)</label>
                <input
                  v-model.number="inputColorIndex"
                  type="number"
                  min="0"
                  max="255"
                  placeholder="输入0~255颜色下标"
                  class="color-input"
                  @keyup.enter="searchColor"
                />
              </div>
            </div>
            
            <!-- 颜色预览 -->
            <div class="color-preview">
              <div
                class="preview-box preview-box-1"
                :style="{ background: initColor || '#fff' }"
                title="原始颜色"
              ></div>
              <div
                class="preview-box preview-box-2"
                :style="{ background: activeColor || '#fff' }"
                title="当前选择"
              ></div>
            </div>
          </div>
        </div>
      </div>
      <div class="dialog-footer">
        <button class="dialog-btn dialog-btn-primary" @click="sureDialog">确定</button>
        <button class="dialog-btn dialog-btn-secondary" @click="close">取消</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { CADModule } from '@cad/types/cad';
import { getCADModule } from '@cad/utils/cad-module-manager';
import { onMounted, ref, watch } from 'vue';

interface ColorItem {
  index: number;
  color: string;
  name?: string;
}

interface Props {
  modelValue?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
});

onMounted(async () => {
  
    let cad_module = await getCADModule();
  initColorList(cad_module);
});
const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'returnColor', data: { index: number; color: string; name?: string }): void;
}>();

const isVisible = ref(false);
const initColor = ref('#ffffff');
const activeColor = ref('#ffffff');
const colorIndex = ref<number | string>(-1);
const inputColorIndex = ref<number | string>('');

// 生成 256 色颜色列表（ACI 颜色索引）
const colorsList = ref<string[]>([]);
const commonColors = ref<ColorItem[]>([
  { index: 1, name: '红色', color: '#ff0000' },
  { index: 2, name: '黄色', color: '#ffff00' },
  { index: 3, name: '绿色', color: '#00ff00' },
  { index: 4, name: '青色', color: '#00ffff' },
  { index: 5, name: '蓝色', color: '#0000ff' },
  { index: 6, name: '紫红色', color: '#ff00ff' },
  { index: 7, name: '白色/黑色', color: '#ffffff' }
]);

// 初始化颜色列表（ACI 256 色）
function initColorList(cad_module: CADModule) {
  // ACI 标准颜色索引 0-255
  const aciColors: string[] = [];
  
  // 索引 0: 透明/未定义
  aciColors[0] = '#000000';
  
  // 索引 1-7: 标准颜色
  aciColors[1] = '#ff0000'; // 红
  aciColors[2] = '#ffff00'; // 黄
  aciColors[3] = '#00ff00'; // 绿
  aciColors[4] = '#00ffff'; // 青
  aciColors[5] = '#0000ff'; // 蓝
  aciColors[6] = '#ff00ff'; // 紫红
  aciColors[7] = '#ffffff'; // 白/黑
   
  // 索引 8-255: 生成渐变颜色
  for (let i = 8; i < 256; i++) {
    
     aciColors[i]=cad_module.mxColor.rgbColorFromIndex(i).name();
  }
  
  colorsList.value = aciColors;
}

 
/**
 * 选择颜色
 */
function checkColor(index: number, color: string) {
  if (index === colorIndex.value) return;
  colorIndex.value = index;
  activeColor.value = color;
  inputColorIndex.value = index;
}

/**
 * 搜索颜色
 */
function searchColor() {
  const index = Number(inputColorIndex.value);
  if (index >= 0 && index < 256) {
    const color = colorsList.value[index];
    if (color) {
      checkColor(index, color);
    }
  }
}

/**
 * 打开对话框
 */
async function openDialog(index: number) {
  let cad_module = await getCADModule();
  initColorList(cad_module);
  
  const openIndex = Number(index);
  if (openIndex >= 0 && openIndex < 256) {
    colorIndex.value = openIndex;
    initColor.value = colorsList.value[openIndex] || '#ffffff';
    activeColor.value = initColor.value;
    inputColorIndex.value = openIndex;
  } else if (openIndex === -1 || openIndex === -2) {
    colorIndex.value = openIndex;
    const commonColor = commonColors.value.find(item => item.index === openIndex);
    if (commonColor) {
      initColor.value = commonColor.color;
      activeColor.value = commonColor.color;
    }
    inputColorIndex.value = '';
  } else {
    colorIndex.value = -1;
    initColor.value = '#ffffff';
    activeColor.value = '#ffffff';
    inputColorIndex.value = '';
  }
  
  isVisible.value = true;
}

/**
 * 确定选择
 */
function sureDialog() {
  let resultColor = activeColor.value;
  let resultIndex = colorIndex.value;
  
  // 如果通过输入框输入了颜色索引
  if (inputColorIndex.value !== '' && Number(inputColorIndex.value) >= 0 && Number(inputColorIndex.value) < 256) {
    resultIndex = Number(inputColorIndex.value);
    resultColor = colorsList.value[resultIndex] || resultColor;
  }
  
  emit('returnColor', {
    index: Number(resultIndex),
    color: resultColor,
    name: resultColor,
  });
  
  close();
}

/**
 * 关闭对话框
 */
function close() {
  isVisible.value = false;
  emit('update:modelValue', false);
}

/**
 * 点击遮罩层
 */
function handleOverlayClick(event: MouseEvent) {
  if (event.target === event.currentTarget) {
    close();
  }
}

// 监听 modelValue 变化
watch(
  () => props.modelValue,
  (val) => {
    isVisible.value = val;
  }
);

watch(isVisible, (val) => {
  emit('update:modelValue', val);
});

 

defineExpose({
  openDialog,
});
</script>

<style scoped>
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
}

.dialog-container {
  background: #252526;
  border: 1px solid #3e3e42;
  border-radius: 4px;
  width: 568px;
  max-width: 90vw;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #3e3e42;
  background: #1e1e1e;
}

.dialog-title {
  font-size: 14px;
  font-weight: 600;
  color: #cccccc;
}

.dialog-close {
  background: none;
  border: none;
  color: #cccccc;
  font-size: 20px;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 2px;
  transition: background 0.2s;
}

.dialog-close:hover {
  background: #3e3e42;
}

.dialog-body {
  padding: 16px;
  overflow-y: auto;
  flex: 1;
}

.color-wrapper {
  display: flex;
  flex-direction: column;
  height: 370px;
}

.color-item-box {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
  margin-bottom: 16px;
}

.color-item {
  width: 19px;
  height: 19px;
  border: 1px solid #fff;
  border-radius: 1px;
  cursor: pointer;
  transition: border-width 0.2s;
}

.color-item:hover {
  border-width: 2px;
  border-color: #0e639c;
}

.color-active {
  border: 2px solid #000 !important;
  box-shadow: 0 0 0 1px #fff;
}

.color-footer {
  display: flex;
  margin-top: 24px;
  width: 100%;
}

.color-common-box {
  flex: 1;
}

.common-item-box {
  display: flex;
  gap: 4px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.common-item {
  width: 24px;
  height: 24px;
  border: 1px solid #fff;
  border-radius: 2px;
  cursor: pointer;
  transition: border-width 0.2s;
}

.common-item:hover {
  border-width: 2px;
  border-color: #0e639c;
}

.color-input-box {
  display: flex;
  align-items: center;
  gap: 8px;
}

.color-input-label {
  width: 62px;
  font-size: 13px;
  color: #cccccc;
}

.color-input {
  flex: 1;
  max-width: 200px;
  padding: 4px 8px;
  background: #1e1e1e;
  border: 1px solid #3e3e42;
  border-radius: 2px;
  color: #cccccc;
  font-size: 13px;
  outline: none;
}

.color-input:focus {
  border-color: #0e639c;
}

.color-preview {
  position: relative;
  margin-left: 16px;
  width: 100px;
  height: 80px;
}

.preview-box {
  border: 1px solid #c8c6c6;
  background: #fff;
}

.preview-box-1 {
  margin-left: 40px;
  width: 40px;
  height: 40px;
}

.preview-box-2 {
  position: absolute;
  top: 20px;
  width: 60px;
  height: 60px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid #3e3e42;
  background: #1e1e1e;
}

.dialog-btn {
  padding: 6px 16px;
  border: none;
  border-radius: 2px;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.2s;
}

.dialog-btn-primary {
  background: #0e639c;
  color: white;
}

.dialog-btn-primary:hover {
  background: #1177bb;
}

.dialog-btn-secondary {
  background: #3e3e42;
  color: #cccccc;
}

.dialog-btn-secondary:hover {
  background: #4e4e52;
}

/* 滚动条样式 */
.dialog-body::-webkit-scrollbar {
  width: 8px;
}

.dialog-body::-webkit-scrollbar-track {
  background: #1e1e1e;
}

.dialog-body::-webkit-scrollbar-thumb {
  background: #3e3e42;
  border-radius: 4px;
}

.dialog-body::-webkit-scrollbar-thumb:hover {
  background: #4e4e52;
}
</style>

