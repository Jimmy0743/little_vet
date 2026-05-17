/**
 * 游戏状态管理模块
 * 管理游戏核心状态：分数、生命、当前病例等
 */

// 游戏状态
export const state = {
  mode: 'normal',        // 难度模式: easy/normal/hard
  score: 0,              // 当前分数
  cured: 0,              // 治愈数量
  lives: 3,              // 剩余生命
  caseNumber: 0,         // 当前病例编号
  currentCase: null,     // 当前病例数据
  history: [],           // 历史病例ID（防重复）
  busy: false,           // 是否正在处理中
  autoNextTimer: null,   // 自动下一病例的计时器
  currentModule: 1       // 当前显示的模块：1=简介，2=检查，3=诊断，4=治疗
};

/**
 * 重置游戏状态
 */
export function resetState() {
  state.mode = 'normal';
  state.score = 0;
  state.cured = 0;
  state.lives = 3;
  state.caseNumber = 0;
  state.currentCase = null;
  state.history = [];
  state.busy = false;
  state.currentModule = 1;
  clearInterval(state.autoNextTimer);
  state.autoNextTimer = null;
}

/**
 * 更新游戏模式
 */
export function setMode(mode) {
  if (['easy', 'normal', 'hard'].includes(mode)) {
    state.mode = mode;
  }
}

/**
 * 增加分数
 */
export function addScore(points) {
  state.score += points;
}

/**
 * 增加治愈数
 */
export function addCured() {
  state.cured++;
}

/**
 * 减少生命
 */
export function loseLife() {
  state.lives = Math.max(0, state.lives - 1);
}

/**
 * 设置当前病例
 */
export function setCurrentCase(caseData) {
  state.currentCase = caseData;
  state.caseNumber++;
  if (caseData && caseData.disease) {
    state.history.push(caseData.disease.id);
  }
}

/**
 * 设置当前模块
 */
export function setCurrentModule(moduleNum) {
  state.currentModule = moduleNum;
}

/**
 * 设置忙碌状态
 */
export function setBusy(busy) {
  state.busy = busy;
}

/**
 * 检查游戏是否结束
 */
export function isGameOver() {
  return state.lives <= 0;
}

/**
 * 获取最近的病例历史（用于防重复）
 */
export function getRecentHistory(count = 3) {
  return state.history.slice(-count);
}

/**
 * 获取游戏状态快照（用于保存）
 */
export function getStateSnapshot() {
  return {
    mode: state.mode,
    score: state.score,
    cured: state.cured,
    lives: state.lives,
    caseNumber: state.caseNumber,
    history: [...state.history]
  };
}

/**
 * 从快照恢复状态
 */
export function restoreFromSnapshot(snapshot) {
  if (snapshot) {
    state.mode = snapshot.mode || 'normal';
    state.score = snapshot.score || 0;
    state.cured = snapshot.cured || 0;
    state.lives = snapshot.lives || 3;
    state.caseNumber = snapshot.caseNumber || 0;
    state.history = snapshot.history || [];
  }
}
