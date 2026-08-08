/**
 * VESTRA — Co-Founder Matchmaking Component with LinkedIn Profiles
 */

export class CoFounderMatchComponent {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
  }

  render() {
    if (!this.container) return;

    const profiles = [
      { name: 'Ritu Patel', title: 'Ex-Senior AI Engineer @ Microsoft', exp: '8+ yrs in Python, PyTorch, & Enterprise SaaS LLMs', loc: 'Bengaluru', linkedin: 'https://www.linkedin.com/in/ritu-patel-ai' },
      { name: 'Sneha Kulkarni', title: 'Ex-Investment Banking & Finance Lead', exp: '6+ yrs in SaaS Unit Economics, Cap Table & Financial Models', loc: 'Mumbai', linkedin: 'https://www.linkedin.com/in/sneha-kulkarni-fin' },
      { name: 'Dr. Ananya Roy', title: 'Deeptech & Hardware Lead @ IISc', exp: '10+ yrs in Embedded Systems & Patent Filing', loc: 'Hyderabad', linkedin: 'https://www.linkedin.com/in/ananya-roy-deeptech' },
      { name: 'Pooja Hegde', title: 'Growth & GTM Marketing Lead @ Swiggy', exp: '7+ yrs in B2B Customer Acquisition & Viral Loops', loc: 'Delhi NCR', linkedin: 'https://www.linkedin.com/in/pooja-hegde-growth' }
    ];

    this.container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:1.5rem;">
        <div>
          <h2 style="font-family:var(--font-heading); font-size:1.8rem; color:var(--primary);">🤝 Co-Founder Matchmaking (Registered on VESTRA)</h2>
          <p style="font-size:0.88rem; color:var(--text-muted);">
            Connect with verified candidates who have registered on VESTRA for co-founder roles. Click their LinkedIn profiles to connect directly.
          </p>
        </div>

        <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:1.25rem;">
          ${profiles.map(p => `
            <div class="card" style="display:flex; flex-direction:column; justify-content:space-between;">
              <div>
                <div style="display:flex; align-items:center; gap:0.85rem; margin-bottom:0.75rem;">
                  <div style="width:44px; height:44px; border-radius:50%; background:var(--primary-light); color:var(--primary); font-weight:800; font-size:1rem; display:flex; align-items:center; justify-content:center;">
                    ${p.name.split(' ').map(n=>n[0]).join('')}
                  </div>
                  <div>
                    <h4 style="font-family:var(--font-heading); font-size:1.1rem; color:var(--primary);">${p.name}</h4>
                    <div style="font-size:0.78rem; color:var(--accent); font-weight:700;">${p.title}</div>
                  </div>
                </div>
                <div style="font-size:0.8rem; color:var(--text-main); margin-bottom:0.5rem;"><strong>Experience:</strong> ${p.exp}</div>
                <div style="font-size:0.78rem; color:var(--text-muted); margin-bottom:1rem;">📍 Location: ${p.loc} • Registered VESTRA Candidate</div>
              </div>
              <a href="${p.linkedin}" target="_blank" class="btn btn-outline-primary" style="text-decoration:none; text-align:center;">
                View LinkedIn Profile 🔗
              </a>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
}
