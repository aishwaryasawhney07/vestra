/**
 * VESTRA — Intelligent Founder Networking & Community Component
 */

import { FOUNDER_COMMUNITIES } from '../services/communityData.js';

export class CommunityHubComponent {
  constructor(containerId, startupProfile) {
    this.container = document.getElementById(containerId);
    this.startupProfile = startupProfile;
  }

  render() {
    this.container.innerHTML = `
      <div style="margin-bottom: 1.5rem;">
        <h3 style="font-family: var(--font-heading); font-size: 1.3rem; font-weight: 700;">Intelligent Founder Circles</h3>
        <p style="font-size: 0.82rem; color: var(--text-muted);">
          Peer founder networks, mock pitch clinics, and sector-matched mastermind circles for ${this.startupProfile.sector} startups.
        </p>
      </div>

      <div class="community-grid">
        ${FOUNDER_COMMUNITIES.map(c => `
          <div class="glass-card community-card">
            <div>
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.85rem;">
                <span class="scheme-badge">${c.sector}</span>
                <span style="font-size: 0.75rem; color: var(--text-muted);">👥 ${c.membersCount} Active Founders</span>
              </div>

              <h4 style="font-size: 1.05rem; font-weight: 700; margin-bottom: 0.4rem;">${c.name}</h4>
              <p style="font-size: 0.82rem; color: var(--text-main); margin-bottom: 0.85rem;">${c.description}</p>

              <div style="display: flex; flex-wrap: wrap; gap: 0.35rem; margin-bottom: 1rem;">
                ${c.tags.map(t => `<span class="tag-mini" style="background: rgba(6,182,212,0.12); color: var(--accent-cyan);">${t}</span>`).join('')}
              </div>

              <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border-glass); border-radius: var(--radius-sm); padding: 0.75rem; margin-bottom: 1.25rem; font-size: 0.78rem;">
                <div style="font-weight: 600; color: var(--accent-amber); margin-bottom: 0.2rem;">📅 Upcoming Event:</div>
                <div style="color: var(--text-main);">${c.upcomingEvent}</div>
              </div>
            </div>

            <button class="btn btn-primary btn-block join-circle-btn" data-community-id="${c.id}">
              Join Founder Guild & WhatsApp Circle
            </button>
          </div>
        `).join('')}
      </div>
    `;

    this.bindEvents();
  }

  bindEvents() {
    const btns = this.container.querySelectorAll('.join-circle-btn');
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        alert('🚀 Access Request Sent! You have been added to the Founder Guild queue. Check your email for instant WhatsApp and Slack invite links.');
      });
    });
  }
}
