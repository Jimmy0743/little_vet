# 萌宠医生后端服务

## 环境要求

- Python 3.8+
- Flask

## 安装依赖

```bash
pip install -r requirements.txt
```

## 启动服务

```bash
python app.py
```

服务将在 `http://localhost:5000` 启动

## 项目结构

```
backend/
├── app.py              # 应用入口
├── config.py           # 配置文件
├── requirements.txt    # Python 依赖
├── routes/             # 路由模块
│   ├── __init__.py
│   ├── user.py         # 用户相关接口
│   ├── game.py         # 游戏数据接口
│   └── leaderboard.py  # 排行榜接口
├── services/           # 业务逻辑
│   ├── __init__.py
│   ├── user_service.py
│   └── game_service.py
├── models/             # 数据模型
│   ├── __init__.py
│   └── models.py
├── database/           # 数据库
│   └── vet_game.db     # SQLite 数据库文件
└── data/               # 游戏静态数据
    ├── animals.json
    ├── diseases.json
    └── items.json
```
