/**
 * VESTRA — Startup Health Dashboard & Progress Radar Chart Component
 */

export class ProgressTrackerComponent {
  constructor(containerId, sessionHistory = [], onStartNewInterview) {
    this.container = document.getElementById(containerId);
    this.history = sessionHistory;
    this.onStartNewInterview = onStartNewInterview;
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:1.5rem;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <h2 style="font-family:var(--font-heading); font-size:1.8rem; color:var(--primary);">
              📈 Startup Health Dashboard & Radar
            </h2>
            <p style="font-size:0.88rem; color:var(--text-muted);">
              Track your readiness evolution over multiple interview sessions.
            </p>
          </div>
          <button id="tracker-retake-btn" class="btn btn-primary">
            🎤 Practice Next Session
          </button>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:1.5rem;">
          <div class="card" style="text-align:center;">
            <h3 style="font-family:var(--font-heading); font-size:1.15rem; color:var(--primary); margin-bottom:1rem;">
              Startup Readiness Health Radar
            </h3>
            <div style="max-width:380px; margin:0 auto;">
              <canvas id="healthRadarCanvas" width="380" height="380"></canvas>
            </div>
          </div>

          <div class="card">
            <h3 style="font-family:var(--font-heading); font-size:1.15rem; color:var(--primary); margin-bottom:1rem;">
              Dimension Scores Summary
            </h3>

            <div style="display:flex; flex-direction:column; gap:0.75rem;">
              <div style="display:flex; justify-content:space-between; align-items:center; background:var(--bg-main); padding:0.75rem 1rem; border-radius:var(--radius-md);">
                <strong>Funding Readiness</strong>
                <span style="font-weight:900; color:var(--primary);">82 / 100</span>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; background:var(--bg-main); padding:0.75rem 1rem; border-radius:var(--radius-md);">
                <strong>Business Model</strong>
                <span style="font-weight:900; color:var(--primary);">90 / 100</span>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; background:var(--bg-main); padding:0.75rem 1rem; border-radius:var(--radius-md);">
                <strong>Market Opportunity</strong>
                <span style="font-weight:900; color:var(--primary);">74 / 100</span>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; background:var(--bg-main); padding:0.75rem 1rem; border-radius:var(--radius-md);">
                <strong>Founder & Team</strong>
                <span style="font-weight:900; color:var(--primary);">85 / 100</span>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; background:var(--bg-main); padding:0.75rem 1rem; border-radius:var(--radius-md);">
                <strong>Pitch Delivery</strong>
                <span style="font-weight:900; color:var(--primary);">68 / 100</span>
              </div>
              <div style="display:flex; justify-content:space-between; align-items:center; background:var(--bg-main); padding:0.75rem 1rem; border-radius:var(--radius-md);">
                <strong>Financial Readiness</strong>
                <span style="font-weight:900; color:var(--primary);">80 / 100</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('tracker-retake-btn')?.addEventListener('click', () => {
      if (this.onStartNewInterview) this.onStartNewInterview();
    });

    this.initRadarChart();
  }

  initRadarChart() {
    const canvas = document.getElementById('healthRadarCanvas');
    if (!canvas || !window.Chart) return;

    new window.Chart(canvas, {
      type: 'radar',
      data: {
        labels: ['Funding', 'Business', 'Market', 'Founder', 'Pitch', 'Finance'],
        datasets: [{
          label: 'Current Readiness Score',
          data: [82, 90, 74, 85, 68, 80],
          backgroundColor: 'rgba(53, 94, 59, 0.25)',
          borderColor: '#355E3B',
          pointBackgroundColor: '#C08457',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#355E3B'
        }]
      },
      options: {
        scales: {
          r: {
            angleLines: { color: '#E5E7EB' },
            grid: { color: '#E5E7EB' },
            suggestedMin: 50,
            suggestedMax: 100
          }
        }
      }
    });
  }
}
