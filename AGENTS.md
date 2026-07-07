# AGENTS.md

## Quick Start

```bash
corepack enable
pnpm install
pnpm dev          # opens app selector via turbo-run
```

## Requirements

- Node >=20.10.0 (pinned to 20.14.0 in `.node-version`)
- pnpm >=9.12.0 (enforced; npm/yarn blocked by preinstall hook)

## Key Commands

| Command           | What it does                                     |
| ----------------- | ------------------------------------------------ |
| `pnpm dev`        | Interactive app selector (turbo-run)             |
| `pnpm dev:antd`   | Dev server for Ant Design Vue app                |
| `pnpm dev:ele`    | Dev server for Element Plus app                  |
| `pnpm dev:naive`  | Dev server for Naive UI app                      |
| `pnpm dev:play`   | Dev server for playground                        |
| `pnpm build`      | Build all packages (turbo, uses 8GB heap)        |
| `pnpm build:antd` | Build Ant Design Vue app only                    |
| `pnpm lint`       | Lint via `vsh lint` (ESLint + Stylelint)         |
| `pnpm format`     | Format via `vsh lint --format`                   |
| `pnpm test:unit`  | Vitest unit tests (`--dom`, happy-dom env)       |
| `pnpm test:e2e`   | Playwright e2e tests (turbo)                     |
| `pnpm check:type` | Typecheck all packages (turbo run typecheck)     |
| `pnpm check`      | Full check suite (circular, deps, types, cspell) |
| `pnpm clean`      | Delete lockfile and node_modules                 |
| `pnpm reinstall`  | Clean + install                                  |

## Architecture

**Monorepo**: pnpm workspaces + Turborepo.

### Apps (`apps/`)

Three UI-framework variants sharing the same internal packages:

- `web-antd` — Ant Design Vue
- `web-ele` — Element Plus
- `web-naive` — Naive UI

Plus `playground/` (development playground) and `apps/backend-mock/` (Nitro-based mock API).

### Internal packages

- `internal/vite-config/` — shared Vite configuration
- `internal/tailwind-config/` — shared Tailwind CSS config
- `internal/lint-configs/` — ESLint, Stylelint, Prettier, Commitlint configs
- `internal/tsconfig/` — shared TypeScript configs
- `internal/node-utils/` — Node.js utilities

### Library packages (`packages/`)

- `packages/@core/` — core UI components (shadcn-ui, menu-ui, form-ui, tabs-ui, layout-ui, popup-ui) and base utilities (shared, icons, typings, design, preferences, composables)
- `packages/effects/` — higher-level features (access control, common-ui, hooks, layouts, plugins, request)
- `packages/stores/`, `packages/locales/`, `packages/preferences/`, `packages/utils/`, `packages/types/`, `packages/constants/`, `packages/icons/`, `packages/styles/`

### App imports

Apps use `#/*` path alias mapped to `./src/*` (via package.json `imports` field).

## Testing

- **Unit**: Vitest with happy-dom environment. E2e directories excluded from unit runs.
- **E2E**: Playwright, run via `turbo run test:e2e`.
- Run a single test file: `pnpm vitest run <path>` (uses root vitest.config.ts).

## Linting & Formatting

- **Pre-commit hook** (husky): runs workspace code-gen + lint-staged.
- **lint-staged**: Prettier + ESLint for JS/TS, Prettier + Stylelint for CSS/Vue/SCSS.
- **Commit messages**: validated by commitlint (Angular convention), use `pnpm commit` (czg) for interactive commit.
- ESLint config: `eslint.config.mjs` uses `@vben/eslint-config`.

## Important Gotchas

- `pnpm install` runs `pnpm -r run stub --if-present` as postinstall — internal packages must be stubbed before building.
- `pnpm build` uses `NODE_OPTIONS=--max-old-space-size=8192` — builds are memory-intensive.
- `.env.*local` files are global deps in turbo and gitignored.
- The `pnpm` catalog in `pnpm-workspace.yaml` centralizes dependency versions — use `catalog:` references, not hardcoded versions.
- Each app's typecheck uses `vue-tsc --noEmit --skipLibCheck`.

## 业务 API 接口文档

**Swagger 文档地址**: http://gxcah.com:8077/swagger/index.html **API JSON 规范**: http://gxcah.com:8077/swagger/v1/swagger.json

### 认证方式

所有需要认证的接口均需在请求头中携带 JWT Token，格式：`Authorization: Bearer <token>`

### API 模块概览

| 模块 | 前缀 | 说明 |
| --- | --- | --- |
| Login | `/v1/auth` | 用户登录、注册、退出、权限码 |
| Menu2 | `/v1/Menu2` | 菜单树形结构（含设备树） |
| sys_menu | `/v1/sys_menu` | 系统菜单管理 |
| Role | `/v1/RoleController` | 角色管理与权限分配 |
| Role_Menu | `/v1/system/role` | 角色菜单关联 |
| Satff | `/v1/Satff` | 用户/员工管理 |
| Organizationstructure | `/v1/Organizationstructure` | 组织架构管理 |
| store | `/v1/store` | 门店管理 |
| StoreTree | `/v1/StoreTree` | 门店树形结构 |
| StoreInstallation | `/v1/StoreInstallation` | 门店安装信息管理 |
| StoreAnnotation | `/v1/StoreAnnotation` | 门店标注信息 |
| Equipment | `/v1/device-parameter` | 设备管理（增删改查） |
| DeviceParameter | `/v1/device-parameter` | 设备参数树形结构 |
| OnlineDevice | `/v1/OnlineDevice` | 在线设备统计与定位 |
| AlarmInformation | `/v1/AlarmInformation` | 报警详情与处理 |
| Alarminformationpush | `/v1/Alarminformationpush` | 报警信息推送 |
| AlarmRuleDetails | `/v1/AlarmRuleDetails` | 报警规则管理 |
| RealtimeTest | `/v1/RealtimeTest` | 实时数据与WebSocket |
| HistoryList | `/v1/HistoryList` | 设备历史数据查询 |
| Acceptance | `/v1/Acceptance` | 验收单管理 |
| CompanyRegional | `/v1/company-regional` | 地区信息（省市区） |
| Dictionary | `/v1/Dictionary` | 字典管理 |
| PermissionGroup | `/v1/system/device-permission-group` | 设备权限分组 |
| Notification | `/todo`, `/dynamic`, `/popup` | 通知、待办、动态 |
| Sse | `/v1/Sse` | SSE 实时消息推送 |
| DeepSeek | `/v1/DeepSeek` | AI 生成接口 |
| Image | `/v1/image` | 图片上传 |
| FileUploadPDF | `/v1/FileUploadPDF` | 文件上传 |

### 核心接口详情

#### 认证 (Login)

| 方法 | 路径                       | 说明                    |
| ---- | -------------------------- | ----------------------- |
| POST | `/v1/auth/login`           | 密码登录                |
| POST | `/v1/auth/VerifyCodeLogin` | 验证码登录              |
| GET  | `/v1/auth/userinfo`        | 根据 token 获取用户信息 |
| POST | `/v1/auth/Logout`          | 退出登录                |
| POST | `/v1/auth/codes`           | 获取权限码              |
| GET  | `/v1/auth/wechat/qrcode`   | 获取微信扫码登录 QR 码  |
| GET  | `/v1/auth/wechat/callback` | 微信扫码授权回调        |
| POST | `/v1/auth/wechat/login`    | 微信移动端登录          |

#### 用户管理 (Satff)

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/v1/Satff/Register` | 注册用户 |
| POST | `/v1/Satff/AddStaff` | 添加用户 |
| POST | `/v1/Satff/UpdateStaff` | 修改用户信息 |
| GET | `/v1/Satff/DeleteStaff` | 删除用户 |
| POST | `/v1/Satff/SetDisable` | 设置启用/禁用 |
| POST | `/v1/Satff/setStaffRole` | 给用户设置角色 |
| GET | `/v1/Satff/GetStaffByOrganizationstructure` | 根据组织架构查询用户 |
| POST | `/v1/Satff/StaffAccountOperate` | 员工账号操作（解绑/重置/注销） |

#### 门店管理 (store)

| 方法 | 路径                     | 说明                         |
| ---- | ------------------------ | ---------------------------- |
| POST | `/v1/store/Getstore`     | 获取门店列表（含省市区地址） |
| POST | `/v1/store/Addstore`     | 添加门店                     |
| POST | `/v1/store/UpdateStore`  | 修改门店                     |
| GET  | `/v1/store/Deletestore`  | 删除门店                     |
| GET  | `/v1/store/GetstoreById` | 根据 ID 查询门店详情         |
| GET  | `/v1/store/GetByStoreId` | 查询门店详情和安装调试表     |

#### 设备管理 (Equipment)

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/v1/device-parameter/GetAllEquipment` | 设备查询 |
| POST | `/v1/device-parameter/AddEquipment` | 新增设备 |
| POST | `/v1/device-parameter/UpdateEquipment` | 更新设备信息 |
| GET | `/v1/device-parameter/DeleteEquipment/{device_code}` | 删除设备 |
| GET | `/v1/device-parameter/tree` | 获取完整设备参数树 |

#### 报警管理 (AlarmInformation)

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/v1/AlarmInformation/GetAlarmDetails` | 获取报警详情（支持设备/门店/时间筛选） |
| GET | `/v1/AlarmInformation/GetStoreAlarmDetails` | 获取门店下所有设备报警 |
| GET | `/v1/AlarmInformation/ResolveTheAlarm` | 解决报警记录 |

#### 在线设备统计 (OnlineDevice)

| 方法 | 路径                                    | 说明             |
| ---- | --------------------------------------- | ---------------- |
| GET  | `/v1/OnlineDevice/GetOnlineDeviceCount` | 获取在线设备数量 |
| GET  | `/v1/OnlineDevice/GetDevicemodels`      | 获取设备型号统计 |
| GET  | `/v1/OnlineDevice/GetAlarmStatistics`   | 报警统计         |
| GET  | `/v1/OnlineDevice`                      | 获取设备定位     |

#### 通知 (Notification)

| 方法 | 路径             | 说明         |
| ---- | ---------------- | ------------ |
| GET  | `/todo`          | 获取待办事项 |
| GET  | `/dynamic`       | 获取最新动态 |
| GET  | `/popup`         | 获取通知弹窗 |
| GET  | `/unread-count`  | 获取未读数量 |
| POST | `/mark-read`     | 标记已读     |
| POST | `/mark-all-read` | 标记全部已读 |

### 通用响应格式

```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

### 使用说明

开发时如需查看接口详情，请使用 Chrome DevTools MCP 打开 Swagger 文档：

```
http://gxcah.com:8077/swagger/index.html
```
