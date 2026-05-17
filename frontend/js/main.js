/**
 * 主入口文件
 * 初始化游戏并绑定事件
 */

import { state, setCurrentModule } from './store/gameState.js';
import { profile, loadProfile, saveProfile, setAvatar, setName, 
         addSkillPoint, removeSkillPoint, DOCTOR_AVATARS } from './store/profileState.js';
import { startGame, resetGame, nextCase, handleNextCase, skipCase, 
         changeMode, submitDiagnosis, closeToolTipModal } from './game/gameLogic.js';
import { switchModule, updateClueSummary, updateProfileHeader, 
         renderAvatarTab, renderSkillTab, renderInfluenceTab, 
         updateProfileBtn, dom } from './ui/render.js';
import { showToast } from './utils/helpers.js';
import { DIAGNOSIS_OPTIONS } from './data/gameData.js';

// ==================== DOM 元素 ====================

const $ = (sel) => document.querySelector(sel);

// 按钮元素
const resetBtn = $('#resetBtn');
const restartBtn = $('#restartBtn');
const confirmBtn = $('#confirmBtn');
const skipBtn = $('#skipBtn');
const nextCaseBtn = $('#nextCaseBtn');
const startCheckBtn = $('#startCheckBtn');
const toDiagnoseBtn = $('#toDiagnoseBtn');
const toTreatmentBtn = $('#toTreatmentBtn');
const closeToolTip = $('#closeToolTip');
const toolTip = $('#toolTip');

// 线索浮层
const clueToggleBtn = $('#clueToggleBtn');
const clueCloseBtn = $('#clueCloseBtn');
const cluePopup = $('#cluePopup');

// 步骤指示器
const step1 = $('#step1');
const step2 = $('#step2');
const step3 = $('#step3');
const step4 = $('#step4');

// 档案弹窗
const profileBtn = $('#profileBtn');
const profileModal = $('#profileModal');
const closeProfileBtn = $('#closeProfileBtn');
const saveProfileBtn = $('#saveProfileBtn');

// ==================== 事件绑定 ====================

// 重置/重新开始
if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    resetGame();
    showToast('🔄 已重新开始');
  });
}

if (restartBtn) {
  restartBtn.addEventListener('click', () => resetGame());
}

// 提交诊断
if (confirmBtn) {
  confirmBtn.addEventListener('click', () => submitDiagnosis());
}

// 跳过病例
if (skipBtn) {
  skipBtn.addEventListener('click', () => skipCase());
}

// 下一病例
if (nextCaseBtn) {
  nextCaseBtn.addEventListener('click', () => handleNextCase());
}

// 难度切换
document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.addEventListener('click', () => changeMode(btn.dataset.mode));
});

// ==================== 模块切换 ====================

// 开始检查按钮
if (startCheckBtn) {
  startCheckBtn.addEventListener('click', () => {
    switchModule(2, 'forward');
    setCurrentModule(2);
  });
}

// 进入诊断模块
if (toDiagnoseBtn) {
  toDiagnoseBtn.addEventListener('click', () => {
    updateClueSummary();
    switchModule(3, 'forward');
    setCurrentModule(3);
  });
}

// 进入治疗模块
if (toTreatmentBtn) {
  toTreatmentBtn.addEventListener('click', () => {
    const c = state.currentCase;
    if (c && c.selectedDiagnosis) {
      const selectedDiagText = $('#selectedDiagText');
      if (selectedDiagText) {
        selectedDiagText.textContent = DIAGNOSIS_OPTIONS[c.selectedDiagnosis];
      }
    }
    switchModule(4, 'forward');
    setCurrentModule(4);
  });
}

// 步骤指示器点击
[step1, step2, step3, step4].forEach((step, idx) => {
  if (!step) return;
  step.style.cursor = 'pointer';
  step.addEventListener('click', () => {
    const targetModule = idx + 1;
    if (targetModule <= state.currentModule) {
      switchModule(targetModule, targetModule < state.currentModule ? 'back' : 'forward');
      setCurrentModule(targetModule);
    }
  });
});

// ==================== 工具提示模态框 ====================

if (closeToolTip) {
  closeToolTip.addEventListener('click', closeToolTipModal);
}

if (toolTip) {
  toolTip.addEventListener('click', (e) => {
    if (e.target === toolTip) {
      closeToolTipModal();
    }
  });
}

// ==================== 线索浮层 ====================

if (clueToggleBtn) {
  clueToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (cluePopup) cluePopup.classList.toggle('hidden');
  });
}

if (clueCloseBtn) {
  clueCloseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (cluePopup) cluePopup.classList.add('hidden');
  });
}

document.addEventListener('click', (e) => {
  if (cluePopup && !cluePopup.classList.contains('hidden')) {
    if (!cluePopup.contains(e.target) && e.target !== clueToggleBtn) {
      cluePopup.classList.add('hidden');
    }
  }
});

// ==================== 档案弹窗 ====================

let _profileActiveTab = 'info';

function switchProfileTab(tab) {
  _profileActiveTab = tab;
  
  document.querySelectorAll('.profile-tab').forEach(btn => {
    const active = btn.dataset.tab === tab;
    btn.classList.toggle('text-purple-600', active);
    btn.classList.toggle('border-purple-500', active);
    btn.classList.toggle('text-gray-400', !active);
    btn.classList.toggle('border-transparent', !active);
  });
  
  document.querySelectorAll('.profile-tab-panel').forEach(panel => {
    panel.classList.toggle('hidden', panel.id !== `profileTab${tab.charAt(0).toUpperCase() + tab.slice(1)}`);
  });
  
  if (tab === 'avatar') {
    renderAvatarTab((av) => {
      setAvatar(av);
      renderAvatarTab((av) => {
        setAvatar(av);
        updateProfileHeader();
      });
      updateProfileHeader();
      const avatarPreview = document.getElementById('avatarPreviewInfo');
      if (avatarPreview) avatarPreview.textContent = av;
    });
  }
  if (tab === 'skill') {
    renderSkillTab(
      (skillId) => { addSkillPoint(skillId); renderSkillTab(null, null); updateProfileHeader(); },
      (skillId) => { removeSkillPoint(skillId); renderSkillTab(null, null); updateProfileHeader(); }
    );
  }
  if (tab === 'info') renderInfoTab();
  if (tab === 'influence') renderInfluenceTab();
}

function renderInfoTab() {
  const nameInput = document.getElementById('doctorNameInput');
  if (nameInput) nameInput.value = profile.name;
  
  const avatarPreview = document.getElementById('avatarPreviewInfo');
  if (avatarPreview) avatarPreview.textContent = profile.avatar;
}

function renderProfileModal(tab) {
  _profileActiveTab = tab || 'info';
  updateProfileHeader();
  switchProfileTab(_profileActiveTab);
}

if (profileBtn) {
  profileBtn.addEventListener('click', () => {
    renderProfileModal('info');
    if (profileModal) profileModal.classList.remove('hidden');
  });
}

if (closeProfileBtn) {
  closeProfileBtn.addEventListener('click', () => {
    if (profileModal) profileModal.classList.add('hidden');
  });
}

if (profileModal) {
  profileModal.addEventListener('click', (e) => {
    if (e.target === profileModal) profileModal.classList.add('hidden');
  });
  
  profileModal.querySelectorAll('.profile-tab').forEach(btn => {
    btn.addEventListener('click', () => switchProfileTab(btn.dataset.tab));
  });
  
  profileModal.addEventListener('click', (e) => {
    if (e.target.closest('#goAvatarTab')) switchProfileTab('avatar');
    if (e.target.closest('#goSkillTab')) switchProfileTab('skill');
  });
}

if (saveProfileBtn) {
  saveProfileBtn.addEventListener('click', () => {
    const nameInput = document.getElementById('doctorNameInput');
    if (nameInput && nameInput.value.trim()) {
      setName(nameInput.value.trim());
    }
    saveProfile();
    updateProfileBtn();
    if (profileModal) profileModal.classList.add('hidden');
    showToast(`✅ 已保存！`);
  });
}

// ==================== 初始化 ====================

loadProfile();
updateProfileBtn();
startGame();

console.log('🐾 萌宠医生 - 模块化版本启动成功');
