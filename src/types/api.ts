export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface UserMe {
  id: number;
  username: string;
  nickname?: string | null;
  phone?: string | null;
  email?: string | null;
  /** 权限码，如 feedback:read */
  authorities?: string[];
  lastLoginAt?: string | null;
  loginCount?: number;
}

export interface FileItem {
  /** 20 位字母数字文件码，对应后端 `/api/v1/files/{fileCode}/...` */
  fileCode: string;
  originalName: string;
  sizeBytes: number;
  createdAt?: string;
}

/** POST /api/v1/files/{fileCode}/share */
export interface ShareLinkCreateResponse {
  token: string;
  expiresAt?: string | null;
  allowDownload: boolean;
}

export interface PageResult<T> {
  records: T[];
}

/** 带分页元数据（管理端等） */
export interface PageResultFull<T> {
  total: number;
  page: number;
  size: number;
  records: T[];
}

export interface FeedbackAdminItem {
  id: number;
  userId: number;
  username: string | null;
  nickname: string | null;
  category: string;
  content: string;
  contact: string | null;
  status: number;
  replyContent?: string | null;
  repliedAt?: string | null;
  repliedBy?: number | null;
  replierUsername?: string | null;
  replierNickname?: string | null;
  createdAt?: string;
}

export interface FeedbackMineItem {
  id: number;
  category: string;
  content: string;
  contact: string | null;
  status: number;
  createdAt?: string;
  replyContent?: string | null;
  repliedAt?: string | null;
}

/** GET /api/v1/admin/stats */
export interface AdminStatsResponse {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  newUsersLast7Days: number;
  usersLoggedInLast7Days: number;
  /** 当日有登录且非当日注册的用户数 */
  activeUsersToday: number;
  totalFiles: number;
  totalSizeBytes: number;
  usersWithFiles: number;
}

export interface AdminRoleBrief {
  id: number;
  code: string;
  name: string;
}

export interface AdminPermissionItem {
  id: number;
  code: string;
  name: string;
}

export interface AdminRoleItem {
  id: number;
  code: string;
  name: string;
  systemRole: boolean;
  permissions: AdminPermissionItem[];
}

export interface AdminUserItem {
  id: number;
  username: string | null;
  nickname: string | null;
  phone: string | null;
  email: string | null;
  status: number;
  createdAt?: string;
  lastLoginAt?: string | null;
  loginCount?: number;
  roles: AdminRoleBrief[];
  permissions: string[];
}

export interface AdminUserDetail {
  id: number;
  username: string | null;
  nickname: string | null;
  phone: string | null;
  email: string | null;
  status: number;
  roleIds: number[];
  roles: AdminRoleBrief[];
  permissions: string[];
}

/** GET /api/v1/admin/mail/recipients */
export interface AdminMailRecipient {
  id: number;
  username: string | null;
  nickname: string | null;
  email: string;
  status: number;
}

/** POST /api/v1/admin/mail/batch */
export interface AdminBatchMailResponse {
  total: number;
  sent: number;
  failed: number;
  failures: { userId: number; email: string; reason: string }[];
}

/** 列表接口 data 包装 */
export type PageRecords<T> = PageResult<T>;
