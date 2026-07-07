<script lang="ts" setup>
import { onMounted, reactive, ref } from 'vue';

import {
  Avatar,
  Button,
  Form,
  FormItem,
  Input,
  message,
  Select,
  SelectOption,
  Upload,
} from 'ant-design-vue';

import {
  getProfileApi,
  updateProfileApi,
  uploadAvatarApi,
} from '#/api/account';
import { useAuthStore } from '#/store';

const authStore = useAuthStore();
const loading = ref(false);
const avatarUploading = ref(false);
const fileList = ref<any[]>([]);

const formState = reactive({
  realName: '',
  phoneNum: '',
  email: '',
  orgName: '',
  companyName: '',
  region: '',
});

const avatarUrl = ref('');

onMounted(async () => {
  await fetchProfile();
});

async function fetchProfile() {
  try {
    const data = await getProfileApi();
    formState.realName = data.realName || '';
    formState.phoneNum = data.phoneNum || '';
    formState.email = data.email || '';
    avatarUrl.value = data.avatar || '';
  } catch {
    message.error('获取用户信息失败');
  }
}

async function handleSave() {
  loading.value = true;
  try {
    await updateProfileApi({
      realName: formState.realName,
      phoneNum: formState.phoneNum,
      email: formState.email,
    });
    message.success('保存成功');
    await authStore.fetchUserInfo();
  } catch {
    message.error('保存失败');
  } finally {
    loading.value = false;
  }
}

async function handleAvatarChange(info: any) {
  const file = info.file?.originFileObj || info.file;
  if (!file) return;

  avatarUploading.value = true;
  try {
    const result = await uploadAvatarApi(file);
    avatarUrl.value = result.url;
    message.success('头像上传成功');
    await authStore.fetchUserInfo();
  } catch {
    message.error('头像上传失败');
  } finally {
    avatarUploading.value = false;
  }
}

function handleBeforeUpload(file: File) {
  const isImage = file.type.startsWith('image/');
  if (!isImage) {
    message.error('只能上传图片文件');
    return false;
  }
  const isLt5M = file.size / 1024 / 1024 < 5;
  if (!isLt5M) {
    message.error('图片大小不能超过 5MB');
    return false;
  }
  return true;
}
</script>

<template>
  <div>
    <h3 class="mb-6 text-base font-medium text-gray-800">个人资料</h3>

    <div class="flex gap-8">
      <!-- 左侧表单 -->
      <div class="flex-1">
        <Form
          :label-col="{ style: { width: '80px' } }"
          :wrapper-col="{ flex: '1' }"
          layout="horizontal"
        >
          <FormItem label="用户名">
            <Input
              v-model:value="formState.realName"
              placeholder="请输入用户名"
            />
          </FormItem>

          <FormItem label="手机号">
            <Input
              v-model:value="formState.phoneNum"
              placeholder="请输入手机号"
            />
          </FormItem>

          <FormItem label="邮箱">
            <Input v-model:value="formState.email" placeholder="请输入邮箱" />
          </FormItem>

          <FormItem label="所属组织">
            <Input
              v-model:value="formState.orgName"
              disabled
              placeholder="请选择上级组织"
            />
          </FormItem>

          <FormItem label="公司名称">
            <Input
              v-model:value="formState.companyName"
              placeholder="请输入公司名称"
            />
          </FormItem>

          <FormItem label="公司地区">
            <Select
              v-model:value="formState.region"
              placeholder="请选择公司地区"
            >
              <SelectOption value="">请选择公司地区</SelectOption>
            </Select>
          </FormItem>

          <FormItem>
            <Button :loading="loading" type="primary" @click="handleSave">
              保存
            </Button>
          </FormItem>
        </Form>
      </div>

      <!-- 右侧头像 -->
      <div class="w-40 shrink-0">
        <div class="flex flex-col items-center">
          <div class="mb-4 rounded-lg bg-pink-50 p-2">
            <Avatar :size="100" :src="avatarUrl">
              <template #icon>
                <span class="i-lucide-user h-12 w-12"></span>
              </template>
            </Avatar>
          </div>

          <Upload
            :before-upload="handleBeforeUpload"
            :file-list="fileList"
            :show-upload-list="false"
            accept="image/*"
            @change="handleAvatarChange"
          >
            <Button :loading="avatarUploading" size="small"> 上传头像 </Button>
          </Upload>

          <p class="mt-2 text-center text-xs text-gray-400">
            格式：JPG、PNG<br />
            大小：5M以内
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
