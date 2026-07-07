<script lang="ts" setup>
import { ref } from 'vue';

import AccountProfile from './profile.vue';
import AccountSettings from './settings.vue';

const activeTab = ref('profile');

const tabs = [
  { key: 'profile', label: '个人资料', icon: 'lucide:user' },
  { key: 'settings', label: '账号设置', icon: 'lucide:settings' },
];
</script>

<template>
  <div class="p-5">
    <div class="flex gap-4">
      <!-- 左侧菜单 -->
      <div class="w-48 shrink-0">
        <div class="rounded-lg border bg-white p-2 shadow-sm">
          <div
            v-for="tab in tabs"
            :key="tab.key"
            :class="
              activeTab === tab.key
                ? 'bg-primary/10 text-primary font-medium'
                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
            "
            class="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2.5 text-sm transition-colors"
            @click="activeTab = tab.key"
          >
            <span
              v-if="tab.key === 'profile'"
              class="i-lucide-user h-4 w-4"
            ></span>
            <span
              v-if="tab.key === 'settings'"
              class="i-lucide-settings h-4 w-4"
            ></span>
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
