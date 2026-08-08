/**
 * VESTRA — AI Competitor Analyzer Component
 */

export class CompetitorAnalyzerComponent {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:1.5rem;">
        <div>
          <h2 style="font-family:var(--font-heading); font-size:1.8rem; color:var(--primary);">
            📊 AI Competitor Analyzer
          </h2>
          <p style="font-size:0.88rem; color:var(--text-muted);">
            Enter your startup concept or URL to instantly map direct competitors, pricing models, market gaps, and your defensible advantage.
          </p>
        </div>

        <div class="card">
          <div class="wizard-grid full-width" style="margin-bottom:1rem;">
            <div class="wizard-field">
              <label for="ca-idea-input">Startup Idea / Value Proposition</label>
              <input type="text" id="ca-idea-input" value="Autonomous AI agents for enterprise workflow automation and voice investor pitching" placeholder="e.g. AI pitch coach for female founders">
            </div>
          </div>
          <button id="ca-analyze-btn" class="btn btn-primary" style="width:100%;">
            ⚡ Generate Competitor Matrix & Market Gaps
          </button>
        </div>

        <div id="ca-matrix-output"></div>
      </div>
    `;

    document.getElementById('ca-analyze-btn')?.addEventListener('click', () => {
      this.renderMatrix();
    });
  }

  renderMatrix() {
    const out = document.getElementById('ca-matrix-output');
    if (!out) return;

    out.innerHTML = `
      <div class="card" style="border-top:5px solid var(--primary);">
        <h3 style="font-family:var(--font-heading); font-size:1.2rem; color:var(--primary); margin-bottom:1rem;">
          Competitive Landscape Matrix
        </h3>

        <div style="overflow-x:auto;">
          <table style="width:100%; border-collapse:collapse; font-size:0.85rem; text-align:left;">
            <thead>
              <tr style="background:var(--primary-light); color:var(--primary);">
                <th style="padding:0.75rem; border:1px solid var(--border-light);">Competitor</th>
                <th style="padding:0.75rem; border:1px solid var(--border-light);">Core Advantage</th>
                <th style="padding:0.75rem; border:1px solid var(--border-light);">Weakness / Gap</th>
                <th style="padding:0.75rem; border:1px solid var(--border-light);">VESTRA Differentiation</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="padding:0.75rem; border:1px solid var(--border-light); font-weight:700;">PitchBook / Pitch Doctor</td>
                <td style="padding:0.75rem; border:1px solid var(--border-light);">Manual human coach reviews</td>
                <td style="padding:0.75rem; border:1px solid var(--border-light); color:var(--error);">Expensive ($500+), text-only static advice</td>
                <td style="padding:0.75rem; border:1px solid var(--border-light); color:var(--success); font-weight:700;">Real-time Voice AI simulation + 6-Pillar scoring</td>
              </tr>
              <tr>
                <td style="padding:0.75rem; border:1px solid var(--border-light); font-weight:700;">Generic AI Chatbots</td>
                <td style="padding:0.75rem; border:1px solid var(--border-light);">Free text prompt input</td>
                <td style="padding:0.75rem; border:1px solid var(--border-light); color:var(--error);">No voice interface, no funding readiness report</td>
                <td style="padding:0.75rem; border:1px solid var(--border-light); color:var(--success); font-weight:700;">Tailored investor personalities & grant eligibility matrix</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  }
}
