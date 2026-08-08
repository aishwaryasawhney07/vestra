/**
 * VESTRA — Real Content-Specific Pitch Deck Reviewer Component
 * Uses PptxParser to extract actual slide text from uploaded PPTX OOXML packages,
 * validates content to strip raw PK/XML metadata, and passes clean slide text
 * directly to Gemini API (gemini-2.5-flash) for evidence-grounded review.
 */

import { PitchDeckAnalyzer } from '../services/pitchDeckAnalyzer.js';
import { PptxParser } from '../services/pptxParser.js';

export class PitchDeckReviewerComponent {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:1.5rem;">
        <div>
          <h2 style="font-family:var(--font-heading); font-size:1.8rem; color:var(--primary);">📄 AI Pitch Deck Reviewer</h2>
          <p style="font-size:0.88rem; color:var(--text-muted);">Upload your pitch deck slides file (.pptx, .pdf, .txt) or paste your slide deck copy text below for real content-specific investor evaluation.</p>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:1.25rem;">
          <!-- FILE UPLOAD DROPZONE -->
          <div class="card" style="text-align:center; display:flex; flex-direction:column; justify-content:center;">
            <div class="dropzone-box" id="dropzone-area" style="padding:2rem;">
              <div style="font-size:2.5rem; margin-bottom:0.5rem;">📁</div>
              <h3 style="font-family:var(--font-heading); font-size:1.15rem; color:var(--primary);">Upload Pitch Deck Document</h3>
              <p style="font-size:0.8rem; color:var(--text-muted); margin-top:0.35rem;">Supports .pptx presentation slides, .pdf, .txt copy</p>
              <input type="file" id="deck-file-input-comp" accept=".txt,.pdf,.pptx,.ppt,.png,.jpg" style="display:none;">
              <button id="choose-file-btn" class="btn btn-primary" style="margin-top:1rem; font-size:0.85rem;">Select File to Read & Analyze</button>
            </div>
          </div>

          <!-- PASTE SLIDE COPY TEXT AREA -->
          <div class="card" style="display:flex; flex-direction:column;">
            <label style="font-weight:700; font-size:0.88rem; color:var(--primary); margin-bottom:0.5rem;">Or Paste Pitch Deck Text Copy:</label>
            <textarea id="deck-paste-textarea" rows="6" class="wizard-field" style="width:100%; flex:1; padding:0.75rem; font-family:var(--font-body); font-size:0.85rem; border-radius:var(--radius-md); border:1px solid var(--border-light); outline:none;" placeholder="Paste slide deck text here (e.g. Slide 1: Problem statement... Slide 2: $10B TAM market size...)"></textarea>
            <button id="analyze-paste-btn" class="btn btn-accent" style="margin-top:0.85rem; font-weight:700; font-size:0.85rem;">
              🔍 Analyze Pitch Deck Text Content
            </button>
          </div>
        </div>

        <div id="deck-output-box-comp"></div>
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    const fileInput = document.getElementById('deck-file-input-comp');
    const chooseBtn = document.getElementById('choose-file-btn');
    const dropzone = document.getElementById('dropzone-area');
    const pasteBtn = document.getElementById('analyze-paste-btn');
    const pasteArea = document.getElementById('deck-paste-textarea');

    dropzone?.addEventListener('click', () => fileInput?.click());
    chooseBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      fileInput?.click();
    });

    fileInput?.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const outBox = document.getElementById('deck-output-box-comp');
      if (outBox) {
        outBox.innerHTML = `<div class="card" style="text-align:center; padding:2rem; color:var(--primary); font-weight:700;">🔄 Extracting slide text content from ${file.name}...</div>`;
      }

      const lowerName = file.name.toLowerCase();
      if (lowerName.endsWith('.pptx') || lowerName.endsWith('.ppt')) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const buffer = event.target.result;
          const pptxResult = await PptxParser.parsePPTX(buffer, file.name);

          if (pptxResult.error) {
            this.renderError(pptxResult.message);
            return;
          }

          const analysis = await PitchDeckAnalyzer.analyze(pptxResult.slides, file.name);
          this.renderDeckAnalysisResults(analysis);
        };
        reader.readAsArrayBuffer(file);
      } else {
        const reader = new FileReader();
        reader.onload = async (event) => {
          const text = event.target.result || '';
          const analysis = await PitchDeckAnalyzer.analyze(text, file.name);
          this.renderDeckAnalysisResults(analysis);
        };
        reader.readAsText(file);
      }
    });

    pasteBtn?.addEventListener('click', async () => {
      const text = pasteArea?.value || '';
      const analysis = await PitchDeckAnalyzer.analyze(text, 'Pasted_Slide_Copy.txt');
      this.renderDeckAnalysisResults(analysis);
    });
  }

  renderError(msg) {
    const outBox = document.getElementById('deck-output-box-comp');
    if (!outBox) return;
    outBox.innerHTML = `
      <div class="card" style="border-top:5px solid var(--error); background:var(--error-bg);">
        <h3 style="color:var(--error); font-family:var(--font-heading); font-size:1.15rem; margin-bottom:0.5rem;">⚠️ VESTRA Pitch Deck Analysis Stopped</h3>
        <p style="font-size:0.88rem; color:var(--text-main);">${msg}</p>
      </div>
    `;
  }

  renderDeckAnalysisResults(res) {
    const outBox = document.getElementById('deck-output-box-comp');
    if (!outBox) return;

    if (res.error) {
      this.renderError(res.message);
      return;
    }

    outBox.innerHTML = `
      <div class="card" style="border-top:5px solid var(--primary); display:flex; flex-direction:column; gap:1.5rem;">

        <!-- HEADER BANNER & SCORE -->
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem; border-bottom:1px solid var(--border-light); padding-bottom:1rem;">
          <div>
            <h3 style="font-family:var(--font-heading); font-size:1.4rem; color:var(--primary);">Pitch Deck Review: <strong>${res.fileName}</strong></h3>
            <p style="font-size:0.82rem; color:var(--text-muted);">Successfully extracted and evaluated ${res.totalSlides} slides.</p>
          </div>
          <div style="display:flex; align-items:center; gap:1rem;">
            <div style="text-align:right;">
              <div style="font-size:0.75rem; color:var(--text-muted); font-weight:700;">Pitch Deck Score</div>
              <div style="font-family:var(--font-heading); font-size:2.4rem; font-weight:900; color:var(--primary); line-height:1;">${res.overallScore} <span style="font-size:1rem; color:var(--text-muted);">/100</span></div>
            </div>
            <span class="risk-badge ${res.overallScore >= 80 ? 'low' : res.overallScore >= 65 ? 'medium' : 'high'}">${res.tier}</span>
          </div>
        </div>

        <!-- CLAIMS EXTRACTED -->
        ${res.claims.length > 0 ? `
          <div style="background:var(--primary-light); padding:1rem; border-radius:var(--radius-md); border-left:4px solid var(--primary);">
            <strong style="color:var(--primary); font-size:0.9rem; display:block; margin-bottom:0.4rem;">📊 Key Extracted Deck Claims & Metrics:</strong>
            <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
              ${res.claims.map(c => `<span style="background:#FFFFFF; padding:0.3rem 0.75rem; border-radius:var(--radius-full); font-size:0.78rem; font-weight:700; border:1px solid var(--border-light); color:var(--text-main);">${c.type}: <span style="color:var(--primary);">${c.claim}</span></span>`).join('')}
            </div>
          </div>
        ` : ''}

        <!-- MISSING INFORMATION -->
        ${res.missingInfo.length > 0 ? `
          <div>
            <h4 style="font-family:var(--font-heading); font-size:1.1rem; color:var(--error); margin-bottom:0.65rem;">🚨 Missing Critical Slide Information (${res.missingInfo.length})</h4>
            <div style="display:flex; flex-direction:column; gap:0.6rem;">
              ${res.missingInfo.map(m => `<div style="background:var(--error-bg); border-left:4px solid var(--error); padding:0.85rem 1rem; border-radius:var(--radius-sm); font-size:0.85rem;"><strong style="color:var(--error);">[${m.severity}] ${m.area}:</strong> <span style="color:var(--text-main);">${m.impact}</span></div>`).join('')}
            </div>
          </div>
        ` : ''}

        <!-- CONTRADICTIONS -->
        ${res.contradictions.length > 0 ? `
          <div>
            <h4 style="font-family:var(--font-heading); font-size:1.1rem; color:#B45309; margin-bottom:0.65rem;">⚠️ Red Flags & Inconsistencies Detected (${res.contradictions.length})</h4>
            <div style="display:flex; flex-direction:column; gap:0.6rem;">
              ${res.contradictions.map(c => `<div style="background:var(--warning-bg); border-left:4px solid var(--warning); padding:0.85rem 1rem; border-radius:var(--radius-sm); font-size:0.85rem;"><strong style="color:#B45309;">${c.issue}:</strong> <span style="color:var(--text-main);">${c.details}</span></div>`).join('')}
            </div>
          </div>
        ` : ''}

        <!-- SLIDE BY SLIDE ANALYSIS & EVIDENCE -->
        <div>
          <h4 style="font-family:var(--font-heading); font-size:1.15rem; color:var(--primary); margin-bottom:0.85rem;">🔍 Slide-by-Slide Content Analysis & Text Evidence (${res.slideAnalysis.length} Slides)</h4>
          <div style="display:flex; flex-direction:column; gap:0.85rem;">
            ${res.slideAnalysis.map(s => `
              <div class="slide-fix-card" style="border-left:4px solid ${s.type === 'success' ? 'var(--success)' : s.type === 'warning' ? 'var(--warning)' : 'var(--error)'}; flex-direction:column; align-items:stretch;">
                <div style="display:flex; align-items:center; gap:0.85rem; width:100%; margin-bottom:0.5rem;">
                  <span class="slide-num-badge" style="background:${s.type === 'success' ? 'var(--success)' : s.type === 'warning' ? 'var(--warning)' : 'var(--error)'};">Slide ${s.slideNumber}</span>
                  <strong style="color:var(--primary); font-size:0.95rem; flex:1;">${s.topic}</strong>
                  <span style="font-size:0.75rem; font-weight:700; color:${s.type === 'success' ? 'var(--success)' : s.type === 'warning' ? '#B45309' : 'var(--error)'};">${s.status}</span>
                </div>

                <p style="font-size:0.85rem; color:var(--text-main); margin-bottom:0.5rem;">${s.feedback}</p>

                <!-- EVIDENCE BOX -->
                <div style="font-size:0.75rem; color:var(--text-main); background:var(--bg-main); padding:0.5rem 0.75rem; border-radius:var(--radius-sm); border:1px solid var(--border-light);">
                  <strong style="color:var(--accent);">📌 Extracted Slide Text Evidence:</strong> "${s.extractedEvidence}"
                </div>
              </div>
            `).join('')}
          </div>
        </div>

      </div>
    `;
  }
}
