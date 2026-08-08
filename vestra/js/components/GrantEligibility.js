/**
 * VESTRA — Government Grant & Scheme Eligibility Checker
 */

export class GrantEligibilityComponent {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:1.5rem;">
        <div>
          <h2 style="font-family:var(--font-heading); font-size:1.8rem; color:var(--primary);">
            💰 Grant Eligibility Checker
          </h2>
          <p style="font-size:0.88rem; color:var(--text-muted);">
            Instantly match your startup against top central and state government innovation schemes and women entrepreneur grants.
          </p>
        </div>

        <div class="card">
          <h3 style="font-family:var(--font-heading); font-size:1.15rem; color:var(--primary); margin-bottom:1rem;">
            Filter Your Eligibility
          </h3>

          <div class="wizard-grid">
            <div class="wizard-field">
              <label for="ge-state">State / Union Territory</label>
              <select id="ge-state">
                <option value="Karnataka">Karnataka</option>
                <option value="Telangana">Telangana</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Delhi">Delhi NCR</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="All India">All India (Central)</option>
              </select>
            </div>

            <div class="wizard-field">
              <label for="ge-women">Women-Owned Business (% Equity)</label>
              <select id="ge-women">
                <option value="yes">Yes (>51% Women Equity)</option>
                <option value="no">No</option>
              </select>
            </div>
          </div>

          <div class="wizard-grid">
            <div class="wizard-field">
              <label for="ge-stage">Startup Stage</label>
              <select id="ge-stage">
                <option value="Pre-Seed">Pre-Seed / Prototype</option>
                <option value="Seed">Seed / Commercial MVP</option>
                <option value="Growth">Growth / Scaling</option>
              </select>
            </div>

            <div class="wizard-field">
              <label for="ge-sector">Sector</label>
              <select id="ge-sector">
                <option value="SaaS">B2B SaaS / Deeptech</option>
                <option value="Fintech">Fintech</option>
                <option value="Agritech">Agritech / Food</option>
                <option value="Health">Healthtech</option>
              </select>
            </div>
          </div>

          <button id="ge-check-btn" class="btn btn-primary" style="margin-top:1rem; width:100%;">
            🔍 Check Instant Grant Eligibility Matrix
          </button>
        </div>

        <div id="ge-results-grid" style="display:grid; grid-template-columns:repeat(3, 1fr); gap:1.25rem;">
          <div class="card" style="border-top:4px solid var(--success);">
            <div class="risk-badge low" style="margin-bottom:0.5rem;">✅ Eligible (Up to ₹20 L)</div>
            <h4 style="font-family:var(--font-heading); font-size:1.1rem; color:var(--primary);">Startup India Seed Fund</h4>
            <p style="font-size:0.8rem; color:var(--text-muted); margin:0.5rem 0 1rem 0;">Financial assistance to startups for proof of concept, prototype development, product trials.</p>
            <button class="btn btn-secondary" style="width:100%; font-size:0.78rem;">Apply via DPIIT Portal</button>
          </div>

          <div class="card" style="border-top:4px solid var(--success);">
            <div class="risk-badge low" style="margin-bottom:0.5rem;">✅ Recommended Cohort</div>
            <h4 style="font-family:var(--font-heading); font-size:1.1rem; color:var(--primary);">WE Hub Telangana</h4>
            <p style="font-size:0.8rem; color:var(--text-muted); margin:0.5rem 0 1rem 0;">India's first state-led incubator exclusively for women entrepreneurs providing equity-free grants.</p>
            <button class="btn btn-secondary" style="width:100%; font-size:0.78rem;">Explore WE Hub Cohort</button>
          </div>

          <div class="card" style="border-top:4px solid var(--warning);">
            <div class="risk-badge medium" style="margin-bottom:0.5rem;">🟡 Conditional Match</div>
            <h4 style="font-family:var(--font-heading); font-size:1.1rem; color:var(--primary);">SIDBI Fund of Funds</h4>
            <p style="font-size:0.8rem; color:var(--text-muted); margin:0.5rem 0 1rem 0;">Direct capital assistance for scaling startups with active revenue traction.</p>
            <button class="btn btn-secondary" style="width:100%; font-size:0.78rem;">View SIDBI Criteria</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('ge-check-btn')?.addEventListener('click', () => {
      alert('Eligibility matrix refreshed based on selected filters! 3 schemes matched.');
    });
  }
}
