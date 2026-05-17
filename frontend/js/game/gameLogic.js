/**
 * 游戏逻辑模块
 * 处理游戏核心逻辑：病例生成、诊断、治疗等
 */

import { state, resetState, setCurrentCase, setCurrentModule, setBusy, 
         addScore, addCured, loseLife, isGameOver, getRecentHistory, setMode } from '../store/gameState.js';
import { profile, loadProfile, saveProfile, getSkillRewardMultiplier, 
         emergencySkillSave, diagnosisSkillReveal, addReputation, addWealth } from '../store/profileState.js';
import { PETS, DISEASES, DIAGNOSIS_OPTIONS, TREATMENTS } from '../data/gameData.js';
import { rand, shuffle, showToast, pushLog, getGameRank, getMoodLabel } from '../utils/helpers.js';
import * as ui from '../ui/render.js';

// ==================== 游戏流程 ====================

/**
 * 开始游戏
 */
export function startGame() {
  resetState();
  clearInterval(state.autoNextTimer);
  
  ui.hideGameOver();
  ui.hideResultBanner();
  ui.updateModeDisplay();
  ui.updateStats();
  ui.switchModule(1);
  
  loadProfile();
  ui.updateProfileBtn();
  
  nextCase();
}

/**
 * 重置游戏
 */
export function resetGame() {
  startGame();
}

/**
 * 生成下一个病例
 */
export function nextCase() {
  clearInterval(state.autoNextTimer);
  ui.hideResultBanner();
  setBusy(false);
  
  ui.switchModule(1);
  setCurrentModule(1);

  // 选择疾病（避免重复）
  const recent = getRecentHistory(3);
  let pool = DISEASES.filter(d => !recent.includes(d.id));
  if (pool.length === 0) pool = DISEASES;
  const disease = rand(pool);

  // 选择宠物
  const pet = rand(PETS[disease.species]);

  // 生成诊断选项
  const allDiagOptions = Object.keys(DIAGNOSIS_OPTIONS);
  let optCount = state.mode === 'easy' ? 3 : (state.mode === 'normal' ? 4 : 5);
  let diagPool = disease.options.slice();
  while (diagPool.length < optCount) {
    const r = rand(allDiagOptions);
    if (!diagPool.includes(r)) diagPool.push(r);
  }
  diagPool = shuffle(diagPool).slice(0, optCount);
  if (!diagPool.includes(disease.correctDiagnosis)) {
    diagPool[Math.floor(Math.random() * diagPool.length)] = disease.correctDiagnosis;
  }

  // 生成治疗选项
  const allTreatments = Object.keys(TREATMENTS);
  let treatPool = [disease.correctTreatment];
  while (treatPool.length < optCount) {
    const r = rand(allTreatments);
    if (!treatPool.includes(r)) treatPool.push(r);
  }
  treatPool = shuffle(treatPool);

  // 生成可见症状（根据难度）
  let visibleSymptoms = disease.symptoms.slice();
  if (state.mode === 'hard') {
    visibleSymptoms = shuffle(visibleSymptoms).slice(0, Math.max(1, Math.ceil(visibleSymptoms.length / 2)));
  } else if (state.mode === 'normal') {
    visibleSymptoms = shuffle(visibleSymptoms).slice(0, Math.max(2, visibleSymptoms.length - 1));
  }

  // 设置当前病例
  const caseData = {
    disease,
    pet,
    diagOptions: diagPool,
    treatOptions: treatPool,
    revealed: new Set(),
    visibleSymptoms,
    selectedDiagnosis: null,
    selectedTreatment: null,
    health: 80,
    mood: 30 + Math.floor(Math.random() * 30),
    usedTools: 0
  };

  setCurrentCase(caseData);
  renderCase();
}

/**
 * 渲染当前病例
 */
function renderCase() {
  const c = state.currentCase;
  if (!c) return;
  
  ui.renderIntroModule();
  ui.renderTools(useTool);
  ui.renderDiagnosisOptions(selectDiagnosis);
  ui.renderTreatmentOptions(selectTreatment);
  ui.updateClueSummary();
  ui.updateStats();

  // 重置按钮状态
  if (ui.dom.toTreatmentBtn) ui.dom.toTreatmentBtn.disabled = true;
  if (ui.dom.confirmBtn) ui.dom.confirmBtn.disabled = true;

  pushLog(`📋 接诊新病例：${c.pet.name}（${c.pet.breed}）`, 'text-blue-600');
}

// ==================== 检查工具 ====================

/**
 * 使用检查工具
 */
export function useTool(tool, card) {
  if (state.busy) return;
  const c = state.currentCase;
  if (!c) return;
  
  if (c.revealed.has(tool.id)) {
    showToast('这个检查做过啦~');
    return;
  }
  
  c.revealed.add(tool.id);
  c.usedTools++;
  if (card) card.classList.add('used');

  const finding = c.disease.findings[tool.id] || '未见明显异常';
  const isKey = c.disease.keyTools && c.disease.keyTools.includes(tool.id);

  // 显示工具提示模态框
  if (ui.dom.toolTip) {
    ui.dom.toolTipEmoji.textContent = tool.emoji;
    ui.dom.toolTipTitle.textContent = tool.name;
    ui.dom.toolTipDesc.textContent = tool.desc;
    ui.dom.toolTipResult.textContent = finding;
    
    if (isKey) {
      ui.dom.toolTipKeyHint.classList.remove('hidden');
    } else {
      ui.dom.toolTipKeyHint.classList.add('hidden');
    }
    
    ui.dom.toolTip.classList.remove('hidden');
  }

  // 更新心情和健康
  c.mood = Math.max(10, c.mood - 5);
  if (state.mode === 'hard') c.health = Math.max(40, c.health - 3);

  // 关键检查发现新症状
  if (isKey && c.visibleSymptoms.length < c.disease.symptoms.length) {
    const hidden = c.disease.symptoms.filter(s => !c.visibleSymptoms.includes(s));
    if (hidden.length > 0) {
      const newSym = hidden[0];
      c.visibleSymptoms.push(newSym);
      ui.renderSymptomsIntro();
      showToast(`🔎 发现新症状：${newSym}`);
    }
  }

  // 诊断技能额外发现
  if (diagnosisSkillReveal()) {
    const hidden = c.disease.symptoms.filter(s => !c.visibleSymptoms.includes(s));
    if (hidden.length > 0) {
      const newSym = hidden[0];
      c.visibleSymptoms.push(newSym);
      showToast(`🔬 诊断技能发现额外症状：${newSym}`);
    }
  }

  pushLog(`🔬 ${tool.name}：${finding}`, isKey ? 'text-yellow-600' : 'text-gray-600');
  ui.updateClueSummary();
}

/**
 * 关闭工具提示模态框
 */
export function closeToolTipModal() {
  if (ui.dom.toolTip) {
    ui.dom.toolTip.classList.add('hidden');
  }
}

// ==================== 诊断选择 ====================

/**
 * 选择诊断
 */
export function selectDiagnosis(id, el) {
  if (state.busy) return;
  const c = state.currentCase;
  if (!c) return;
  
  c.selectedDiagnosis = id;
  
  if (ui.dom.diagnosisList) {
    ui.dom.diagnosisList.querySelectorAll('.option-item').forEach(d => {
      d.classList.remove('selected');
      const i = d.querySelector('i');
      if (i) i.className = 'ri-checkbox-blank-circle-line text-purple-400';
    });
  }
  
  if (el) el.classList.add('selected');
  const i = el ? el.querySelector('i') : null;
  if (i) i.className = 'ri-checkbox-circle-fill text-purple-600';
  
  if (ui.dom.toTreatmentBtn) ui.dom.toTreatmentBtn.disabled = false;
  if (ui.dom.selectedDiagText) ui.dom.selectedDiagText.textContent = DIAGNOSIS_OPTIONS[id];
}

// ==================== 治疗选择 ====================

/**
 * 选择治疗
 */
export function selectTreatment(id, el) {
  if (state.busy) return;
  const c = state.currentCase;
  if (!c) return;
  
  c.selectedTreatment = id;
  
  if (ui.dom.treatmentList) {
    ui.dom.treatmentList.querySelectorAll('.option-item').forEach(d => d.classList.remove('selected'));
  }
  if (el) el.classList.add('selected');
  
  updateConfirmBtn();
}

/**
 * 更新确认按钮状态
 */
function updateConfirmBtn() {
  const c = state.currentCase;
  if (!c || !ui.dom.confirmBtn) return;
  ui.dom.confirmBtn.disabled = !(c.selectedDiagnosis && c.selectedTreatment);
}

// ==================== 提交诊断 ====================

/**
 * 提交诊断结果
 */
export function submitDiagnosis() {
  if (state.busy) return;
  const c = state.currentCase;
  if (!c || !c.selectedDiagnosis || !c.selectedTreatment) return;

  const diagOk = c.selectedDiagnosis === c.disease.correctDiagnosis;
  const treatOk = c.selectedTreatment === c.disease.correctTreatment;

  let reward = 0;
  let result = {};

  if (diagOk && treatOk) {
    // 完美治愈
    reward = 100 - c.usedTools * 5;
    if (state.mode === 'easy') reward = Math.round(reward * 0.7);
    if (state.mode === 'hard') reward = Math.round(reward * 1.5);
    
    // 技能加成
    const mult = getSkillRewardMultiplier(c.selectedTreatment);
    reward = Math.round(reward * mult);
    reward = Math.max(20, reward);
    
    addScore(reward);
    addCured();
    
    // 声誉和财富
    const repGain = state.mode === 'hard' ? 15 : state.mode === 'easy' ? 6 : 10;
    const goldGain = state.mode === 'hard' ? 80 : state.mode === 'easy' ? 30 : 50;
    addReputation(repGain);
    addWealth(goldGain);
    saveProfile();
    
    result = {
      title: '🎉 完美治愈！',
      subtitle: `${c.pet.name} 已经康复，主人非常感激你！`,
      headerClass: 'bg-gradient-to-r from-green-400 to-emerald-500',
      emoji: '🎉'
    };
    
    pushLog(`✅ ${c.pet.name} 治愈成功，+${reward} 积分`, 'text-green-600');
    
  } else if (diagOk && !treatOk) {
    // 诊断对，治疗错
    reward = 30;
    addScore(reward);
    
    const repGain2 = 3;
    const goldGain2 = 15;
    addReputation(repGain2);
    addWealth(goldGain2);
    saveProfile();
    
    result = {
      title: '🤔 诊断对了，治疗错了',
      subtitle: `诊断准确，但治疗方案选错了～`,
      headerClass: 'bg-gradient-to-r from-yellow-400 to-orange-500',
      emoji: '😅'
    };
    
    if (!emergencySkillSave()) {
      loseLife();
    } else {
      showToast('🚑 急救技能发动！免扣❤️');
    }
    
    pushLog(`⚠️ 诊断对、治疗错，扣 1 ❤️`, 'text-orange-600');
    
  } else {
    // 诊断失误
    result = {
      title: '😢 诊断失误',
      subtitle: `${c.pet.name} 的病情没有得到妥善处理…`,
      headerClass: 'bg-gradient-to-r from-red-400 to-rose-500',
      emoji: '😿'
    };
    
    addReputation(-5);
    saveProfile();
    
    if (!emergencySkillSave()) {
      loseLife();
    } else {
      showToast('🚑 急救技能发动！免扣❤️');
    }
    
    pushLog(`❌ 诊断失误，扣 1 ❤️`, 'text-red-600');
  }

  // 显示结果
  result.reward = reward;
  result.correctDiagnosis = c.disease.name;
  result.correctTreatment = TREATMENTS[c.disease.correctTreatment].name;
  result.explain = c.disease.explain;
  
  ui.showResultBanner(result);
  setBusy(true);
  ui.updateStats();

  // 自动进入下一病例
  startAutoNextTimer();
}

/**
 * 启动自动下一病例计时器
 */
function startAutoNextTimer() {
  const total = 2800;
  const start = Date.now();
  
  if (ui.dom.autoNextBar) ui.dom.autoNextBar.style.width = '0%';
  
  clearInterval(state.autoNextTimer);
  state.autoNextTimer = setInterval(() => {
    const p = Math.min(100, ((Date.now() - start) / total) * 100);
    if (ui.dom.autoNextBar) ui.dom.autoNextBar.style.width = p + '%';
    if (p >= 100) {
      clearInterval(state.autoNextTimer);
      handleNextCase();
    }
  }, 50);
}

/**
 * 处理下一病例（检查游戏是否结束）
 */
export function handleNextCase() {
  clearInterval(state.autoNextTimer);
  if (isGameOver()) {
    showGameOverScreen();
  } else {
    nextCase();
  }
}

/**
 * 显示游戏结束界面
 */
function showGameOverScreen() {
  const rank = getGameRank(state.cured);
  ui.showGameOver(state.score, state.cured, rank);
  setBusy(true);
}

/**
 * 跳过当前病例
 */
export function skipCase() {
  if (state.busy) return;
  const c = state.currentCase;
  if (c) pushLog(`⏭️ 跳过病例：${c.pet.name}`, 'text-gray-400');
  nextCase();
}

/**
 * 切换难度模式
 */
export function changeMode(mode) {
  if (mode === state.mode) return;
  setMode(mode);
  ui.updateModeDisplay();
  showToast(`已切换到${mode === 'easy' ? '简单' : mode === 'normal' ? '普通' : '困难'}模式，下一例生效`);
}
