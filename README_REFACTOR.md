# 萌宠医生 - 代码重构方案

## 项目概述

将现有的纯前端小游戏重构为前后端分离架构，支持用户数据持久化和游戏进度存储。

**✅ 重构进度：已完成前后端目录创建和模块拆分**

---

## 一、系统架构

```
┌─────────────────┐     HTTP/WebSocket     ┌─────────────────┐
│                 │  ◄──────────────────►  │                 │
│   前端 (Web)    │                        │   后端 (API)    │
│   Vue/React     │                        │   Python/Flask  │
│                 │                        │                 │
└─────────────────┘                        └────────┬────────┘
                                                    │
                                           ┌────────┴────────┐
                                           │                 │
                                    ┌──────┴──────┐   ┌──────┴──────┐
                                    │  用户数据库  │   │  游戏数据库  │
                                    │   (SQLite)  │   │   (JSON)    │
                                    └─────────────┘   └─────────────┘
```

---

## 二、模块划分

### 2.1 前端模块

| 模块 | 职责 |
|------|------|
| `api/` | API 请求封装，与后端通信 |
| `store/` | 状态管理（游戏状态、用户信息） |
| `views/` | 页面组件（登录、游戏主界面、排行榜） |
| `components/` | 通用组件（动物卡片、对话框、按钮） |
| `assets/` | 静态资源（图片、样式） |

### 2.2 后端模块

| 模块 | 职责 |
|------|------|
| `routes/` | API 路由定义 |
| `services/` | 业务逻辑处理 |
| `models/` | 数据模型定义 |
| `database/` | 数据库操作封装 |
| `config/` | 配置管理 |

---

## 三、API 接口设计

### 3.1 用户相关接口

#### 用户注册
- **路径**: `POST /api/user/register`
- **请求参数**: username, password
- **响应**: user_id, token, message

#### 用户登录
- **路径**: `POST /api/user/login`
- **请求参数**: username, password
- **响应**: user_id, token, user_info, message

#### 获取用户信息
- **路径**: `GET /api/user/profile`
- **请求头**: Authorization: Bearer {token}
- **响应**: user_id, username, level, experience, coins, created_at

#### 更新用户信息
- **路径**: `PUT /api/user/profile`
- **请求头**: Authorization: Bearer {token}
- **请求参数**: nickname, avatar (可选)
- **响应**: success, message

---

### 3.2 游戏数据接口

#### 获取游戏配置
- **路径**: `GET /api/game/config`
- **响应**: animals (动物列表), diseases (疾病列表), items (道具列表)

#### 获取动物列表
- **路径**: `GET /api/game/animals`
- **响应**: animals[] (包含 id, name, image, description)

#### 获取疾病列表
- **路径**: `GET /api/game/diseases`
- **响应**: diseases[] (包含 id, name, symptoms, treatment)

#### 获取道具列表
- **路径**: `GET /api/game/items`
- **响应**: items[] (包含 id, name, type, effect, price)

---

### 3.3 游戏进度接口

#### 获取游戏存档
- **路径**: `GET /api/game/save`
- **请求头**: Authorization: Bearer {token}
- **响应**: level, experience, coins, unlocked_items, history, last_played

#### 保存游戏进度
- **路径**: `POST /api/game/save`
- **请求头**: Authorization: Bearer {token}
- **请求参数**: level, experience, coins, unlocked_items, current_state
- **响应**: success, save_id, message

#### 开始新游戏
- **路径**: `POST /api/game/start`
- **请求头**: Authorization: Bearer {token}
- **响应**: session_id, initial_state, current_patient

#### 提交诊断结果
- **路径**: `POST /api/game/diagnose`
- **请求头**: Authorization: Bearer {token}
- **请求参数**: session_id, patient_id, diagnosis, treatment
- **响应**: correct, score, experience_gained, coins_gained, feedback

---

### 3.4 排行榜接口

#### 获取排行榜
- **路径**: `GET /api/leaderboard`
- **查询参数**: type (daily/weekly/all), limit (默认10)
- **响应**: rankings[] (包含 rank, username, score, level)

#### 获取用户排名
- **路径**: `GET /api/leaderboard/me`
- **请求头**: Authorization: Bearer {token}
- **响应**: rank, score, percentile

---

## 四、数据存储设计

### 4.1 用户数据表 (users)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 主键，自增 |
| username | VARCHAR(50) | 用户名，唯一 |
| password_hash | VARCHAR(255) | 密码哈希 |
| nickname | VARCHAR(50) | 昵称 |
| avatar | VARCHAR(255) | 头像URL |
| level | INTEGER | 等级 |
| experience | INTEGER | 经验值 |
| coins | INTEGER | 金币数量 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

### 4.2 游戏存档表 (game_saves)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 主键，自增 |
| user_id | INTEGER | 关联用户ID |
| save_data | JSON | 游戏状态数据 |
| unlocked_items | JSON | 已解锁道具列表 |
| history | JSON | 历史治疗记录 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

### 4.3 游戏配置 (JSON文件)

| 文件 | 说明 |
|------|------|
| animals.json | 动物基础数据 |
| diseases.json | 疾病数据及症状 |
| items.json | 道具数据及效果 |
| levels.json | 关卡配置 |

### 4.4 排行榜表 (leaderboard)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | INTEGER | 主键，自增 |
| user_id | INTEGER | 关联用户ID |
| score | INTEGER | 得分 |
| level | INTEGER | 达到等级 |
| record_date | DATE | 记录日期 |

---

## 五、中转层设计

### 5.1 前端 API 中转层

前端通过统一的 API 模块与后端通信，提供以下功能：

| 功能 | 说明 |
|------|------|
| 请求拦截 | 自动添加 Authorization 头 |
| 响应拦截 | 统一处理错误码、token过期 |
| 缓存管理 | 缓存游戏配置数据 |
| 离线支持 | 本地存储游戏进度，网络恢复后同步 |

### 5.2 后端中间件

| 中间件 | 说明 |
|------|------|
| 认证中间件 | 验证 JWT token |
| 日志中间件 | 记录请求日志 |
| 限流中间件 | 防止恶意请求 |
| CORS中间件 | 跨域支持 |

---

## 六、目录结构

```
litte_vet/
├── frontend/                 # 前端项目
│   ├── src/
│   │   ├── api/             # API 请求模块
│   │   ├── store/           # 状态管理
│   │   ├── views/           # 页面
│   │   ├── components/      # 组件
│   │   └── assets/          # 静态资源
│   └── package.json
│
├── backend/                  # 后端项目
│   ├── routes/              # 路由
│   ├── services/            # 业务逻辑
│   ├── models/              # 数据模型
│   ├── database/            # 数据库
│   ├── config/              # 配置
│   └── requirements.txt
│
├── data/                     # 游戏数据（JSON）
│   ├── animals.json
│   ├── diseases.json
│   └── items.json
│
└── README.md
```

---

## 七、开发计划

| 阶段 | 任务 | 预计时间 |
|------|------|----------|
| 阶段一 | 搭建后端框架，实现用户接口 | 1天 |
| 阶段二 | 实现游戏数据接口 | 1天 |
| 阶段三 | 实现游戏进度存储 | 1天 |
| 阶段四 | 前端改造，接入API | 2天 |
| 阶段五 | 添加排行榜功能 | 1天 |
| 阶段六 | 测试与优化 | 1天 |

---

## 八、技术选型

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端框架 | Vue 3 / 原生JS | 轻量级，适合小游戏 |
| 后端框架 | Flask / FastAPI | Python，易于与现有Veta项目集成 |
| 数据库 | SQLite | 轻量级，适合单机部署 |
| 认证 | JWT | 无状态，易于扩展 |
| 部署 | Docker | 容器化部署（可选） |
