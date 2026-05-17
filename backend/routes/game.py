"""
游戏数据相关路由
"""
from flask import Blueprint, request, jsonify
from services.game_service import GameService

bp = Blueprint('game', __name__)
game_service = GameService()


@bp.route('/config', methods=['GET'])
def get_config():
    """获取游戏配置"""
    result = game_service.get_config()
    return jsonify(result), 200


@bp.route('/animals', methods=['GET'])
def get_animals():
    """获取动物列表"""
    result = game_service.get_animals()
    return jsonify(result), 200


@bp.route('/diseases', methods=['GET'])
def get_diseases():
    """获取疾病列表"""
    result = game_service.get_diseases()
    return jsonify(result), 200


@bp.route('/items', methods=['GET'])
def get_items():
    """获取道具列表"""
    result = game_service.get_items()
    return jsonify(result), 200


@bp.route('/save', methods=['GET'])
def get_save():
    """获取游戏存档"""
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    
    if not token:
        return jsonify({'success': False, 'message': '未授权'}), 401
    
    result = game_service.get_save(token)
    if result['success']:
        return jsonify(result), 200
    return jsonify(result), 400


@bp.route('/save', methods=['POST'])
def save_game():
    """保存游戏进度"""
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    
    if not token:
        return jsonify({'success': False, 'message': '未授权'}), 401
    
    data = request.get_json()
    result = game_service.save_game(token, data)
    if result['success']:
        return jsonify(result), 200
    return jsonify(result), 400


@bp.route('/start', methods=['POST'])
def start_game():
    """开始新游戏"""
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    
    if not token:
        return jsonify({'success': False, 'message': '未授权'}), 401
    
    result = game_service.start_game(token)
    if result['success']:
        return jsonify(result), 200
    return jsonify(result), 400


@bp.route('/diagnose', methods=['POST'])
def submit_diagnosis():
    """提交诊断结果"""
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    
    if not token:
        return jsonify({'success': False, 'message': '未授权'}), 401
    
    data = request.get_json()
    result = game_service.submit_diagnosis(token, data)
    if result['success']:
        return jsonify(result), 200
    return jsonify(result), 400
