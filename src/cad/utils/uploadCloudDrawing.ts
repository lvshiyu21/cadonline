import { getYcApiBase, YC_ACCESS_TOKEN_KEY } from '@cad/utils/ycApi';

/** 与 Java {@code FileItemResponse} 对齐 */
export interface FileItemResponse {
  fileCode: string;
  originalName: string;
  sizeBytes?: number;
  contentType?: string;
  createdAt?: string;
}

interface ApiEnvelope<T> {
  success: boolean;
  code?: string;
  message?: string;
  data?: T;
}

/**
 * 上传 DWG/DXF 到业务后端云盘（POST /api/v1/files），需 Bearer。
 */
export async function uploadDrawingToCloud(file: File, token: string): Promise<FileItemResponse> {
  const base = getYcApiBase();
  const url = `${base}/api/v1/files`;
  const form = new FormData();
  form.append('file', file);

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + token,
    },
    body: form,
  });

  const text = await res.text().catch(() => '');
  let body: ApiEnvelope<FileItemResponse>;
  try {
    body = text ? (JSON.parse(text) as ApiEnvelope<FileItemResponse>) : ({} as ApiEnvelope<FileItemResponse>);
  } catch {
    throw new Error(text || `HTTP ${res.status}`);
  }

  if (res.status === 401) {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(YC_ACCESS_TOKEN_KEY);
    }
    throw new Error('登录已过期，请返回官网重新登录');
  }

  if (!res.ok || !body.success || !body.data?.fileCode) {
    const msg = body.message || text || `HTTP ${res.status}`;
    throw new Error(msg);
  }

  return body.data;
}
