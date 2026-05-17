/**
 * 医生档案状态管理模块
 * 管理医生信息、技能、声誉、财富等
 */

// 技能定义
export const DOCTOR_SKILLS = [
  {
    id: 'surgery',
    name: '外科技能',
    emoji: '🔪',
    desc: '提升外科手术成功率，手术治疗积分+50%',
    color: 'red',
    effect: '手术类治疗积分 ×1.5'
  },
  {
    id: 'internal',
    name: '内科技能',
    emoji: '💊',
    desc: '提升内科诊疗能力，药物治疗积分+50%',
    color: 'blue',
    effect: '药物类治疗积分 ×1.5'
  },
  {
    id: 'diagnosis',
    name: '诊断技能',
    emoji: '🔬',
    desc: '提升诊断准确率，每次检查额外揭示线索',
    color: 'purple',
    effect: '检查时额外发现症状概率+30%'
  },
  {
    id: 'emergency',
    name: '急救技能',
    emoji: '🚑',
    desc: '提升急救处理能力，失误时减少生命损失',
    color: 'orange',
    effect: '诊断失误时50%概率不扣❤️'
  },
  {
    id: 'nutrition',
    name: '营养学',
    emoji: '🥗',
    desc: '了解宠物营养，饮食调整类治疗积分+50%',
    color: 'green',
    effect: '饮食类治疗积分 ×1.5'
  }
];

// 头像选项
export const DOCTOR_AVATARS = ['👨‍⚕️','👩‍⚕️','🧑‍⚕️','👴','👵','🧙','🧝','🦸','🧑‍🔬','👨‍🔬','👩‍🔬','🐱'];

// 最大技能点数
export const MAX_SKILL_POINTS = 10;

// 医生档案状态
export const profile = {
  name: '小小兽医',
  avatar: '👨‍⚕️',
  skills: { surgery: 0, internal: 0, diagnosis: 0, emergency: 0, nutrition: 0 },
  reputation: 0,   // 声誉值（0~1000）
  wealth: 0        // 财富（金币）
};

// 存储键名
const STORAGE_KEY = 'doctorProfile';

/**
 * 从 localStorage 加载档案
 */
export function loadProfile() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const p = JSON.parse(saved);
      if (p.name) profile.name = p.name;
      if (p.avatar) profile.avatar = p.avatar;
      if (p.skills) Object.assign(profile.skills, p.skills);
      if (typeof p.reputation === 'number') profile.reputation = p.reputation;
      if (typeof p.wealth === 'number') profile.wealth = p.wealth;
    }
  } catch (e) {
    console.error('加载档案失败:', e);
  }
}

/**
 * 保存档案到 localStorage
 */
export function saveProfile() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
}

/**
 * 获取已使用的技能点数
 */
export function getTotalSkillPoints() {
  return Object.values(profile.skills).reduce((a, b) => a + b, 0);
}

/**
 * 获取剩余技能点数
 */
export function getRemainPoints() {
  return MAX_SKILL_POINTS - getTotalSkillPoints();
}

/**
 * 获取医生称号
 */
export function getDoctorTitle() {
  const total = getTotalSkillPoints();
  if (total >= 9) return '👑 首席兽医';
  if (total >= 7) return '🌟 资深兽医';
  if (total >= 5) return '🩺 执业兽医';
  if (total >= 3) return '📋 助理兽医';
  return '🐾 实习兽医';
}

/**
 * 增加技能点
 */
export function addSkillPoint(skillId) {
  if (getRemainPoints() > 0 && profile.skills.hasOwnProperty(skillId)) {
    profile.skills[skillId]++;
    return true;
  }
  return false;
}

/**
 * 减少技能点
 */
export function removeSkillPoint(skillId) {
  if (profile.skills[skillId] > 0) {
    profile.skills[skillId]--;
    return true;
  }
  return false;
}

/**
 * 设置头像
 */
export function setAvatar(avatar) {
  if (DOCTOR_AVATARS.includes(avatar)) {
    profile.avatar = avatar;
  }
}

/**
 * 设置名字
 */
export function setName(name) {
  if (name && name.trim()) {
    profile.name = name.trim();
  }
}

/**
 * 增加声誉
 */
export function addReputation(amount) {
  profile.reputation = Math.min(1000, Math.max(0, profile.reputation + amount));
}

/**
 * 增加财富
 */
export function addWealth(amount) {
  profile.wealth = Math.max(0, profile.wealth + amount);
}

/**
 * 获取技能积分倍率
 */
export function getSkillRewardMultiplier(treatmentId) {
  let mult = 1.0;
  const surgerySkill = profile.skills.surgery || 0;
  const internalSkill = profile.skills.internal || 0;
  const nutritionSkill = profile.skills.nutrition || 0;

  // 外科技能：手术类
  if (treatmentId === 'surgery' && surgerySkill > 0) {
    mult += surgerySkill * 0.1;
  }
  
  // 内科技能：药物类
  const internalTreatments = ['antibiotic', 'antiviral', 'deworming', 'vaccine', 'eyeDrop', 'earClean', 'skinOintment', 'dental', 'insulin', 'fluid'];
  if (internalTreatments.includes(treatmentId) && internalSkill > 0) {
    mult += internalSkill * 0.1;
  }
  
  // 营养学：饮食类
  if ((treatmentId === 'diet' || treatmentId === 'rest') && nutritionSkill > 0) {
    mult += nutritionSkill * 0.1;
  }
  
  return mult;
}

/**
 * 急救技能触发判定
 */
export function emergencySkillSave() {
  const lvl = profile.skills.emergency || 0;
  if (lvl <= 0) return false;
  return Math.random() < lvl * 0.1;
}

/**
 * 诊断技能触发额外症状发现
 */
export function diagnosisSkillReveal() {
  const lvl = profile.skills.diagnosis || 0;
  if (lvl <= 0) return false;
  return Math.random() < lvl * 0.06;
}

/**
 * 获取声誉称号
 */
export function getReputationTitle(rep = profile.reputation) {
  if (rep >= 900) return '🏆 传奇兽医';
  if (rep >= 700) return '👑 名医大师';
  if (rep >= 500) return '🌟 知名兽医';
  if (rep >= 300) return '🩺 口碑良好';
  if (rep >= 150) return '📋 小有名气';
  if (rep >= 50) return '🐾 初出茅庐';
  return '😶 无名小卒';
}

/**
 * 获取财富称号
 */
export function getWealthTitle(w = profile.wealth) {
  if (w >= 5000) return '💎 富甲一方';
  if (w >= 2000) return '🏠 小康兽医';
  if (w >= 800) return '💵 收入稳定';
  if (w >= 300) return '🪙 略有积蓄';
  if (w >= 100) return '💸 勉强度日';
  return '😅 贫困兽医';
}
