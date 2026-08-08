/**
 * VESTRA — Startup Knowledge Base & Micro-Learning Primers
 */

export class StartupKnowledgeComponent {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
  }

  render() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:1.5rem;">
        <div>
          <h2 style="font-family:var(--font-heading); font-size:1.8rem; color:var(--primary);">
            📚 Startup Knowledge Base (2-Minute Primers)
          </h2>
          <p style="font-size:0.88rem; color:var(--text-muted);">
            If an investor asks a term you're unfamiliar with during the interview, master it in 2 minutes here.
          </p>
        </div>

        <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:1.25rem;">
          <div class="card" style="border-top:4px solid var(--primary);">
            <div style="font-size:1.5rem; margin-bottom:0.35rem;">🧮</div>
            <h3 style="font-family:var(--font-heading); font-size:1.1rem; color:var(--primary);">Unit Economics & CAC/LTV</h3>
            <p style="font-size:0.8rem; color:var(--text-muted); margin:0.5rem 0 1rem 0;">
              LTV (Lifetime Value) should ideally be 3x higher than CAC (Customer Acquisition Cost). Payback period should be under 12 months.
            </p>
            <button class="btn btn-secondary" style="width:100%; font-size:0.78rem;" onclick="alert('LTV = (ARPU x Gross Margin %) / Churn Rate. CAC = Total Marketing Spend / New Customers Acquired.')">
              Read 2-Min Primer
            </button>
          </div>

          <div class="card" style="border-top:4px solid var(--primary);">
            <div style="font-size:1.5rem; margin-bottom:0.35rem;">🌐</div>
            <h3 style="font-family:var(--font-heading); font-size:1.1rem; color:var(--primary);">TAM, SAM, SOM Sizing</h3>
            <p style="font-size:0.8rem; color:var(--text-muted); margin:0.5rem 0 1rem 0;">
              TAM: Total market worldwide. SAM: Serviceable segment you reach. SOM: Market share you capture in 3-5 years.
            </p>
            <button class="btn btn-secondary" style="width:100%; font-size:0.78rem;" onclick="alert('Always calculate SOM bottom-up: (Target Customers in Region) x (Annual Contract Price).')">
              Read 2-Min Primer
            </button>
          </div>

          <div class="card" style="border-top:4px solid var(--primary);">
            <div style="font-size:1.5rem; margin-bottom:0.35rem;">🔥</div>
            <h3 style="font-family:var(--font-heading); font-size:1.1rem; color:var(--primary);">Monthly Burn Rate & Runway</h3>
            <p style="font-size:0.8rem; color:var(--text-muted); margin:0.5rem 0 1rem 0;">
              Burn Rate = Net cash spent per month. Runway = Total Cash / Burn Rate. Investors expect at least 18 months runway.
            </p>
            <button class="btn btn-secondary" style="width:100%; font-size:0.78rem;" onclick="alert('Net Burn = Monthly Revenue - Monthly Operating Expenses.')">
              Read 2-Min Primer
            </button>
          </div>
        </div>
      </div>
    `;
  }
}
