/**
 * UI 渲染模块
 * 负责界面渲染和 DOM 更新
 */

import { state } from '../store/gameState.js';
import { profile, DOCTOR_SKILLS, DOCTOR_AVATARS, MAX_SKILL_POINTS, 
         getTotalSkillPoints, getRemainPoints, getDoctorTitle,
         getReputationTitle, getWealthTitle } from '../store/profileState.js';
import { TOOLS, TREATMENTS, DIAGNOSIS_OPTIONS } from '../data/gameData.js';
import { getMoodLabel } from '../utils/helpers.js';

// ==================== DOM 元素缓存 ====================

const $ = (sel) => document.querySelector(sel);

// 顶部状态栏
export const dom = {
  scoreText: $('#scoreText'),
  curedText: $('#curedText'),
  livesText: $('#livesText'),
  caseNo: $('#caseNo'),
  modeBadge: $('#modeBadge'),
  
  // 模块面板
  module1: $('#module1'),
  module2: $('#module2'),
  module3: $('#module3'),
  module4: $('#module4'),
  
  // 步骤指示器
  step1: $('#step1'),
  step2: $('#step2'),
  step3: $('#step3'),
  step4: $('#step4'),
  
  // 模块1 - 病例简介
  petEmojiIntro: $('#petEmojiIntro'),
  petNameIntro: $('#petNameIntro'),
  petInfoIntro: $('#petInfoIntro'),
  healthBarIntro: $('#healthBarIntro'),
  healthTextIntro: $('#healthTextIntro'),
  moodBarIntro: $('#moodBarIntro'),
  moodTextIntro: $('#moodTextIntro'),
  ownerComplaintIntro: $('#ownerComplaintIntro'),
  symptomListIntro: $('#symptomListIntro'),
  
  // 模块2 - 检查工具
  toolGrid: $('#toolGrid'),
  toolTip: $('#toolTip'),
  toolTipHeader: $('#toolTipHeader'),
  toolTipEmoji: $('#toolTipEmoji'),
  toolTipTitle: $('#toolTipTitle'),
  toolTipDesc: $('#toolTipDesc'),
  toolTipResult: $('#toolTipResult'),
  toolTipKeyHint: $('#toolTipKeyHint'),
  
  // 模块3 - 诊断
  petEmoji2: $('#petEmoji2'),
  petName2: $('#petName2'),
  petInfo2: $('#petInfo2'),
  healthText2: $('#healthText2'),
  diagnosisList: $('#diagnosisList'),
  clueSummary: $('#clueSummary'),
  clueCount: $('#clueCount'),
  cluePopup: $('#cluePopup'),
  
  // 模块4 - 治疗
  selectedDiagText: $('#selectedDiagText'),
  treatmentList: $('#treatmentList'),
  
  // 结果横幅
  resultBanner: $('#resultBanner'),
  resultBannerInner: $('#resultBannerInner'),
  resultEmoji: $('#resultEmoji'),
  resultTitle: $('#resultTitle'),
  resultSubtitle: $('#resultSubtitle'),
  resultExplain: $('#resultExplain'),
  correctDiagnosisText: $('#correctDiagnosisText'),
  correctTreatmentText: $('#correctTreatmentText'),
  rewardText: $('#rewardText'),
  autoNextBar: $('#autoNextBar'),
  
  // 游戏结束
  gameOverBanner: $('#gameOverBanner'),
  finalScore: $('#finalScore'),
  finalCured: $('#finalCured'),
  finalRank: $('#finalRank'),
  
  // 提示
  toast: $('#toast'),
  
  // 按钮
  confirmBtn: $('#confirmBtn'),
  toTreatmentBtn: $('#toTreatmentBtn')
};

// ==================== 模块切换 ====================

/**
 * 切换显示模块
 */
export function switchModule(targetModule, direction = 'forward') {
  const modules = [dom.module1, dom.module2, dom.module3, dom.module4];
  
  modules.forEach(m => {
    if (m) {
      m.classList.add('hidden');
      m.classList.remove('slide-back');
    }
  });

  updateStepIndicator(targetModule);

  const target = modules[targetModule - 1];
  if (target) {
    target.classList.remove('hidden');
    if (direction === 'back') {
      target.classList.add('slide-back');
    }
    target.scrollTop = 0;
  }
}

/**
 * 更新步骤指示器
 */
export function updateStepIndicator(activeStep) {
  const steps = [dom.step1, dom.step2, dom.step3, dom.step4];
  
  steps.forEach((step, idx) => {
    if (!step) return;
    const stepNum = idx + 1;
    step.classList.remove('active', 'completed');
    if (stepNum === activeStep) {
      step.classList.add('active');
    } else if (stepNum < activeStep) {
      step.classList.add('completed');
    }
  });
}

// ==================== 游戏状态渲染 ====================

/**
 * 更新顶部状态栏
 */
export function updateStats() {
  if (dom.scoreText) dom.scoreText.textContent = state.score;
  if (dom.curedText) dom.curedText.textContent = state.cured;
  if (dom.livesText) dom.livesText.textContent = state.lives;
  if (dom.caseNo) dom.caseNo.textContent = `病例 #${state.caseNumber}`;
  if (dom.healthText2 && state.currentCase) {
    dom.healthText2.textContent = `❤️ ${state.currentCase.health}%`;
  }
}

/**
 * 更新难度模式显示
 */
export function updateModeDisplay() {
  const map = { easy: '🌱 简单', normal: '🩺 普通', hard: '👑 困难' };
  if (dom.modeBadge) dom.modeBadge.textContent = map[state.mode] || '';
  
  document.querySelectorAll('.mode-btn').forEach(btn => {
    if (btn.dataset.mode === state.mode) {
      btn.classList.add('bg-white', 'shadow', 'text-pink-600');
      btn.classList.remove('text-gray-500');
    } else {
      btn.classList.remove('bg-white', 'shadow', 'text-pink-600');
      btn.classList.add('text-gray-500');
    }
  });
}

// ==================== 病例渲染 ====================

/**
 * 渲染病例简介模块
 */
export function renderIntroModule() {
  const c = state.currentCase;
  if (!c) return;
  
  if (dom.petEmojiIntro) {
    dom.petEmojiIntro.textContent = c.pet.emoji;
    dom.petEmojiIntro.classList.add('animate-wiggle');
    setTimeout(() => dom.petEmojiIntro.classList.remove('animate-wiggle'), 600);
  }
  if (dom.petNameIntro) dom.petNameIntro.textContent = c.pet.name;
  if (dom.petInfoIntro) dom.petInfoIntro.textContent = `${c.pet.breed} · ${c.pet.age} · ${c.pet.gender}`;
  
  if (dom.healthBarIntro) dom.healthBarIntro.style.width = `${c.health}%`;
  if (dom.healthTextIntro) dom.healthTextIntro.textContent = `${c.health}%`;
  if (dom.moodBarIntro) dom.moodBarIntro.style.width = `${c.mood}%`;
  if (dom.moodTextIntro) dom.moodTextIntro.textContent = getMoodLabel(c.mood);
  
  if (dom.ownerComplaintIntro) dom.ownerComplaintIntro.textContent = `"${c.disease.complaint}"`;
  
  renderSymptomsIntro();
}

/**
 * 渲染症状列表（简介模块）
 */
export function renderSymptomsIntro() {
  const c = state.currentCase;
  if (!c || !dom.symptomListIntro) return;
  
  dom.symptomListIntro.innerHTML = '';
  c.visibleSymptoms.forEach(s => {
    const span = document.createElement('span');
    span.className = 'symptom-pill inline-flex items-center gap-1 px-2 py-0.5 bg-pink-50 border border-pink-200 rounded-full text-[10px] text-pink-700 font-medium';
    span.innerHTML = `<span class="text-pink-400">●</span>${s}`;
    dom.symptomListIntro.appendChild(span);
  });
  
  if (c.visibleSymptoms.length < c.disease.symptoms.length) {
    const more = document.createElement('span');
    more.className = 'inline-flex items-center gap-1 px-2 py-0.5 bg-gray-50 border border-gray-200 rounded-full text-[10px] text-gray-400 italic';
    more.innerHTML = '<i class="ri-microscope-line"></i> 检查可发现更多...';
    dom.symptomListIntro.appendChild(more);
  }
}

/**
 * 渲染检查工具网格
 */
export function renderTools(onToolClick) {
  const colorMap = {
    red: 'bg-red-50 active:bg-red-100 border-red-100',
    blue: 'bg-blue-50 active:bg-blue-100 border-blue-100',
    purple: 'bg-purple-50 active:bg-purple-100 border-purple-100',
    orange: 'bg-orange-50 active:bg-orange-100 border-orange-100',
    pink: 'bg-pink-50 active:bg-pink-100 border-pink-100',
    yellow: 'bg-yellow-50 active:bg-yellow-100 border-yellow-100',
    rose: 'bg-rose-50 active:bg-rose-100 border-rose-100',
    gray: 'bg-gray-50 active:bg-gray-100 border-gray-200',
    green: 'bg-green-50 active:bg-green-100 border-green-100'
  };
  
  if (dom.toolGrid) {
    dom.toolGrid.innerHTML = '';
    TOOLS.forEach(tool => {
      const card = document.createElement('div');
      card.className = `tool-card p-2 rounded-xl text-center border ${colorMap[tool.color] || colorMap.gray}`;
      card.dataset.toolId = tool.id;
      card.innerHTML = `
        <div class="text-2xl leading-none">${tool.emoji}</div>
        <div class="text-[11px] font-semibold text-gray-800 mt-1">${tool.name}</div>
        <div class="text-[9px] text-gray-500">${tool.desc}</div>
      `;
      card.addEventListener('click', () => onToolClick(tool, card));
      dom.toolGrid.appendChild(card);
    });
  }
}

/**
 * 渲染诊断选项
 */
export function renderDiagnosisOptions(onSelect) {
  const c = state.currentCase;
  if (!c || !dom.diagnosisList) return;
  
  dom.diagnosisList.innerHTML = '';
  c.diagOptions.forEach(id => {
    const div = document.createElement('div');
    div.className = 'option-item p-2 bg-purple-50 rounded-lg text-xs text-gray-800 flex items-center gap-1.5';
    div.dataset.id = id;
    div.innerHTML = `<i class="ri-checkbox-blank-circle-line text-purple-400"></i><span class="flex-1">${DIAGNOSIS_OPTIONS[id]}</span>`;
    div.addEventListener('click', () => onSelect(id, div));
    dom.diagnosisList.appendChild(div);
  });

  // 更新诊断模块的宠物信息
  if (dom.petEmoji2) dom.petEmoji2.textContent = c.pet.emoji;
  if (dom.petName2) dom.petName2.textContent = c.pet.name;
  if (dom.petInfo2) dom.petInfo2.textContent = `${c.pet.breed} · ${c.pet.age} · ${c.pet.gender}`;
}

/**
 * 渲染治疗选项
 */
export function renderTreatmentOptions(onSelect) {
  const c = state.currentCase;
  if (!c || !dom.treatmentList) return;
  
  dom.treatmentList.innerHTML = '';
  c.treatOptions.forEach(id => {
    const t = TREATMENTS[id];
    const div = document.createElement('div');
    div.className = 'option-item p-2 bg-rose-50 rounded-lg text-xs text-gray-800 flex items-center gap-2';
    div.dataset.id = id;
    
    const displayName = state.mode === 'hard' && t.hardName ? t.hardName : t.name;
    div.innerHTML = `<span class="text-base">${t.emoji}</span><span class="flex-1">${displayName}</span>`;
    
    div.addEventListener('click', () => onSelect(id, div));
    dom.treatmentList.appendChild(div);
  });
}

/**
 * 更新线索摘要
 */
export function updateClueSummary() {
  const c = state.currentCase;
  if (!c || !dom.clueSummary) return;
  
  let html = '';
  let count = 0;
  
  c.visibleSymptoms.forEach(s => {
    html += `<div class="flex items-start gap-1"><span class="text-pink-400 mt-0.5">●</span><span>${s}</span></div>`;
    count++;
  });
  
  let findingCount = 0;
  for (const [toolId, finding] of Object.entries(c.disease.findings)) {
    if (c.revealed.has(toolId) && findingCount < 3) {
      const tool = TOOLS.find(t => t.id === toolId);
      if (tool) {
        html += `<div class="flex items-start gap-1"><span>${tool.emoji}</span><span class="text-gray-600">${finding}</span></div>`;
        findingCount++;
        count++;
      }
    }
  }
  
  dom.clueSummary.innerHTML = html || '<span class="text-gray-400">暂无线索，请先进行检查</span>';
  
  if (dom.clueCount) dom.clueCount.textContent = count;
}

// ==================== 结果渲染 ====================

/**
 * 显示结果横幅
 */
export function showResultBanner(result) {
  if (dom.resultBannerInner) {
    dom.resultBannerInner.className = `p-4 text-white relative ${result.headerClass}`;
  }
  if (dom.resultEmoji) dom.resultEmoji.textContent = result.emoji;
  if (dom.resultTitle) dom.resultTitle.textContent = result.title;
  if (dom.resultSubtitle) dom.resultSubtitle.textContent = result.subtitle;
  if (dom.correctDiagnosisText) dom.correctDiagnosisText.textContent = result.correctDiagnosis;
  if (dom.correctTreatmentText) dom.correctTreatmentText.textContent = result.correctTreatment;
  if (dom.resultExplain) dom.resultExplain.textContent = '💡 ' + result.explain;
  if (dom.rewardText) dom.rewardText.textContent = result.reward > 0 ? `+${result.reward}⭐` : '+0⭐';

  if (dom.resultBanner) {
    dom.resultBanner.classList.remove('hidden');
    dom.resultBanner.classList.remove('animate-slide-up');
    void dom.resultBanner.offsetWidth;
    dom.resultBanner.classList.add('animate-slide-up');
  }
}

/**
 * 隐藏结果横幅
 */
export function hideResultBanner() {
  if (dom.resultBanner) {
    dom.resultBanner.classList.add('hidden');
  }
}

/**
 * 显示游戏结束弹窗
 */
export function showGameOver(score, cured, rank) {
  hideResultBanner();
  if (dom.finalScore) dom.finalScore.textContent = score;
  if (dom.finalCured) dom.finalCured.textContent = cured;
  if (dom.finalRank) dom.finalRank.textContent = rank;
  
  const ending = document.getElementById('endingTitle');
  if (ending) {
    ending.textContent = cured >= 5
      ? '了不起，毛孩子们都很爱你！'
      : '继续努力，下次会更好！';
  }
  
  if (dom.gameOverBanner) {
    dom.gameOverBanner.classList.remove('hidden');
  }
}

/**
 * 隐藏游戏结束弹窗
 */
export function hideGameOver() {
  if (dom.gameOverBanner) {
    dom.gameOverBanner.classList.add('hidden');
  }
}

// ==================== 档案弹窗渲染 ====================

/**
 * 更新档案弹窗头部
 */
export function updateProfileHeader() {
  const avatarDisplay = document.getElementById('doctorAvatarDisplay');
  const nameDisplay = document.getElementById('doctorNameDisplay');
  const titleDisplay = document.getElementById('doctorTitleDisplay');
  const totalBar = document.getElementById('totalSkillBar');
  const totalText = document.getElementById('totalSkillText');
  
  if (avatarDisplay) avatarDisplay.textContent = profile.avatar;
  if (nameDisplay) nameDisplay.textContent = profile.name || '我的医生';
  if (titleDisplay) titleDisplay.textContent = getDoctorTitle();
  if (totalBar) totalBar.style.width = `${(getTotalSkillPoints() / MAX_SKILL_POINTS) * 100}%`;
  if (totalText) totalText.textContent = `Lv.${getTotalSkillPoints()}`;
}

/**
 * 渲染头像选择 Tab
 */
export function renderAvatarTab(onSelect) {
  const avatarGrid = document.getElementById('avatarGrid');
  if (!avatarGrid) return;
  
  avatarGrid.innerHTML = '';
  DOCTOR_AVATARS.forEach(av => {
    const btn = document.createElement('button');
    const selected = profile.avatar === av;
    btn.className = `w-full aspect-square rounded-2xl text-3xl flex items-center justify-center transition hover:scale-105 ${selected ? 'bg-purple-100 ring-2 ring-purple-400 scale-105' : 'bg-gray-50 hover:bg-purple-50'}`;
    btn.textContent = av;
    btn.addEventListener('click', () => onSelect(av));
    avatarGrid.appendChild(btn);
  });
}

/**
 * 渲染技能分配 Tab
 */
export function renderSkillTab(onAdd, onRemove) {
  const skillList = document.getElementById('skillList');
  const remainEl = document.getElementById('remainSkillPts');
  
  if (remainEl) remainEl.textContent = getRemainPoints();
  if (!skillList) return;

  const colorMap = {
    red: 'bg-red-100 text-red-600',
    blue: 'bg-blue-100 text-blue-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
    green: 'bg-green-100 text-green-600'
  };

  skillList.innerHTML = '';
  DOCTOR_SKILLS.forEach(skill => {
    const level = profile.skills[skill.id] || 0;
    const div = document.createElement('div');
    div.className = 'bg-gray-50 rounded-lg px-2.5 py-1.5 flex items-center gap-2';
    div.innerHTML = `
      <div class="w-6 h-6 rounded-md ${colorMap[skill.color]} flex items-center justify-center text-sm flex-shrink-0">${skill.emoji}</div>
      <div class="flex-1 min-w-0">
        <div class="text-[11px] font-semibold text-gray-700 leading-tight">${skill.name}</div>
      </div>
      <div class="flex items-center gap-1 flex-shrink-0">
        <button class="skill-minus w-5 h-5 rounded bg-gray-200 hover:bg-gray-300 text-gray-600 font-bold flex items-center justify-center transition text-xs leading-none" data-id="${skill.id}" ${level <= 0 ? 'disabled' : ''}>−</button>
        <span class="text-[11px] font-bold text-gray-700 w-4 text-center">${level}</span>
        <button class="skill-plus w-5 h-5 rounded bg-purple-100 hover:bg-purple-200 text-purple-600 font-bold flex items-center justify-center transition text-xs leading-none" data-id="${skill.id}" ${getRemainPoints() <= 0 ? 'disabled' : ''}>＋</button>
      </div>
    `;
    skillList.appendChild(div);
  });

  skillList.querySelectorAll('.skill-plus').forEach(btn => {
    btn.addEventListener('click', () => onAdd(btn.dataset.id));
  });
  skillList.querySelectorAll('.skill-minus').forEach(btn => {
    btn.addEventListener('click', () => onRemove(btn.dataset.id));
  });
}

/**
 * 渲染影响力 Tab
 */
export function renderInfluenceTab() {
  const rep = profile.reputation || 0;
  const wealth = profile.wealth || 0;

  const repEl = document.getElementById('reputationValue');
  const repBar = document.getElementById('reputationBar');
  const repTitle = document.getElementById('reputationTitle');
  const wealthEl = document.getElementById('wealthValue');
  const wealthBar = document.getElementById('wealthBar');
  const wealthTitle = document.getElementById('wealthTitle');

  if (repEl) repEl.textContent = rep;
  if (repBar) repBar.style.width = `${Math.min(100, (rep / 1000) * 100)}%`;
  if (repTitle) repTitle.textContent = getReputationTitle(rep);

  if (wealthEl) wealthEl.textContent = wealth;
  if (wealthBar) wealthBar.style.width = `${Math.min(100, (wealth / 5000) * 100)}%`;
  if (wealthTitle) wealthTitle.textContent = getWealthTitle(wealth);
}

/**
 * 更新头像按钮
 */
export function updateProfileBtn() {
  const btn = document.getElementById('profileBtn');
  if (btn) btn.textContent = profile.avatar;
}
