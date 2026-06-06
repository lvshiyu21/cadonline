/**
 * 代码执行器
 * 在安全的上下文中执行生成的代码
 */

import type { CADModule, mxCadMap } from '@cad/types/cad';
import { toRaw } from 'vue';
import { validateCodeSafety } from '@cad/ai/code-generator';

export interface ExecutionContext {
  Module: CADModule;
  map: mxCadMap;
  executeCommand: (commandName: string) => Promise<void>;
}

export interface ExecutionResult {
  success: boolean;
  output?: string | number | boolean | object | null;
  error?: string;
}

/**
 * 执行生成的代码
 */
export async function executeGeneratedCode(
  code: string,
  context: ExecutionContext
): Promise<ExecutionResult> {
  try {
    // 确保获取原始对象，而不是响应式包装的对象
    const Module = toRaw(context.Module);
    const map = toRaw(context.map);
    const executeCommand = toRaw(context.executeCommand);
    
    // 确保 map 是真正的 mxCadMap 实例
    if (!map) {
      return { success: false, error: 'map 对象为空' };
    }
    if (!Module) {
      return { success: false, error: 'Module 对象为空' };
    }

    const safetyCheck = validateCodeSafety(code);
    if (!safetyCheck.safe) {
      return { success: false, error: safetyCheck.reason };
    }
    
    // 创建执行上下文对象
    const execContext = {
      Module,
      map,
      executeCommand,
      console: {
        log: (...args: unknown[]) => console.log('[Generated Code]', ...args),
        error: (...args: unknown[]) => console.error('[Generated Code]', ...args),
        warn: (...args: unknown[]) => console.warn('[Generated Code]', ...args),
      },
    };

    // 使用 Function 构造函数，通过参数传递上下文
    // 生成的代码通过 context 对象访问变量
    const wrappedCode = `
      return (async function(context) {
        const { Module, map, executeCommand, console } = context;
        ${code}
      })(context);
    `;

    const executor = new Function('context', wrappedCode);
    const result = await executor(execContext);

    return {
      success: true,
      output: result,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '执行失败',
    };
  }
}

/**
 * 执行代码并捕获所有错误
 */
export async function safeExecuteCode(
  code: string,
  context: ExecutionContext
): Promise<ExecutionResult> {
  try {
    return await executeGeneratedCode(code, context);
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '未知错误',
    };
  }
}

