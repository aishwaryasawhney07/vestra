/**
 * VESTRA — Smart Funding Recommendations & Government Schemes Component
 */

export class FundingSchemesComponent {
  constructor(containerId, profile = {}) {
    this.container = document.getElementById(containerId);
    this.profile = profile;
  }

  render() {
    if (!this.container) return;

    const schemes = [
      { name: 'Startup India Seed Fund (SISFS)', grant: 'Up to ₹20 Lakhs Grant', portal: 'https://seedfund.startupindia.gov.in/', desc: 'Financial assistance for proof of concept, prototype development, product trials, market entry.' },
      { name: 'WE Hub Telangana Accelerator', grant: 'Equity-Free Incubation Grant', portal: 'https://wehub.telangana.gov.in/', desc: 'India\'s first state-led incubator exclusively for women entrepreneurs with mentorship and seed capital.' },
      { name: 'SIDBI Fund of Funds for Startups (FFS)', grant: 'Scale-Up Capital Support', portal: 'https://www.sidbi.in/', desc: 'Direct capital assistance for scaling startups with active revenue traction.' },
      { name: 'NITI Aayog Women Entrepreneurship Platform', grant: 'Credit Guarantee & Mentorship', portal: 'https://wep.gov.in/', desc: 'Government flagship initiative connecting women entrepreneurs with funding, debt support, and grants.' },
      { name: 'TiE Women Global Pitch Competition', grant: '$100,000 Equity-Free Prize Pool', portal: 'https://women.tie.org/', desc: 'Global pitch showcase connecting female founders with global angels and venture capitalists.' }
    ];

    this.container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:1.5rem;">
        <div>
          <h2 style="font-family:var(--font-heading); font-size:1.8rem; color:var(--primary);">🏛️ Smart Funding & Government Scheme Recommendations</h2>
          <p style="font-size:0.88rem; color:var(--text-muted);">Matches founders with relevant government schemes, grants, and investment opportunities aligned with sector & stage.</p>
        </div>
        <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:1.25rem;">
          ${schemes.map(s => `
            <div class="card" style="border-top:4px solid var(--primary); display:flex; flex-direction:column;">
              <span class="risk-badge low" style="align-self:flex-start; margin-bottom:0.5rem;">✅ ${s.grant}</span>
              <h4 style="font-family:var(--font-heading); font-size:1.1rem; color:var(--primary); margin-top:0.35rem;">${s.name}</h4>
              <p style="font-size:0.8rem; color:var(--text-muted); margin:0.5rem 0 1.25rem 0; flex:1;">${s.desc}</p>
              <a href="${s.portal}" target="_blank" class="btn btn-primary" style="width:100%; font-size:0.8rem; text-decoration:none; text-align:center;">
                View Scheme Details & Apply ↗
              </a>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
}
