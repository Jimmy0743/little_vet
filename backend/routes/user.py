"""
用户相关路由
"""
from flask import Blueprint, request, jsonify
from services.user_service import UserService

bp = Blueprint('user', __name__)
user_service = UserService()


@bp.route('/register', methods=['POST'])
def register():
    """用户注册"""
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'success': False, 'message': '用户名和密码不能为空'}), 400
    
    result = user_service.register(username, password)
    if result['success']:
        return jsonify(result), 201
    return jsonify(result), 400


@bp.route('/login', methods=['POST'])
def login():
    """用户登录"""
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'success': False, 'message': '用户名和密码不能为空'}), 400
    
    result = user_service.login(username, password)
    if result['success']:
        return jsonify(result), 200
    return jsonify(result), 401


@bp.route('/profile', methods=['GET'])
def get_profile():
    """获取用户信息"""
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    
    if not token:
        return jsonify({'success': False, 'message': '未授权'}), 401
    
    result = user_service.get_profile(token)
    if result['success']:
        return jsonify(result), 200
    return jsonify(result), 401


@bp.route('/profile', methods=['PUT'])
def update_profile():
    """更新用户信息"""
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    
    if not token:
        return jsonify({'success': False, 'message': '未授权'}), 401
    
    data = request.get_json()
    result = user_service.update_profile(token, data)
    if result['success']:
        return jsonify(result), 200
    return jsonify(result), 400
