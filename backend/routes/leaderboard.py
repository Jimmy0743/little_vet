"""
排行榜相关路由
"""
from flask import Blueprint, request, jsonify
from services.game_service import GameService

bp = Blueprint('leaderboard', __name__)
game_service = GameService()


@bp.route('/', methods=['GET'])
def get_leaderboard():
    """获取排行榜"""
    leaderboard_type = request.args.get('type', 'all')
    limit = request.args.get('limit', 10, type=int)
    
    result = game_service.get_leaderboard(leaderboard_type, limit)
    return jsonify(result), 200


@bp.route('/me', methods=['GET'])
def get_my_rank():
    """获取用户排名"""
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    
    if not token:
        return jsonify({'success': False, 'message': '未授权'}), 401
    
    result = game_service.get_user_rank(token)
    if result['success']:
        return jsonify(result), 200
    return jsonify(result), 400
