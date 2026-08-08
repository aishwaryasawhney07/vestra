/**
 * VESTRA — Real Content-Specific 3-Minute Pitch Evaluator Component
 * Evaluates live mic transcript or pasted pitch transcript against 16 narrative categories,
 * quotes founder statements, measures WPM & filler words, flags missing elements, and scores dynamically.
 */

import { PitchEvaluatorEngine } from '../services/pitchEvaluatorEngine.js';

export class MockPitchStudioComponent {
  constructor(containerId, voiceEngine) {
    this.container = document.getElementById(containerId);
    this.voiceEngine = voiceEngine;
    this.isRecording = false;
    this.timer = null;
    this.seconds = 180;
    this.transcriptText = '';
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:1.5rem;">
        <div>
          <h2 style="font-family:var(--font-heading); font-size:1.8rem; color:var(--primary);">⏱️ 3-Minute AI Mock Pitch Studio</h2>
          <p style="font-size:0.88rem; color:var(--text-muted);">Record your verbal pitch using live mic input or paste your spoken pitch transcript for real content-grounded investor evaluation.</p>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:1.25rem;">
          <!-- LIVE MIC RECORDING BOX -->
          <div class="card" style="text-align:center; padding:2rem; display:flex; flex-direction:column; justify-content:center;">
            <div style="font-family:var(--font-heading); font-size:3.2rem; font-weight:900; color:var(--primary);" id="pitch-timer">03:00</div>
            <p style="font-size:0.82rem; color:var(--text-muted); margin-top:0.35rem;" id="pitch-status-lbl">Click below to start live microphone audio recording</p>
            <button id="start-mock-btn" class="btn btn-primary" style="padding:0.85rem 1.8rem; border-radius:var(--radius-full); margin-top:1rem; font-size:0.9rem;">
              🎙️ Start Live 3-Min Pitch Recording
            </button>
          </div>

          <!-- PASTE PITCH TRANSCRIPT BOX -->
          <div class="card" style="display:flex; flex-direction:column;">
            <label style="font-weight:700; font-size:0.88rem; color:var(--primary); margin-bottom:0.5rem;">Or Paste Spoken Pitch Transcript:</label>
            <textarea id="pitch-transcript-area" rows="6" class="wizard-field" style="width:100%; flex:1; padding:0.75rem; font-family:var(--font-body); font-size:0.85rem; border-radius:var(--radius-md); border:1px solid var(--border-light); outline:none;" placeholder="Paste spoken pitch transcript here (e.g. Hello, I am Ananya. We have 12,000 users and $15k MRR. We are raising $500k...)"></textarea>
            <button id="evaluate-transcript-btn" class="btn btn-accent" style="margin-top:0.85rem; font-weight:700; font-size:0.85rem;">
              🔍 Evaluate Pitch Transcript Content
            </button>
          </div>
        </div>

        <div id="mock-output-box"></div>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    const btn = document.getElementById('start-mock-btn');
    const timerEl = document.getElementById('pitch-timer');
    const statusEl = document.getElementById('pitch-status-lbl');
    const evalBtn = document.getElementById('evaluate-transcript-btn');
    const txArea = document.getElementById('pitch-transcript-area');

    btn?.addEventListener('click', () => {
      if (!this.isRecording) {
        this.isRecording = true;
        btn.textContent = '⏹️ Stop & Evaluate Pitch';
        if (statusEl) statusEl.textContent = '🔴 Microphone Active — Speak clearly into your microphone!';
        this.seconds = 180;
        this.transcriptText = '';

        this.timer = setInterval(() => {
          this.seconds--;
          const mins = String(Math.floor(this.seconds / 60)).padStart(2, '0');
          const secs = String(this.seconds % 60).padStart(2, '0');
          if (timerEl) timerEl.textContent = `${mins}:${secs}`;
          if (this.seconds <= 0) btn.click();
        }, 1000);

        this.voiceEngine?.startListening((interim) => {
          if (statusEl) statusEl.textContent = `🎙️ Listening: "${interim.substring(0, 40)}..."`;
        }, (final) => {
          this.transcriptText += ' ' + final;
          if (txArea) txArea.value = this.transcriptText;
        });
      } else {
        this.isRecording = false;
        clearInterval(this.timer);
        btn.textContent = '🎙️ Start Live 3-Min Pitch Recording';
        if (statusEl) statusEl.textContent = 'Recording finished!';
        this.voiceEngine?.stopListening();

        const durationUsed = 180 - this.seconds || 180;
        this.runEvaluation(this.transcriptText || txArea?.value || '', durationUsed);
      }
    });

    evalBtn?.addEventListener('click', () => {
      const text = txArea?.value || '';
      this.runEvaluation(text, 180);
    });
  }

  runEvaluation(transcript, durationSeconds) {
    const res = PitchEvaluatorEngine.evaluate(transcript, durationSeconds);
    this.renderEvaluationResults(res);
  }

  renderEvaluationResults(res) {
    const outBox = document.getElementById('mock-output-box');
    if (!outBox) return;

    if (res.error) {
      outBox.innerHTML = `
        <div class="card" style="border-top:5px solid var(--error); background:var(--error-bg);">
          <h3 style="color:var(--error); font-family:var(--font-heading); font-size:1.2rem;">⚠️ Pitch Evaluation Error</h3>
          <p style="font-size:0.88rem; color:var(--text-main); margin-top:0.5rem;">${res.message}</p>
        </div>
      `;
      return;
    }

    outBox.innerHTML = `
      <div class="card" style="border-top:5px solid var(--primary); display:flex; flex-direction:column; gap:1.5rem;">
        <!-- HERO EVALUATION BANNER -->
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem; border-bottom:1px solid var(--border-light); padding-bottom:1rem;">
          <div>
            <h3 style="font-family:var(--font-heading); font-size:1.4rem; color:var(--primary);">🎯 Pitch Speech & Content Evaluation</h3>
            <p style="font-size:0.82rem; color:var(--text-muted);">Analyzed ${res.wordCount} words spoken over ${Math.round(res.durationSeconds / 60)} minutes.</p>
          </div>
          <div style="display:flex; align-items:center; gap:1rem;">
            <div style="text-align:right;">
              <div style="font-size:0.75rem; color:var(--text-muted); font-weight:700; text-transform:uppercase;">Pitch Score</div>
              <div style="font-family:var(--font-heading); font-size:2.4rem; font-weight:900; color:var(--primary); line-height:1;">
                ${res.overallScore} <span style="font-size:1rem; color:var(--text-muted);">/100</span>
              </div>
            </div>
            <span class="risk-badge ${res.overallScore >= 80 ? 'low' : res.overallScore >= 65 ? 'medium' : 'high'}">
              ${res.tier}
            </span>
          </div>
        </div>

        <!-- SPEECH & AUDIO METRICS GRID -->
        <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:1rem; text-align:center;">
          <div style="background:var(--bg-main); padding:1rem; border-radius:var(--radius-md);">
            <div style="font-size:0.78rem; color:var(--text-muted); font-weight:700;">Speaking Speed</div>
            <div style="font-family:var(--font-heading); font-size:2rem; font-weight:900; color:var(--primary);">${res.wpm} WPM</div>
            <div style="font-size:0.72rem; color:var(--text-muted);">${res.wpm >= 140 && res.wpm <= 165 ? '🟢 Optimal Pace (140-165 WPM)' : '⚠️ Pacing Needs Adjustment'}</div>
          </div>
          <div style="background:var(--bg-main); padding:1rem; border-radius:var(--radius-md);">
            <div style="font-size:0.78rem; color:var(--text-muted); font-weight:700;">Filler Words ("umm", "uh")</div>
            <div style="font-family:var(--font-heading); font-size:2rem; font-weight:900; color:${res.fillerCount <= 3 ? 'var(--success)' : 'var(--warning)'};">${res.fillerCount}</div>
            <div style="font-size:0.72rem; color:var(--text-muted);">${res.fillerCount > 0 ? `Detected: ${res.fillerList.join(', ')}` : 'Zero filler words!'}</div>
          </div>
          <div style="background:var(--bg-main); padding:1rem; border-radius:var(--radius-md);">
            <div style="font-size:0.78rem; color:var(--text-muted); font-weight:700;">Word Count & Duration</div>
            <div style="font-family:var(--font-heading); font-size:2rem; font-weight:900; color:var(--primary);">${res.wordCount} words</div>
            <div style="font-size:0.72rem; color:var(--text-muted);">${res.durationSeconds}s duration</div>
          </div>
        </div>

        <!-- QUOTES EXTRACTED FROM SPOKEN PITCH -->
        ${res.quotes.length > 0 ? `
          <div style="background:var(--primary-light); padding:1rem; border-radius:var(--radius-md); border-left:4px solid var(--primary);">
            <strong style="color:var(--primary); font-size:0.9rem; display:block; margin-bottom:0.4rem;">💬 Extracted Spoken Founder Quotes:</strong>
            <div style="display:flex; flex-direction:column; gap:0.4rem;">
              ${res.quotes.map(q => `
                <div style="font-size:0.85rem; color:var(--text-main);">
                  <strong style="color:var(--primary);">${q.label}:</strong> ${q.quote}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- MISSING CORE PITCH ELEMENTS -->
        ${res.missingElements.length > 0 ? `
          <div>
            <h4 style="font-family:var(--font-heading); font-size:1.1rem; color:var(--error); margin-bottom:0.65rem;">
              🚨 Missing Core Pitch Elements (${res.missingElements.length})
            </h4>
            <div style="display:flex; flex-direction:column; gap:0.6rem;">
              ${res.missingElements.map(m => `
                <div style="background:var(--error-bg); border-left:4px solid var(--error); padding:0.85rem 1rem; border-radius:var(--radius-sm); font-size:0.85rem;">
                  <strong style="color:var(--error);">${m.element}:</strong>
                  <span style="color:var(--text-main); margin-left:0.35rem;">${m.advice}</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- CONTRADICTIONS & RED FLAGS -->
        ${res.contradictions.length > 0 ? `
          <div>
            <h4 style="font-family:var(--font-heading); font-size:1.1rem; color:#B45309; margin-bottom:0.65rem;">
              ⚠️ Red Flags & Inconsistencies Detected (${res.contradictions.length})
            </h4>
            <div style="display:flex; flex-direction:column; gap:0.6rem;">
              ${res.contradictions.map(c => `
                <div style="background:var(--warning-bg); border-left:4px solid var(--warning); padding:0.85rem 1rem; border-radius:var(--radius-sm); font-size:0.85rem;">
                  <strong style="color:#B45309;">${c.issue}:</strong>
                  <span style="color:var(--text-main); margin-left:0.35rem;">${c.recommendation}</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <!-- 16 NARRATIVE CATEGORIES CHECKLIST -->
        <div>
          <h4 style="font-family:var(--font-heading); font-size:1.15rem; color:var(--primary); margin-bottom:0.75rem;">
            📋 16 Narrative & Delivery Category Checklist
          </h4>
          <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:0.6rem;">
            ${res.categoryAnalysis.map(c => `
              <div style="background:var(--bg-main); padding:0.65rem 0.85rem; border-radius:var(--radius-sm); display:flex; justify-content:space-between; align-items:center; font-size:0.82rem;">
                <span>${c.name}</span>
                <span style="font-weight:800; color:${c.present ? 'var(--success)' : 'var(--error)'};">
                  ${c.present ? '✓ Present' : '✖ Missing'}
                </span>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- COACHING RECOMMENDATION SUMMARY -->
        <div style="background:var(--primary-light); padding:1.25rem; border-radius:var(--radius-md); border-left:5px solid var(--primary);">
          <strong style="color:var(--primary); font-size:0.95rem; display:block; margin-bottom:0.5rem;">🧠 Personalized Speech Coach Summary:</strong>
          <pre style="white-space:pre-wrap; font-family:var(--font-body); font-size:0.88rem; color:var(--text-main); margin:0;">${res.coachFeedback}</pre>
        </div>
      </div>
    `;
  }
}
