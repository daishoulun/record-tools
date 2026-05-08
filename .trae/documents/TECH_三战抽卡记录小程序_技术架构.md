## 1.Architecture design
```mermaid
graph TD
  A["微信客户端"] --> B["原生小程序（WXML/WXSS/JS）"]
  B --> C["微信云开发 SDK"]
  C --> D["云函数（业务API）"]
  C --> E["云数据库（集合）"]
  C --> F["云存储（图片等）"]

  subgraph "Frontend Layer"
    B
  end

  subgraph "Backend Layer（云开发）"
    D
  end

  subgraph "Data Layer（云开发）"
    E
    F
  end
```

## 2.Technology Description
- Frontend: 原生微信小程序（WXML + WXSS + JavaScript）
- Backend: 微信云开发（Cloud Functions + Cloud Database + Cloud Storage）

## 3.Route definitions
| Route | Purpose |
|-------|---------|
| /pages/index/index | 门户 Tab：卡片式导航（可配置），进入各独立子系统 |
| /pages/user/index（建议新增） | 用户 Tab：登录态、我的记录入口、管理员入口 |
| /pages/auth/index（建议新增） | 登录/授权页：授权登录与回跳 |
| /pages/apps/sgzzlb/index（建议新增） | 三战子系统首页：三战入口与快捷操作 |
| /pages/records/list（建议新增） | 抽卡记录列表：筛选、导出 |
| /pages/records/detail（建议新增） | 抽卡记录详情/编辑：新增、编辑、删除 |
| /pages/admin/config（建议新增） | 配置管理：门户/卡包/英雄 三类配置 CRUD |

## 4.API definitions
### 4.1 Core Types（TypeScript 仅用于文档表达）
```ts
export type Role = 'user' | 'admin'

export interface AppUser {
  _id: string
  openid: string
  nickName?: string
  avatarUrl?: string
  role: Role
  createdAt: number
  updatedAt: number
}

export interface DrawRecord {
  _id: string
  userId: string
  packId: string
  drawAt: number
  drawCount: number
  results: Array<{ heroId: string; qty: number }>
  note?: string
  createdAt: number
  updatedAt: number
}

export interface PortalConfig {
  _id: string
  title: string
  description?: string
  sort: number
  enabled: boolean
  linkType?: 'none' | 'page' | 'miniprogram' | 'url'
  linkValue?: string
  updatedAt: number
}

export interface PackConfig {
  _id: string
  name: string
  description?: string
  iconFileId?: string
  enabled: boolean
  heroPool: string[]
  updatedAt: number
}

export interface HeroConfig {
  _id: string
  name: string
  rarity?: string
  camp?: string
  avatarFileId?: string
  enabled: boolean
  updatedAt: number
}
```

### 4.2 Cloud Functions（建议）
- user.ensureProfile：根据 openid 创建/更新用户档案
- records.create / records.update / records.delete：抽卡记录增删改
- records.list：按 packId、时间范围分页查询
- records.export：生成可导出的文本/CSV（或返回 JSON）
- admin.config.upsert / admin.config.list：三类配置管理（管理员鉴权）

## 5.Server architecture diagram
```mermaid
graph TD
  A["小程序页面/组件"] --> B["云函数入口（鉴权/参数校验）"]
  B --> C["业务Service（记录/配置）"]
  C --> D["DAO（云数据库集合读写）"]
  D --> E["云数据库"]

  subgraph "Cloud Functions"
    B
    C
    D
  end
```

## 6.Data model(if applicable)
### 6.1 Data model definition
```mermaid
erDiagram
  APP_USER ||--o{ DRAW_RECORD : owns
  PACK_CONFIG ||--o{ DRAW_RECORD : used_by
  HERO_CONFIG }o--o{ PACK_CONFIG : included_in

  APP_USER {
    string _id
    string openid
    string role
  }
  DRAW_RECORD {
    string _id
    string userId
    string packId
    int drawAt
    int drawCount
  }
  PACK_CONFIG {
    string _id
    string name
    string iconFileId
  }
  HERO_CONFIG {
    string _id
    string name
    string rarity
  }
```

### 6.2 Data Definition（云数据库集合建议）
- app_users：以 openid 唯一索引；字段：openid、role、nickName、avatarUrl、createdAt、updatedAt
- draw_records：索引建议（userId + drawAt DESC）、（userId + packId + drawAt DESC）；字段：userId、packId、drawAt、drawCount、results、note、createdAt、updatedAt
- portal_configs：索引建议（enabled + sort）；字段：title、description、sort、enabled、linkType、linkValue、updatedAt
- pack_configs：索引建议（enabled）；字段：name、description、iconFileId、enabled、heroPool、updatedAt
- hero_configs：索引建议（enabled、name）；字段：name、rarity、camp、avatarFileId、enabled、updatedAt

权限建议：普通用户仅能读 portal/pack/hero 配置与读写自己的 draw_records；管理员可读写全部配置与记录。
