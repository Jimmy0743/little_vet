"""
游戏服务模块
"""
import json
import sqlite3
import os
from datetime import datetime
from config import Config
from services.user_service import UserService


class GameService:
    def __init__(self):
        self.db_path = Config.DATABASE_PATH
        self.data_path = os.path.join(os.path.dirname(__file__), '..', 'data')
        self.user_service = UserService()
        self._init_db()
    
    def _init_db(self):
        """初始化数据库"""
        conn = self._get_conn()
        cursor = conn.cursor()
        
        # 游戏存档表
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS game_saves (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                save_data TEXT,
                unlocked_items TEXT DEFAULT '[]',
                history TEXT DEFAULT '[]',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        ''')
        
        # 排行榜表
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS leaderboard (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                score INTEGER DEFAULT 0,
                level INTEGER DEFAULT 1,
                cured INTEGER DEFAULT 0,
                record_date DATE DEFAULT CURRENT_DATE,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def _get_conn(self):
        """获取数据库连接"""
        return sqlite3.connect(self.db_path)
    
    def _verify_token(self, token):
        """验证 token"""
        return self.user_service._verify_token(token)
    
    def get_config(self):
        """获取游戏配置"""
        return {
            'success': True,
            'config': {
                'animals': self.get_animals().get('animals', []),
                'diseases': self.get_diseases().get('diseases', []),
                'items': self.get_items().get('items', [])
            }
        }
    
    def get_animals(self):
        """获取动物列表"""
        try:
            file_path = os.path.join(self.data_path, 'animals.json')
            if os.path.exists(file_path):
                with open(file_path, 'r', encoding='utf-8') as f:
                    return {'success': True, 'animals': json.load(f)}
        except Exception as e:
            pass
        return {'success': True, 'animals': []}
    
    def get_diseases(self):
        """获取疾病列表"""
        try:
            file_path = os.path.join(self.data_path, 'diseases.json')
            if os.path.exists(file_path):
                with open(file_path, 'r', encoding='utf-8') as f:
                    return {'success': True, 'diseases': json.load(f)}
        except Exception as e:
            pass
        return {'success': True, 'diseases': []}
    
    def get_items(self):
        """获取道具列表"""
        try:
            file_path = os.path.join(self.data_path, 'items.json')
            if os.path.exists(file_path):
                with open(file_path, 'r', encoding='utf-8') as f:
                    return {'success': True, 'items': json.load(f)}
        except Exception as e:
            pass
        return {'success': True, 'items': []}
    
    def get_save(self, token):
        """获取游戏存档"""
        user_id = self._verify_token(token)
        if not user_id:
            return {'success': False, 'message': 'token 无效'}
        
        conn = self._get_conn()
        cursor = conn.cursor()
        cursor.execute(
            'SELECT save_data, unlocked_items, history, updated_at FROM game_saves WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1',
            (user_id,)
        )
        save = cursor.fetchone()
        conn.close()
        
        if save:
            return {
                'success': True,
                'save': {
                    'save_data': json.loads(save[0]) if save[0] else {},
                    'unlocked_items': json.loads(save[1]) if save[1] else [],
                    'history': json.loads(save[2]) if save[2] else [],
                    'last_played': save[3]
                }
            }
        return {'success': True, 'save': None}
    
    def save_game(self, token, data):
        """保存游戏进度"""
        user_id = self._verify_token(token)
        if not user_id:
            return {'success': False, 'message': 'token 无效'}
        
        conn = self._get_conn()
        cursor = conn.cursor()
        
        save_data = json.dumps(data.get('save_data', {}))
        unlocked_items = json.dumps(data.get('unlocked_items', []))
        history = json.dumps(data.get('history', []))
        
        # 检查是否已有存档
        cursor.execute('SELECT id FROM game_saves WHERE user_id = ?', (user_id,))
        existing = cursor.fetchone()
        
        if existing:
            cursor.execute(
                'UPDATE game_saves SET save_data = ?, unlocked_items = ?, history = ?, updated_at = ? WHERE user_id = ?',
                (save_data, unlocked_items, history, datetime.now().isoformat(), user_id)
            )
        else:
            cursor.execute(
                'INSERT INTO game_saves (user_id, save_data, unlocked_items, history) VALUES (?, ?, ?, ?)',
                (user_id, save_data, unlocked_items, history)
            )
        
        conn.commit()
        conn.close()
        
        return {'success': True, 'message': '保存成功'}
    
    def start_game(self, token):
        """开始新游戏"""
        user_id = self._verify_token(token)
        if not user_id:
            return {'success': False, 'message': 'token 无效'}
        
        return {
            'success': True,
            'session_id': f'session_{user_id}_{datetime.now().timestamp()}',
            'initial_state': {
                'score': 0,
                'cured': 0,
                'lives': 3,
                'mode': 'normal'
            }
        }
    
    def submit_diagnosis(self, token, data):
        """提交诊断结果"""
        user_id = self._verify_token(token)
        if not user_id:
            return {'success': False, 'message': 'token 无效'}
        
        # 这里可以添加服务端验证逻辑
        diagnosis = data.get('diagnosis')
        treatment = data.get('treatment')
        correct_diagnosis = data.get('correct_diagnosis')
        correct_treatment = data.get('correct_treatment')
        
        diag_ok = diagnosis == correct_diagnosis
        treat_ok = treatment == correct_treatment
        
        score = 0
        if diag_ok and treat_ok:
            score = 100
        elif diag_ok:
            score = 30
        
        # 更新排行榜
        if score > 0:
            self._update_leaderboard(user_id, score)
        
        return {
            'success': True,
            'correct': diag_ok and treat_ok,
            'score': score,
            'feedback': '完美治愈！' if (diag_ok and treat_ok) else ('诊断正确' if diag_ok else '诊断错误')
        }
    
    def _update_leaderboard(self, user_id, score):
        """更新排行榜"""
        conn = self._get_conn()
        cursor = conn.cursor()
        
        today = datetime.now().date().isoformat()
        
        # 检查今日是否有记录
        cursor.execute(
            'SELECT id, score FROM leaderboard WHERE user_id = ? AND record_date = ?',
            (user_id, today)
        )
        existing = cursor.fetchone()
        
        if existing:
            cursor.execute(
                'UPDATE leaderboard SET score = score + ? WHERE id = ?',
                (score, existing[0])
            )
        else:
            cursor.execute(
                'INSERT INTO leaderboard (user_id, score, record_date) VALUES (?, ?, ?)',
                (user_id, score, today)
            )
        
        conn.commit()
        conn.close()
    
    def get_leaderboard(self, leaderboard_type='all', limit=10):
        """获取排行榜"""
        conn = self._get_conn()
        cursor = conn.cursor()
        
        if leaderboard_type == 'daily':
            today = datetime.now().date().isoformat()
            cursor.execute('''
                SELECT u.nickname, l.score, u.level
                FROM leaderboard l
                JOIN users u ON l.user_id = u.id
                WHERE l.record_date = ?
                ORDER BY l.score DESC
                LIMIT ?
            ''', (today, limit))
        else:
            cursor.execute('''
                SELECT u.nickname, SUM(l.score) as total_score, u.level
                FROM leaderboard l
                JOIN users u ON l.user_id = u.id
                GROUP BY l.user_id
                ORDER BY total_score DESC
                LIMIT ?
            ''', (limit,))
        
        rows = cursor.fetchall()
        conn.close()
        
        rankings = []
        for i, row in enumerate(rows):
            rankings.append({
                'rank': i + 1,
                'username': row[0],
                'score': row[1],
                'level': row[2]
            })
        
        return {'success': True, 'rankings': rankings}
    
    def get_user_rank(self, token):
        """获取用户排名"""
        user_id = self._verify_token(token)
        if not user_id:
            return {'success': False, 'message': 'token 无效'}
        
        conn = self._get_conn()
        cursor = conn.cursor()
        
        # 获取用户总分
        cursor.execute(
            'SELECT SUM(score) FROM leaderboard WHERE user_id = ?',
            (user_id,)
        )
        user_score = cursor.fetchone()[0] or 0
        
        # 计算排名
        cursor.execute(
            'SELECT COUNT(*) FROM (SELECT user_id, SUM(score) as total FROM leaderboard GROUP BY user_id HAVING total > ?)',
            (user_score,)
        )
        rank = cursor.fetchone()[0] + 1
        
        # 计算百分位
        cursor.execute('SELECT COUNT(DISTINCT user_id) FROM leaderboard')
        total_users = cursor.fetchone()[0] or 1
        percentile = round((1 - rank / total_users) * 100, 1)
        
        conn.close()
        
        return {
            'success': True,
            'rank': rank,
            'score': user_score,
            'percentile': max(0, percentile)
        }
