import { baseRequestClient, requestClient } from '#/api/request';

export namespace AuthApi {
  /** 登录接口参数 */
  export interface LoginParams {
    password?: string;
    username?: string;
  }

  /** 登录接口返回值 */
  export interface LoginResult {
    accessToken: string;
  }

  export interface RefreshTokenResult {
    data: string;
    status: number;
  }
}

/**
 * 登录
 * 后端返回格式: { code: 0, data: "jwt_token_string" }
 * 拦截器会解构返回 data 字段（即 token 字符串）
 * 需要包装为 { accessToken } 格式供 auth store 使用
 */
export async function loginApi(params: AuthApi.LoginParams) {
  const token = await requestClient.post<string>('/auth/login', params);
  return { accessToken: token };
}

/**
 * 刷新accessToken
 */
export async function refreshTokenApi() {
  return baseRequestClient.post<AuthApi.RefreshTokenResult>('/auth/refresh', {
    withCredentials: true,
  });
}

/**
 * 退出登录
 */
export async function logoutApi() {
  return baseRequestClient.post('/auth/Logout', {
    withCredentials: true,
  });
}

/**
 * 获取用户权限码
 * 后端返回格式: { code: 0, data: { resourceCodes: [...], deviceCodes: [...] } }
 * 拦截器解构后返回 { resourceCodes, deviceCodes }
 * 需要转换为 string[] 格式
 */
export async function getAccessCodesApi() {
  const result = await requestClient.post<{
    deviceCodes: any[];
    resourceCodes: any[];
  }>('/auth/codes');
  // 将 resourceCodes 和 deviceCodes 合并为权限码数组
  const codes: string[] = [];
  if (result?.resourceCodes) {
    codes.push(
      ...result.resourceCodes.map((c: any) =>
        typeof c === 'string' ? c : String(c),
      ),
    );
  }
  if (result?.deviceCodes) {
    codes.push(
      ...result.deviceCodes.map((c: any) =>
        typeof c === 'string' ? c : String(c),
      ),
    );
  }
  return codes;
}
