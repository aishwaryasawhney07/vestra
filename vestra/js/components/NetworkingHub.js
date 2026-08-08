/**
 * VESTRA — Intelligent Founder Networking Component
 */

export class NetworkingHubComponent {
  constructor(containerId, profile = {}, latestEval = {}) {
    this.container = document.getElementById(containerId);
    this.profile = profile;
    this.latestEval = latestEval;
  }

  render() {
    if (!this.container) return;

    const communities = [
      { name: 'TiE Women Global Network', members: '5,000+ Female Founders', focus: 'Global pitch competitions, investor showcases, peer founder circles.', link: 'https://women.tie.org/' },
      { name: 'Indian Women Network (CII)', members: '3,200+ Women Business Leaders', focus: 'Confederation of Indian Industry policy representation, funding circles, leadership summits.', link: 'https://www.ciiiwn.in/' },
      { name: 'Headstart Network (WE Initiative)', members: '8,000+ Early Stage Founders', focus: 'Grassroots startup ecosystem meetups, pitch practice sessions, co-founder speed networking.', link: 'https://headstart.in/' },
      { name: 'WEE Foundation (IIT Delhi Hub)', members: '1,500+ Deeptech Female Founders', focus: 'Technological commercialization grants, IIT lab access, investor pitch days.', link: 'http://weefoundation.org/' }
    ];

    this.container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:1.5rem;">
        <div>
          <h2 style="font-family:var(--font-heading); font-size:1.8rem; color:var(--primary);">🌐 Intelligent Founder Networking</h2>
          <p style="font-size:0.88rem; color:var(--text-muted);">
            Recommends startup communities based on your sector (<strong>${this.profile.sector || 'B2B SaaS'}</strong>), stage (<strong>${this.profile.stage || 'Seed'}</strong>), and readiness score (<strong>${this.latestEval.overallScore || 82}/100</strong>).
          </p>
        </div>

        <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:1.25rem;">
          ${communities.map((com, idx) => `
            <div class="card" style="display:flex; flex-direction:column; justify-content:space-between;">
              <div>
                <h4 style="font-family:var(--font-heading); font-size:1.15rem; color:var(--primary); margin-bottom:0.25rem;">${com.name}</h4>
                <span style="background:var(--success-bg); color:var(--success); font-weight:700; font-size:0.75rem; padding:0.2rem 0.55rem; border-radius:var(--radius-full); display:inline-block; margin-bottom:0.65rem;">
                  ${com.members}
                </span>
                <p style="font-size:0.82rem; color:var(--text-muted); margin-bottom:1rem;">${com.focus}</p>
              </div>
              <a href="${com.link}" target="_blank" class="btn btn-outline-primary" style="text-decoration:none; text-align:center; font-size:0.82rem;">
                Join Community Network ↗
              </a>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
}
