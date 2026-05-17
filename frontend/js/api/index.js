/**
 * API 模块 - 与后端通信的统一接口
 * 当前为本地模式，后续可切换为远程 API
 */

const API_BASE_URL = '/api';

// API 配置
const config = {
  baseUrl: API_BASE_URL,
  timeout: 10000,
  isOnline: false  // 是否使用在线 API
};

/**
 * 通用请求方法
 */
async function request(endpoint, options = {}) {
  if (!config.isOnline) {
    // 本地模式，直接返回 null，由调用方使用本地数据
    return null;
  }

  const url = `${config.baseUrl}${endpoint}`;
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  // 添加 token
  const token = localStorage.getItem('auth_token');
  if (token) {
    defaultOptions.headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, { ...defaultOptions, ...options });
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || '请求失败');
    }
    
    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// ==================== 用户相关 API ====================

export const userApi = {
  /**
   * 用户登录
   */
  async login(username, password) {
    return request('/user/login', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
  },

  /**
   * 用户注册
   */
  async register(username, password) {
    return request('/user/register', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
  },

  /**
   * 获取用户信息
   */
  async getProfile() {
    return request('/user/profile');
  },

  /**
   * 更新用户信息
   */
  async updateProfile(data) {
    return request('/user/profile', {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }
};

// ==================== 游戏数据 API ====================

export const gameApi = {
  /**
   * 获取游戏配置（动物、疾病、道具等）
   */
  async getConfig() {
    return request('/game/config');
  },

  /**
   * 获取动物列表
   */
  async getAnimals() {
    return request('/game/animals');
  },

  /**
   * 获取疾病列表
   */
  async getDiseases() {
    return request('/game/diseases');
  },

  /**
   * 获取道具列表
   */
  async getItems() {
    return request('/game/items');
  }
};

// ==================== 游戏进度 API ====================

export const saveApi = {
  /**
   * 获取游戏存档
   */
  async getSave() {
    return request('/game/save');
  },

  /**
   * 保存游戏进度
   */
  async saveSave(data) {
    return request('/game/save', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  /**
   * 开始新游戏
   */
  async startGame() {
    return request('/game/start', {
      method: 'POST'
    });
  },

  /**
   * 提交诊断结果
   */
  async submitDiagnosis(data) {
    return request('/game/diagnose', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }
};

// ==================== 排行榜 API ====================

export const leaderboardApi = {
  /**
   * 获取排行榜
   */
  async getLeaderboard(type = 'all', limit = 10) {
    return request(`/leaderboard?type=${type}&limit=${limit}`);
  },

  /**
   * 获取用户排名
   */
  async getMyRank() {
    return request('/leaderboard/me');
  }
};

// 导出配置方法
export function setApiConfig(newConfig) {
  Object.assign(config, newConfig);
}

export function isOnlineMode() {
  return config.isOnline;
}
