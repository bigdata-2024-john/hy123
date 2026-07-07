<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue';

import {
  Avatar,
  Button,
  Form,
  FormItem,
  Input,
  InputPassword,
  message,
  Modal,
} from 'ant-design-vue';

import {
  bindEmailApi,
  changePasswordApi,
  getProfileApi,
  sendEmailCodeApi,
  unbindEmailApi,
} from '#/api/account';
import { useAuthStore } from '#/store';

const authStore = useAuthStore();
const loading = ref(false);
const profile = ref<any>({});

// 手机号
const phoneVisible = ref(false);
const phoneForm = reactive({ phone: '', code: '' });

// 邮箱
const emailVisible = ref(false);
const emailForm = reactive({ email: '', code: '' });
const emailSending = ref(false);
const emailCountdown = ref(0);

// 密码
const passwordVisible = ref(false);
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
});

const maskedEmail = computed(() => {
  const email = profile.value?.email || '';
  if (!email) return '';
  const [name, domain] = email.split('@');
  if (!domain) return email;
  const masked = `${name.slice(0, 2)}***`;
  return `${masked}@${domain}`;
});

onMounted(async () => {
  await fetchProfile();
});

async function fetchProfile() {
  try {
    const data = await getProfileApi();
    profile.value = data;
  } catch {
    message.error('获取用户信息失败');
  }
}

// 手机号绑定
function handlePhoneBind() {
  phoneForm.phone = '';
  phoneForm.code = '';
  phoneVisible.value = true;
}

// 邮箱绑定
function handleEmailBind() {
  emailForm.email = '';
  emailForm.code = '';
  emailVisible.value = true;
}

function handleEmailUnbind() {
  Modal.confirm({
    title: '确认解绑',
    content: '解绑后将无法通过邮箱登录，是否继续？',
    onOk: async () => {
      try {
        await unbindEmailApi();
        message.success('解绑成功');
        await fetchProfile();
        await authStore.fetchUserInfo();
      } catch {
        message.error('解绑失败');
      }
    },
  });
}

async function handleSendEmailCode() {
  if (!emailForm.email) {
    message.warning('请输入邮箱地址');
    return;
  }
  emailSending.value = true;
  try {
    await sendEmailCodeApi(emailForm.email);
    message.success('验证码已发送');
    emailCountdown.value = 60;
    const timer = setInterval(() => {
      emailCountdown.value--;
      if (emailCountdown.value <= 0) {
        clearInterval(timer);
      }
    }, 1000);
  } catch {
    message.error('发送验证码失败');
  } finally {
    emailSending.value = false;
  }
}

async function handleEmailSubmit() {
  if (!emailForm.email || !emailForm.code) {
    message.warning('请填写完整信息');
    return;
  }
  loading.value = true;
  try {
    await bindEmailApi(emailForm.email, emailForm.code);
    message.success('绑定成功');
    emailVisible.value = false;
    await fetchProfile();
    await authStore.fetchUserInfo();
  } catch {
    message.error('绑定失败');
  } finally {
    loading.value = false;
  }
}

// 修改密码
function handlePasswordChange() {
  passwordForm.oldPassword = '';
  passwordForm.newPassword = '';
  passwordForm.confirmPassword = '';
  passwordVisible.value = true;
}

async function handlePasswordSubmit() {
  if (
    !passwordForm.oldPassword ||
    !passwordForm.newPassword ||
    !passwordForm.confirmPassword
  ) {
    message.warning('请填写完整信息');
    return;
  }
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    message.warning('两次输入的密码不一致');
    return;
  }
  if (passwordForm.newPassword.length < 6) {
    message.warning('新密码长度不能少于6位');
    return;
  }
  loading.value = true;
  try {
    await changePasswordApi({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword,
    });
    message.success('密码修改成功');
    passwordVisible.value = false;
  } catch {
    message.error('密码修改失败');
  } finally {
    loading.value = false;
  }
}

// 微信解绑
function handleWechatUnbind() {
  Modal.confirm({
    title: '确认解绑',
    content: '解绑后将无法通过微信扫码登录，是否继续？',
    onOk: async () => {
      message.success('解绑成功');
    },
  });
}
</script>

<template>
  <div>
    <h3 class="mb-6 text-base font-medium text-gray-800">账号设置</h3>

    <div class="space-y-0">
      <!-- 手机号 -->
      <div class="flex items-center justify-between border-b py-5">
        <div>
          <div class="font-medium text-gray-800">手机号</div>
          <div class="mt-1 text-sm text-gray-500">
            {{ profile.phoneNum || '未绑定' }}
          </div>
        </div>
        <Button type="link" @click="handlePhoneBind">绑定</Button>
      </div>

      <!-- 邮箱 -->
      <div class="flex items-center justify-between border-b py-5">
        <div>
          <div class="font-medium text-gray-800">邮箱</div>
          <div class="mt-1 text-sm text-gray-500">
            {{ maskedEmail || '未绑定' }}
          </div>
        </div>
        <div class="flex gap-2">
          <Button type="link" @click="handleEmailBind">换绑</Button>
          <Button danger type="link" @click="handleEmailUnbind">解绑</Button>
        </div>
      </div>

      <!-- 微信号 -->
      <div class="flex items-center justify-between border-b py-5">
        <div class="flex items-center gap-3">
          <Avatar
            size="small"
            src="https://thirdwx.qlogo.cn/mmopen/vi_32/Q0j4QuGT3tLl3lOqicvicicGibibx3icDkicJc5tDf1icL5icibicFiaicxibj2icibw/132"
          />
          <div>
            <div class="font-medium text-gray-800">微信号</div>
            <div class="mt-1 text-sm text-gray-500">未绑定</div>
          </div>
        </div>
        <Button danger type="link" @click="handleWechatUnbind">解绑</Button>
      </div>

      <!-- 密码 -->
      <div class="flex items-center justify-between py-5">
        <div>
          <div class="font-medium text-gray-800">密码</div>
        </div>
        <Button type="link" @click="handlePasswordChange">修改密码</Button>
      </div>
    </div>

    <!-- 手机号绑定弹窗 -->
    <Modal v-model:open="phoneVisible" title="绑定手机号" @ok="handlePhoneBind">
      <Form layout="vertical">
        <FormItem label="手机号">
          <Input v-model:value="phoneForm.phone" placeholder="请输入手机号" />
        </FormItem>
        <FormItem label="验证码">
          <div class="flex gap-2">
            <Input v-model:value="phoneForm.code" placeholder="请输入验证码" />
            <Button>发送验证码</Button>
          </div>
        </FormItem>
      </Form>
    </Modal>

    <!-- 邮箱绑定弹窗 -->
    <Modal
      v-model:open="emailVisible"
      :confirm-loading="loading"
      title="绑定邮箱"
      @ok="handleEmailSubmit"
    >
      <Form layout="vertical">
        <FormItem label="邮箱">
          <Input v-model:value="emailForm.email" placeholder="请输入邮箱地址" />
        </FormItem>
        <FormItem label="验证码">
          <div class="flex gap-2">
            <Input v-model:value="emailForm.code" placeholder="请输入验证码" />
            <Button
              :disabled="emailCountdown > 0"
              :loading="emailSending"
              @click="handleSendEmailCode"
            >
              {{
                emailCountdown > 0 ? `${emailCountdown}s后重试` : '发送验证码'
              }}
            </Button>
          </div>
        </FormItem>
      </Form>
    </Modal>

    <!-- 修改密码弹窗 -->
    <Modal
      v-model:open="passwordVisible"
      :confirm-loading="loading"
      title="修改密码"
      @ok="handlePasswordSubmit"
    >
      <Form layout="vertical">
        <FormItem label="当前密码">
          <InputPassword
            v-model:value="passwordForm.oldPassword"
            placeholder="请输入当前密码"
          />
        </FormItem>
        <FormItem label="新密码">
          <InputPassword
            v-model:value="passwordForm.newPassword"
            placeholder="请输入新密码（至少6位）"
          />
        </FormItem>
        <FormItem label="确认新密码">
          <InputPassword
            v-model:value="passwordForm.confirmPassword"
            placeholder="请再次输入新密码"
          />
        </FormItem>
      </Form>
    </Modal>
  </div>
</template>
