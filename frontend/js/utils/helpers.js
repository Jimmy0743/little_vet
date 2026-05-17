/**
 * 工具函数模块
 * 通用辅助函数
 */

/**
 * 从数组中随机选择一个元素
 */
export function rand(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * 打乱数组顺序（Fisher-Yates 洗牌算法）
 */
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * 显示 Toast 提示
 */
let toastTimer = null;
export function showToast(msg, ms = 1500) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  
  toast.textContent = msg;
  toast.classList.remove('hidden');
  
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), ms);
}

/**
 * 日志输出（调试用）
 */
export function pushLog(text, color = 'text-gray-600') {
  console.log(`[${new Date().toLocaleTimeString()}] ${text}`);
}

/**
 * 防抖函数
 */
export function debounce(fn, delay = 300) {
  let timer = null;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/**
 * 节流函数
 */
export function throttle(fn, limit = 300) {
  let inThrottle = false;
  return function (...args) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * 格式化数字（添加千分位分隔符）
 */
export function formatNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * 计算百分比
 */
export function percent(value, total) {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
}

/**
 * 延迟执行
 */
export function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 获取心情文字
 */
export function getMoodLabel(mood) {
  if (mood >= 70) return '放松';
  if (mood >= 50) return '平静';
  if (mood >= 30) return '焦虑';
  return '惊恐';
}

/**
 * 获取游戏结束排名称号
 */
export function getGameRank(cured) {
  if (cured >= 8) return '👑 神医';
  if (cured >= 5) return '🌟 名医';
  if (cured >= 3) return '🩺 专家';
  if (cured >= 1) return '🐾 兽医';
  return '🐾 实习生';
}
