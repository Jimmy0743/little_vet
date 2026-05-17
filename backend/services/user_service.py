"""
用户服务模块
"""
import jwt
import hashlib
import sqlite3
import os
from datetime import datetime, timedelta
from config import Config


class UserService:
    def __init__(self):
        self.db_path = Config.DATABASE_PATH
        self._init_db()
    
    def _init_db(self):
        """初始化数据库"""
        conn = self._get_conn()
        cursor = conn.cursor()
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                nickname TEXT,
                avatar TEXT DEFAULT '👨‍⚕️',
                level INTEGER DEFAULT 1,
                experience INTEGER DEFAULT 0,
                coins INTEGER DEFAULT 0,
                reputation INTEGER DEFAULT 0,
                skills TEXT DEFAULT '{}',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def _get_conn(self):
        """获取数据库连接"""
        return sqlite3.connect(self.db_path)
    
    def _hash_password(self, password):
        """密码哈希"""
        return hashlib.sha256(password.encode()).hexdigest()
    
    def _generate_token(self, user_id):
        """生成 JWT token"""
        payload = {
            'user_id': user_id,
            'exp': datetime.utcnow() + timedelta(hours=Config.JWT_EXPIRATION_HOURS)
        }
        return jwt.encode(payload, Config.SECRET_KEY, algorithm='HS256')
    
    def _verify_token(self, token):
        """验证 JWT token"""
        try:
            payload = jwt.decode(token, Config.SECRET_KEY, algorithms=['HS256'])
            return payload.get('user_id')
        except jwt.ExpiredSignatureError:
            return None
        except jwt.InvalidTokenError:
            return None
    
    def register(self, username, password):
        """用户注册"""
        conn = self._get_conn()
        cursor = conn.cursor()
        
        try:
            password_hash = self._hash_password(password)
            cursor.execute(
                'INSERT INTO users (username, password_hash, nickname) VALUES (?, ?, ?)',
                (username, password_hash, username)
            )
            conn.commit()
            user_id = cursor.lastrowid
            token = self._generate_token(user_id)
            
            return {
                'success': True,
                'user_id': user_id,
                'token': token,
                'message': '注册成功'
            }
        except sqlite3.IntegrityError:
            return {'success': False, 'message': '用户名已存在'}
        finally:
            conn.close()
    
    def login(self, username, password):
        """用户登录"""
        conn = self._get_conn()
        cursor = conn.cursor()
        
        password_hash = self._hash_password(password)
        cursor.execute(
            'SELECT id, nickname, avatar, level, experience, coins, reputation FROM users WHERE username = ? AND password_hash = ?',
            (username, password_hash)
        )
        user = cursor.fetchone()
        conn.close()
        
        if user:
            token = self._generate_token(user[0])
            return {
                'success': True,
                'user_id': user[0],
                'token': token,
                'user_info': {
                    'nickname': user[1],
                    'avatar': user[2],
                    'level': user[3],
                    'experience': user[4],
                    'coins': user[5],
                    'reputation': user[6]
                },
                'message': '登录成功'
            }
        return {'success': False, 'message': '用户名或密码错误'}
    
    def get_profile(self, token):
        """获取用户信息"""
        user_id = self._verify_token(token)
        if not user_id:
            return {'success': False, 'message': 'token 无效或已过期'}
        
        conn = self._get_conn()
        cursor = conn.cursor()
        cursor.execute(
            'SELECT id, username, nickname, avatar, level, experience, coins, reputation, skills, created_at FROM users WHERE id = ?',
            (user_id,)
        )
        user = cursor.fetchone()
        conn.close()
        
        if user:
            return {
                'success': True,
                'user': {
                    'user_id': user[0],
                    'username': user[1],
                    'nickname': user[2],
                    'avatar': user[3],
                    'level': user[4],
                    'experience': user[5],
                    'coins': user[6],
                    'reputation': user[7],
                    'skills': user[8],
                    'created_at': user[9]
                }
            }
        return {'success': False, 'message': '用户不存在'}
    
    def update_profile(self, token, data):
        """更新用户信息"""
        user_id = self._verify_token(token)
        if not user_id:
            return {'success': False, 'message': 'token 无效或已过期'}
        
        conn = self._get_conn()
        cursor = conn.cursor()
        
        updates = []
        values = []
        
        if 'nickname' in data:
            updates.append('nickname = ?')
            values.append(data['nickname'])
        if 'avatar' in data:
            updates.append('avatar = ?')
            values.append(data['avatar'])
        if 'skills' in data:
            updates.append('skills = ?')
            values.append(data['skills'])
        
        if updates:
            updates.append('updated_at = ?')
            values.append(datetime.now().isoformat())
            values.append(user_id)
            
            cursor.execute(
                f'UPDATE users SET {", ".join(updates)} WHERE id = ?',
                values
            )
            conn.commit()
        
        conn.close()
        return {'success': True, 'message': '更新成功'}
