<script lang="ts" setup>
import { ref } from 'vue';

import AccountProfile from './profile.vue';
import AccountSettings from './settings.vue';

const activeTab = ref('profile');

const tabs = [
  { key: 'profile', label: '个人资料', icon: '📋' },
  { key: 'settings', label: '账号设置', icon: '👤' },
];
</script>

<template>
  <div class="p-5">
    <div class="flex gap-4">
      <!-- 左侧菜单 -->
      <div class="w-48 shrink-0">
        <div class="rounded-lg border bg-white py-1 shadow-sm">
          <div
            v-for="tab in tabs"
            :key="tab.key"
            :class="
              activeTab === tab.key
                ? 'bg-blue-50 font-medium text-blue-600'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            "
            class="mx-2 my-1 flex cursor-pointer items-center gap-2 rounded-md px-3 py-2.5 text-sm transition-colors"
            @click="activeTab = tab.key"
          >
            <span class="text-base">{{ tab.icon }}</span>
            {{ tab.label }}
          </div>
        </div>
      </div>

      <!-- 右侧内容 -->
      <div class="min-h-[calc(100vh-160px)] flex-1">
        <div class="rounded-lg border bg-white p-6 shadow-sm">
          <AccountProfile v-if="activeTab === 'profile'" />
          <AccountSettings v-else-if="activeTab === 'settings'" />
        </div>
      </div>
    </div>
  </div>
</template>
