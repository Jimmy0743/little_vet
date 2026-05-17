"""
萌宠医生 - 后端服务入口
"""
from flask import Flask
from flask_cors import CORS
from config import config
import os

def create_app(config_name='default'):
    app = Flask(__name__)
    app.config.from_object(config[config_name])
    
    # 启用 CORS
    CORS(app, origins=app.config.get('CORS_ORIGINS', '*'))
    
    # 确保数据库目录存在
    db_dir = os.path.dirname(app.config['DATABASE_PATH'])
    if not os.path.exists(db_dir):
        os.makedirs(db_dir)
    
    # 注册路由
    from routes import user, game, leaderboard
    app.register_blueprint(user.bp, url_prefix='/api/user')
    app.register_blueprint(game.bp, url_prefix='/api/game')
    app.register_blueprint(leaderboard.bp, url_prefix='/api/leaderboard')
    
    # 健康检查接口
    @app.route('/api/health')
    def health():
        return {'status': 'ok', 'message': '萌宠医生后端服务运行中'}
    
    return app


if __name__ == '__main__':
    app = create_app('development')
    app.run(host='0.0.0.0', port=5000, debug=True)
