/**
 * AI 代码生成器
 * 将自然语言转换为可执行的 CAD 命令代码（经后端 POST /api/ai/cad-generate）。
 */

import type { CADModule } from '@cad/types/cad';
import type { mxCadMap } from '@cad/lib/webcanvas';
import { getYcApiBase, YC_ACCESS_TOKEN_KEY } from '@cad/utils/ycApi';

export interface CodeGenerationResult {
  success: boolean;
  code?: string;
  explanation?: string;
  error?: string;
}

/** 浏览器执行失败后，向后端请求修复的最大轮次 */
export const MAX_CAD_EXEC_REPAIR_ROUNDS = 3;

interface CadGenerateContext {
  cadContext?: Record<string, unknown>;
  skillIds?: string[];
}

interface CadGenerateRepairParams {
  failedCode: string;
  executionError: string;
  repairAttempt: number;
}

interface BackendCadGenerateResponse {
  success: boolean;
  code?: string;
  explanation?: string;
  rationale?: string;
  risk_flags?: string[];
  error?: string;
  trace_id?: string;
}

/**
 * 通过后端 POST /api/ai/cad-generate（yc-server 转发或独立网关 + yc-ai-service）。
 */
async function callBackendCadGenerate(
  naturalLanguage: string,
  context?: CadGenerateContext,
  repair?: CadGenerateRepairParams
): Promise<CodeGenerationResult> {
  const base = getYcApiBase().replace(/\/+$/, '');
  const url = `${base}/api/ai/cad-generate`;
  const token =
    typeof localStorage !== 'undefined' ? localStorage.getItem(YC_ACCESS_TOKEN_KEY) : null;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const body: Record<string, unknown> = {
    prompt: naturalLanguage,
    structured: true,
    cad_context: context?.cadContext,
    skill_ids: context?.skillIds,
  };
  if (repair) {
    body.failed_code = repair.failedCode;
    body.execution_error = repair.executionError;
    body.repair_attempt = repair.repairAttempt;
  }
  let resp: Response;
  try {
    resp = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      credentials: 'include',
    });
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : '无法连接 AI 网关',
    };
  }
  const text = await resp.text();
  let data: BackendCadGenerateResponse;
  try {
    data = JSON.parse(text) as BackendCadGenerateResponse;
  } catch {
    return {
      success: false,
      error: `AI 网关返回非 JSON (${resp.status}): ${text.slice(0, 200)}`,
    };
  }
  if (!resp.ok) {
    return {
      success: false,
      error: data.error || `AI 网关错误 HTTP ${resp.status}`,
    };
  }
  if (!data.success || !data.code) {
    return {
      success: false,
      error: data.error || '后端未返回代码',
    };
  }
  return {
    success: true,
    code: data.code,
    explanation: data.explanation || data.rationale || 'AI 生成的代码',
  };
}

/** 执行失败后把错误与失败脚本回传后端，由大模型修复代码 */
export async function repairCadCodeAfterExecutionFailure(
  naturalLanguage: string,
  failedCode: string,
  executionError: string,
  repairAttempt: number,
  context?: CadGenerateContext
): Promise<CodeGenerationResult> {
  if (repairAttempt < 1 || repairAttempt > MAX_CAD_EXEC_REPAIR_ROUNDS) {
    return {
      success: false,
      error: `repair_attempt 须在 1..${MAX_CAD_EXEC_REPAIR_ROUNDS} 之间`,
    };
  }
  return callBackendCadGenerate(naturalLanguage, context, {
    failedCode,
    executionError,
    repairAttempt,
  });
}

/** 多步 Agent（工具循环），经 Java POST /api/ai/cad/agent/run */
export async function generateCadViaAgent(
  naturalLanguage: string,
  context?: {
    cadContext?: Record<string, unknown>;
    threadId?: string;
  }
): Promise<CodeGenerationResult> {
  const base = getYcApiBase().replace(/\/+$/, '');
  const url = `${base}/api/ai/cad/agent/run`;
  const token =
    typeof localStorage !== 'undefined' ? localStorage.getItem(YC_ACCESS_TOKEN_KEY) : null;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const body = {
    prompt: naturalLanguage,
    thread_id: context?.threadId,
    cad_context: context?.cadContext,
    json_mode: true,
  };
  let resp: Response;
  try {
    resp = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      credentials: 'include',
    });
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : '无法连接 AI Agent 网关',
    };
  }
  const text = await resp.text();
  let data: BackendCadGenerateResponse;
  try {
    data = JSON.parse(text) as BackendCadGenerateResponse;
  } catch {
    return {
      success: false,
      error: `Agent 网关返回非 JSON (${resp.status}): ${text.slice(0, 200)}`,
    };
  }
  if (!resp.ok) {
    return { success: false, error: data.error || `HTTP ${resp.status}` };
  }
  if (!data.success || !data.code) {
    return { success: false, error: data.error || 'Agent 未返回代码' };
  }
  return {
    success: true,
    code: data.code,
    explanation: data.explanation || data.rationale || 'Agent 生成的代码',
  };
}


export async function generateCodeFromNaturalLanguage(
  naturalLanguage: string,
  context?: {
    Module?: CADModule;
    map?: mxCadMap;
    executeCommand?: (cmd: string) => Promise<void>;
    cadContext?: Record<string, unknown>;
    skillIds?: string[];
  }
): Promise<CodeGenerationResult> {
  try {
    const backend = await callBackendCadGenerate(naturalLanguage, {
      cadContext: context?.cadContext,
      skillIds: context?.skillIds,
    });
    if (backend.success) {
      return backend;
    }

    return {
      success: false,
      error:
        backend.error ||
        '经后端生成失败。请确认已启动 yc-server（或 AI 网关）与 yc-ai-service，且前端可访问 POST /api/ai/cad-generate（同源或 VITE_API_BASE）。',
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : '未知错误',
    };
  }
}


/**
 * 验证代码安全性（基础检查）
 */
export function validateCodeSafety(code: string): { safe: boolean; reason?: string } {
  // 禁止的危险操作
  const dangerousPatterns = [
    /\beval\s*\(/,
    /\bFunction\s*\(/,
    /import\s+/,
    /require\s*\(/,
    /fetch\s*\(/,
    /XMLHttpRequest/,
    /localStorage/,
    /sessionStorage/,
    /document\./,
    /window\./,
  ];

  for (const pattern of dangerousPatterns) {
    if (pattern.test(code)) {
      return {
        safe: false,
        reason: `代码包含潜在危险操作: ${pattern}`,
      };
    }
  }

  return { safe: true };
}

