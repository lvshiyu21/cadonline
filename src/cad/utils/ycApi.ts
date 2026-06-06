import { getApiBase } from "@/config";
import { LS_KEY } from "@/constants";

/** 与官网 `constants.ts` 中 LS_KEY 一致 */
export const YC_ACCESS_TOKEN_KEY = LS_KEY;

/** 业务后端根 URL（用户、云盘、/api/v1/files 等） */
export function getYcApiBase(): string {
  return getApiBase();
}
