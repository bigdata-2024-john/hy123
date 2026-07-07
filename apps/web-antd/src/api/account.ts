import { requestClient } from '#/api/request';

/**
 * 个人资料类型
 */
export interface UserProfile {
  sId: number;
  userId: string;
  realName: string;
  phoneNum: string;
  email: string;
  userName: string;
  avatar: string;
  sex: number;
  addTime: string;
  cid: number;
  approved: number;
  roles: any[];
  orgs: any[];
}

/**
 * 获取当前用户个人资料
 */
export async function getProfileApi() {
  return requestClient.get<UserProfile>('/auth/userinfo');
}

/**
 * 更新个人资料
 */
export async function updateProfileApi(data: {
  email?: string;
  phoneNum?: string;
  realName?: string;
}) {
  return requestClient.post('/Satff/UpdateStaff', data);
}

/**
 * 上传头像
 */
export async function uploadAvatarApi(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return requestClient.post<{ url: string }>('/image/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

/**
 * 绑定手机号
 */
export async function bindPhoneApi(phone: string, code: string) {
  return requestClient.post('/Satff/UpdateStaff', {
    phoneNum: phone,
    verifyCode: code,
  });
}

/**
 * 解绑手机号
 */
export async function unbindPhoneApi() {
  return requestClient.post('/Satff/UpdateStaff', { phoneNum: '' });
}

/**
 * 绑定/换绑邮箱
 */
export async function bindEmailApi(email: string, code: string) {
  return requestClient.post('/Satff/UpdateStaff', {
    email,
    verifyCode: code,
  });
}

/**
 * 解绑邮箱
 */
export async function unbindEmailApi() {
  return requestClient.post('/Satff/UpdateStaff', { email: '' });
}

/**
 * 发送邮箱验证码
 */
export async function sendEmailCodeApi(email: string) {
  return requestClient.get('/Satff/Emailcode', { params: { email } });
}

/**
 * 修改密码
 */
export async function changePasswordApi(data: {
  newPassword: string;
  oldPassword: string;
}) {
  return requestClient.post('/Satff/StaffAccountOperate', {
    operationType: 'resetPassword',
    ...data,
  });
}

/**
 * 验证当前用户密码
 */
export async function verifyPasswordApi(password: string) {
  return requestClient.get('/Satff/verifyCurrentUserPassword', {
    params: { password },
  });
}
