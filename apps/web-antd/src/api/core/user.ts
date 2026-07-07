import type { UserInfo } from '@vben/types';

import { requestClient } from '#/api/request';

/**
 * 后端用户信息原始类型
 */
interface BackendUserInfo {
  sId: number;
  userId: string;
  realName: string;
  phoneNum: string;
  email: string;
  jid: string;
  sex: number;
  addTime: string;
  cid: number;
  approved: number;
  userName: string;
  avatar: string;
  roles: any[];
  orgs: any[];
  roledevices: any[];
}

/**
 * 获取用户信息
 * 后端返回: { code: 0, data: { sId, userId, realName, userName, avatar, roles, ... } }
 * 拦截器解构后直接返回 data 对象
 * 需要映射为前端 UserInfo 格式
 */
export async function getUserInfoApi() {
  const rawData = await requestClient.get<BackendUserInfo>('/auth/userinfo');

  // 将后端返回的用户信息映射为前端需要的格式
  const userInfo: UserInfo = {
    avatar: rawData.avatar || '',
    desc: rawData.email || '',
    homePath: '/analytics',
    realName: rawData.realName || rawData.userName || '',
    roles: Array.isArray(rawData.roles)
      ? rawData.roles.map((r: any) =>
          typeof r === 'string' ? r : String(r.roleName || r),
        )
      : [],
    token: '',
    userId: String(rawData.userId || rawData.sId || ''),
    username: rawData.userId || '',
  };

  return userInfo;
}
