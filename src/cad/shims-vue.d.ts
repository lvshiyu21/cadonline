/// <reference types="vite/client" />
import type { DefineComponent } from 'vue';

declare module '*.vue' {
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

declare global {
  const defineProps: typeof import('vue')['defineProps'];
  const defineEmits: typeof import('vue')['defineEmits'];
  const defineExpose: typeof import('vue')['defineExpose'];
  const withDefaults: typeof import('vue')['withDefaults'];
}

export {};
