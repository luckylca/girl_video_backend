# 女孩后端服务说明文档

## 项目概述
这是一个基于Node.js和Express的后端服务，提供用户登录和点赞列表管理功能。

让AI写的，非常草台，用户数据甚至都是json存储，因为当时让AI弄数据库一直没成功😭😭😭

## 功能特性
- 用户登录/自动注册
- 点赞列表管理
- 数据持久化存储
- CSRF保护
- CORS支持

## 文件说明
- `server.js`: 主服务文件
- `data.json`: 数据存储文件(首次运行后自动创建)
- `package.json`: 项目依赖配置

## 安装与运行
1. 安装依赖:
```bash
npm install
```

2. 启动服务:
```bash
node server.js
```

服务默认运行在 `http://localhost:3000`

## API接口

### 登录接口
- 路径: `POST /api/login`
- 参数:
  - `account`: QQ账号
  - `password`: 密码
- 返回:
  - 成功: `{ code: 500, name, account, password, list }`
  - 密码错误: `{ code: 302, msg: '账号或者密码错误' }`
  - 新用户: `{ code: 501, name, list: [] }`

### 更新点赞列表
- 路径: `POST /api/updateLikeList`
- 参数:
  - `List`: 点赞列表
  - `account`: QQ账号
- 返回:
  - 成功: `{ code: 200, msg: '更新成功' }`

## 注意事项
1. 首次运行会自动创建`data.json`文件
2. 生产环境应修改CORS配置中的`origin`为具体域名
3. 前端需要处理CSRF令牌，从cookie获取`XSRF-TOKEN`并添加到请求头