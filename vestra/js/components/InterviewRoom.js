/**
 * VESTRA — Voice-Based AI Investor Interview Room Component (Multilingual)
 */

import { languageService } from '../services/languageService.js';

export class InterviewRoomComponent {
  constructor(containerId, voiceEngine, adaptiveEngine, onCompleteSession) {
    this.container = document.getElementById(containerId);
    this.voiceEngine = voiceEngine;
    this.adaptiveEngine = adaptiveEngine;
    this.onCompleteSession = onCompleteSession;

    this.history = [];
    this.isListening = false;
    this.isSpeaking = false;
  }

  render() {
    if (!this.container) return;

    const persona = this.adaptiveEngine.persona;
    const t = (key) => languageService.t(key);

    this.container.innerHTML = `
      <div class="interview-layout">

        <!-- PERSONA SIDEBAR -->
        <div class="persona-sidebar-card">
          <div class="persona-avatar-box">
            ${persona.avatar || '😈'}
          </div>
          <h3 class="persona-name-title">${persona.name}</h3>
          <div class="persona-role-badge">${persona.title}</div>
          <div class="persona-mode-tag">
            <span>🌐 ${t('obLanguage')}:</span> <strong>${this.adaptiveEngine.language || 'English'}</strong>
          </div>

          <div class="checklist-tracker-box">
            <div class="checklist-title">
              <span>${t('dueDiligenceStatus')}</span>
            </div>
            <div class="pillar-checklist-list" id="checklist-list">
              ${this.renderChecklistItems()}
            </div>
          </div>

          <button id="end-interview-btn" class="btn btn-accent" style="width:100%; margin-top:1.25rem;">
            ${t('completeAndEvaluateBtn')}
          </button>
        </div>

        <!-- LIVE CHAT & VOICE INTERFACE -->
        <div class="chat-window-card">
          <div class="chat-header-bar">
            <div class="chat-status-indicator">
              <span id="investor-speaking-dot" class="status-dot"></span>
              <span id="investor-status-lbl">${t('activeStatus')}</span>
            </div>
            <div style="font-size:0.78rem; color:var(--text-muted);">
              ${t('speakOrTypeHint')}
            </div>
          </div>

          <div class="chat-messages-container" id="chat-messages-box">
            ${this.renderMessages()}
          </div>

          <div class="voice-control-bar">
            <button id="mic-toggle-btn" class="mic-toggle-btn" title="Toggle Voice Microphone">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/></svg>
            </button>

            <input type="text" id="type-answer-input" class="chat-input-text" placeholder="${t('typePlaceholder')}" />

            <button id="send-type-btn" class="btn btn-primary" style="border-radius:var(--radius-full);">
              ${t('sendBtn')}
            </button>
          </div>
        </div>

      </div>
    `;

    this.bindEvents();

    if (this.history.length === 0) {
      this.triggerFirstQuestion();
    }
  }

  renderChecklistItems() {
    return this.adaptiveEngine.pillars.map(p => `
      <div class="chk-item ${p.status.toLowerCase()}">
        <span>${p.name}</span>
        <span style="font-weight:800;">${p.status}</span>
      </div>
    `).join('');
  }

  renderMessages() {
    if (this.history.length === 0) {
      return `<div style="text-align:center; color:var(--text-muted); font-size:0.85rem; margin-top:2rem;">${languageService.t('connectingMsg')}</div>`;
    }
    return this.history.map(msg => `
      <div class="msg-bubble ${msg.role}">
        <div class="msg-meta-tag">${msg.role === 'investor' ? this.adaptiveEngine.persona.name : 'Founder (You)'}</div>
        <div>${msg.content}</div>
      </div>
    `).join('');
  }

  bindEvents() {
    const micBtn = document.getElementById('mic-toggle-btn');
    const sendBtn = document.getElementById('send-type-btn');
    const inputEl = document.getElementById('type-answer-input');
    const endBtn = document.getElementById('end-interview-btn');

    micBtn?.addEventListener('click', () => this.toggleMic());

    sendBtn?.addEventListener('click', () => {
      const val = inputEl?.value.trim();
      if (val) {
        inputEl.value = '';
        this.handleUserAnswer(val);
      }
    });

    inputEl?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        sendBtn?.click();
      }
    });

    endBtn?.addEventListener('click', () => {
      this.finishSession();
    });
  }

  async triggerFirstQuestion() {
    const profile = window.vestraApp?.startupProfile || {};
    const q = await this.adaptiveEngine.generateNextQuestion([], profile);
    this.addMessage('investor', q);
    this.speakInvestorQuestion(q);
  }

  async handleUserAnswer(text) {
    this.addMessage('founder', text);

    const profile = window.vestraApp?.startupProfile || {};
    const nextQ = await this.adaptiveEngine.generateNextQuestion(this.history, profile);

    setTimeout(() => {
      this.addMessage('investor', nextQ);
      this.speakInvestorQuestion(nextQ);

      if (nextQ.includes("Report") || nextQ.includes("sufficient details") || nextQ.includes("रिपोर्ट") || nextQ.includes("complete karne ke liye")) {
        setTimeout(() => this.finishSession(), 2500);
      }
    }, 500);
  }

  addMessage(role, content) {
    this.history.push({ role, content, timestamp: new Date().toISOString() });
    const msgBox = document.getElementById('chat-messages-box');
    const chkList = document.getElementById('checklist-list');

    if (msgBox) {
      msgBox.innerHTML = this.renderMessages();
      msgBox.scrollTop = msgBox.scrollHeight;
    }
    if (chkList) {
      chkList.innerHTML = this.renderChecklistItems();
    }
  }

  speakInvestorQuestion(text) {
    this.voiceEngine?.speak(text, this.adaptiveEngine.persona, () => {
      this.startListeningUser();
    });
  }

  toggleMic() {
    if (this.isListening) {
      this.stopListeningUser();
    } else {
      this.startListeningUser();
    }
  }

  startListeningUser() {
    const micBtn = document.getElementById('mic-toggle-btn');
    const inputEl = document.getElementById('type-answer-input');

    this.isListening = true;
    if (micBtn) micBtn.classList.add('listening');

    this.voiceEngine?.startListening(
      (transcript) => {
        if (inputEl) inputEl.value = transcript;
      },
      (finalTranscript) => {
        this.stopListeningUser();
        if (finalTranscript.trim()) {
          this.handleUserAnswer(finalTranscript.trim());
        }
      },
      () => {
        this.stopListeningUser();
      }
    );
  }

  stopListeningUser() {
    const micBtn = document.getElementById('mic-toggle-btn');
    this.isListening = false;
    if (micBtn) micBtn.classList.remove('listening');
    this.voiceEngine?.stopListening();
  }

  finishSession() {
    if (this.onCompleteSession) {
      const signals = {
        hasContradiction: this.adaptiveEngine.detectedContradictions.length > 0
      };
      this.onCompleteSession(this.history, signals);
    }
  }
}
