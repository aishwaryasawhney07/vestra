/**
 * VESTRA — Final 9-Field Founder Onboarding Wizard & Profile Collector
 * Floating background emojis present; Clean text inside form elements.
 */

import { languageService } from '../services/languageService.js';

export class SplashOnboardingComponent {
  constructor(containerId, onCompleteCallback) {
    this.container = typeof document !== 'undefined' ? document.getElementById(containerId) : null;
    this.onComplete = onCompleteCallback;
    this.currentStep = 1;

    this.formData = {
      founderName: '',
      startupName: '',
      companyName: '',
      industry: 'B2B SaaS & AI',
      sector: 'B2B SaaS & AI',
      startupStage: 'Seed',
      stage: 'Seed',
      businessModel: 'B2B',
      country: 'India',
      cityState: 'Bengaluru, Karnataka',
      location: 'Bengaluru, Karnataka, India',
      fundingRequired: '₹1Cr – ₹5Cr',
      targetCapital: '₹1Cr – ₹5Cr',
      exactFunding: '',
      fundingStatus: 'Bootstrapped',
      preferredLanguage: languageService.getLanguage() || 'en',
      language: languageService.getLanguage() || 'en',
      persona: 'tough_vc'
    };

    this.industryOptions = [
      'B2B SaaS & AI',
      'Fintech & Payments',
      'Healthtech & Bio',
      'Edtech',
      'Agritech & Food',
      'Cleantech & Climate',
      'Energy',
      'Consumer & E-commerce',
      'D2C & Retail',
      'Mobility & Transportation',
      'Logistics & Supply Chain',
      'Proptech & Real Estate',
      'Travel & Hospitality',
      'Media & Entertainment',
      'Social Impact',
      'Cybersecurity',
      'Deeptech & Hardware',
      'Robotics & IoT',
      'Legaltech',
      'HRtech & Future of Work',
      'Web3 & Blockchain',
      'Gaming',
      'Beauty & Wellness',
      'Manufacturing',
      'Other'
    ];
  }

  generateUniformEmojis() {
    const emojiList = [
      '💰', '📈', '🚀', '💎', '💼', '📊', '🪙', '🤝', '🏦', '💸', '⚡', '🏆',
      '🎯', '✨', '🌟', '🔥', '💡', '👑', '🦄', '🎉', '💪', '🏅', '⭐', '🪙',
      '🚀', '🎯', '💰', '🏆', '🔥', '⚡', '👑', '💎', '✨', '🌟', '💼', '📊',
      '🪙', '🤝', '🏦', '💸', '⚡', '🏆', '🎯', '✨', '🌟', '🔥', '💡', '👑',
      '💸', '🚀', '🎯', '💰', '🏆', '🔥', '⚡', '👑', '💎', '✨', '🌟', '💼',
      '📊', '🪙', '🤝', '🏦', '💸', '⚡', '🏆', '🎯', '✨', '🌟', '🔥', '💡'
    ];

    const rows = 7;
    const cols = 10;
    const items = [];

    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const emoji = emojiList[idx % emojiList.length];
        const baseTop = 2 + (r / (rows - 1)) * 94;
        const baseLeft = 2 + (c / (cols - 1)) * 95;
        const topOffset = ((idx * 7) % 5) - 2.5;
        const leftOffset = ((idx * 11) % 5) - 2.5;

        const top = Math.min(96, Math.max(2, baseTop + topOffset)).toFixed(1);
        const left = Math.min(97, Math.max(2, baseLeft + leftOffset)).toFixed(1);
        const delay = ((idx * 0.25) % 4).toFixed(2);
        const duration = (7 + ((idx * 2) % 5)).toFixed(1);

        items.push(`<span class="floating-emoji" style="top:${top}%; left:${left}%; animation-delay:${delay}s; animation-duration:${duration}s;">${emoji}</span>`);
        idx++;
      }
    }
    return items.join('\n');
  }

  render() {
    if (!this.container) return;
    const t = (key) => languageService.t(key);

    if (this.currentStep === 1) {
      this.renderStep1Welcome(t);
    } else if (this.currentStep === 2) {
      this.renderStep2Wizard(t);
    }
  }

  renderStep1Welcome(t) {
    const emojiElements = this.generateUniformEmojis();

    this.container.innerHTML = `
      <div class="splash-overlay">
        <div class="floating-emojis-container">
          ${emojiElements}
        </div>
        <div class="splash-card" style="max-width:780px; padding:3rem 2.5rem; position:relative; z-index:10;">
          <div class="splash-hero-badge" style="margin-bottom:1.5rem;">${t('splashHeroBadge')}</div>
          <h1 class="splash-title-brand" style="font-size:2.6rem; line-height:1.2; text-transform:uppercase; margin-bottom:1.25rem; font-weight:900; letter-spacing:-0.02em;">
            ${t('splashWelcome')}
          </h1>
          <p class="splash-desc" style="font-size:1.05rem; line-height:1.6; max-width:640px; color:var(--text-muted); margin:0 auto 2.25rem auto;">
            ${t('splashDesc')}
          </p>
          <button id="splash-start-btn" class="splash-btn-primary" style="padding:1rem 2.75rem; font-size:1.15rem;">
            ${t('splashBeginBtn')}
          </button>
        </div>
      </div>
    `;

    if (typeof document !== 'undefined') {
      document.getElementById('splash-start-btn')?.addEventListener('click', () => {
        this.currentStep = 2;
        this.render();
      });
    }
  }

  renderStep2Wizard(t) {
    const emojiElements = this.generateUniformEmojis();

    // Floating background emojis rendered; Clean text labels inside form card
    this.container.innerHTML = `
      <div class="splash-overlay" style="align-items:flex-start; padding-top:2rem; padding-bottom:2rem;">
        <div class="floating-emojis-container">
          ${emojiElements}
        </div>
        <div class="splash-card onboarding-wizard" style="max-width:840px; text-align:left; position:relative; z-index:10;">
          
          <div class="wizard-step-header">
            <h3 style="font-family:var(--font-heading); font-size:1.5rem; color:var(--primary);">Founder Profile & Startup Context</h3>
            <p style="font-size:0.88rem; color:var(--text-muted);">Please complete these 9 founder profile fields to calibrate your AI Investor interview context.</p>
          </div>

          <div id="ob-validation-error" style="display:none; background:var(--error-bg); color:var(--error); border-left:4px solid var(--error); padding:0.85rem 1rem; border-radius:var(--radius-sm); font-size:0.88rem; font-weight:700; margin-bottom:1.25rem;">
            Please complete all required fields before starting the investor interview!
          </div>

          <!-- GROUP 1: FOUNDER -->
          <div style="margin-bottom:1.5rem; border-bottom:1px solid var(--border-light); padding-bottom:1.25rem;">
            <h4 style="font-size:0.85rem; font-weight:800; color:var(--accent); text-transform:uppercase; letter-spacing:0.05em; margin-bottom:0.75rem;">FOUNDER PROFILE</h4>
            <div class="wizard-field">
              <label>1. Founder Name <span style="color:var(--error);">*</span></label>
              <input type="text" id="ob-founder-name" placeholder="e.g. Aishwarya Sharma" value="${this.formData.founderName}">
            </div>
          </div>

          <!-- GROUP 2: STARTUP -->
          <div style="margin-bottom:1.5rem; border-bottom:1px solid var(--border-light); padding-bottom:1.25rem;">
            <h4 style="font-size:0.85rem; font-weight:800; color:var(--accent); text-transform:uppercase; letter-spacing:0.05em; margin-bottom:0.75rem;">STARTUP DETAILS</h4>
            
            <div class="wizard-grid" style="margin-bottom:1rem;">
              <div class="wizard-field">
                <label>2. Startup / Company Name <span style="color:var(--error);">*</span></label>
                <input type="text" id="ob-startup-name" placeholder="e.g. VESTRA AI" value="${this.formData.startupName}">
              </div>
              <div class="wizard-field">
                <label>3. Industry / Sector <span style="color:var(--error);">*</span></label>
                <select id="ob-industry">
                  ${this.industryOptions.map(opt => `<option value="${opt}" ${this.formData.industry === opt ? 'selected' : ''}>${opt}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="wizard-grid" style="margin-bottom:1rem;">
              <div class="wizard-field">
                <label>4. Startup Stage <span style="color:var(--error);">*</span></label>
                <select id="ob-stage">
                  <option value="Idea / Pre-revenue" ${this.formData.startupStage === 'Idea / Pre-revenue' ? 'selected' : ''}>Idea / Pre-revenue</option>
                  <option value="Pre-seed" ${this.formData.startupStage === 'Pre-seed' ? 'selected' : ''}>Pre-seed</option>
                  <option value="Seed" ${this.formData.startupStage === 'Seed' ? 'selected' : ''}>Seed</option>
                  <option value="Series A" ${this.formData.startupStage === 'Series A' ? 'selected' : ''}>Series A</option>
                  <option value="Series B+" ${this.formData.startupStage === 'Series B+' ? 'selected' : ''}>Series B+</option>
                </select>
              </div>
              <div class="wizard-field">
                <label>5. Business Model <span style="color:var(--error);">*</span></label>
                <select id="ob-business-model">
                  <option value="B2B" ${this.formData.businessModel === 'B2B' ? 'selected' : ''}>B2B (Business to Business)</option>
                  <option value="B2C" ${this.formData.businessModel === 'B2C' ? 'selected' : ''}>B2C (Business to Consumer)</option>
                  <option value="B2B2C" ${this.formData.businessModel === 'B2B2C' ? 'selected' : ''}>B2B2C</option>
                  <option value="D2C" ${this.formData.businessModel === 'D2C' ? 'selected' : ''}>D2C (Direct to Consumer)</option>
                  <option value="Marketplace" ${this.formData.businessModel === 'Marketplace' ? 'selected' : ''}>Marketplace</option>
                  <option value="Other" ${this.formData.businessModel === 'Other' ? 'selected' : ''}>Other</option>
                </select>
              </div>
            </div>

            <!-- LOCATION -->
            <div class="wizard-grid">
              <div class="wizard-field">
                <label>6a. Country <span style="color:var(--error);">*</span></label>
                <select id="ob-country">
                  <option value="India" ${this.formData.country === 'India' ? 'selected' : ''}>India</option>
                  <option value="United States" ${this.formData.country === 'United States' ? 'selected' : ''}>United States</option>
                  <option value="United Kingdom" ${this.formData.country === 'United Kingdom' ? 'selected' : ''}>United Kingdom</option>
                  <option value="Singapore" ${this.formData.country === 'Singapore' ? 'selected' : ''}>Singapore</option>
                  <option value="UAE / Middle East" ${this.formData.country === 'UAE / Middle East' ? 'selected' : ''}>UAE / Middle East</option>
                  <option value="Other" ${this.formData.country === 'Other' ? 'selected' : ''}>Other International</option>
                </select>
              </div>
              <div class="wizard-field">
                <label>6b. City / State <span style="color:var(--error);">*</span></label>
                <input type="text" id="ob-city-state" placeholder="e.g. Bengaluru, Karnataka" value="${this.formData.cityState}">
              </div>
            </div>
          </div>

          <!-- GROUP 3: FUNDING -->
          <div style="margin-bottom:1.5rem; border-bottom:1px solid var(--border-light); padding-bottom:1.25rem;">
            <h4 style="font-size:0.85rem; font-weight:800; color:var(--accent); text-transform:uppercase; letter-spacing:0.05em; margin-bottom:0.75rem;">CAPITAL & FUNDING REQUIREMENTS</h4>
            
            <div class="wizard-grid">
              <div class="wizard-field">
                <label>7. How much funding are you seeking? <span style="color:var(--error);">*</span></label>
                <select id="ob-funding-required">
                  <option value="₹5L – ₹25L" ${this.formData.fundingRequired === '₹5L – ₹25L' ? 'selected' : ''}>₹5L – ₹25L (Pre-Seed)</option>
                  <option value="₹25L – ₹1Cr" ${this.formData.fundingRequired === '₹25L – ₹1Cr' ? 'selected' : ''}>₹25L – ₹1Cr (Seed)</option>
                  <option value="₹1Cr – ₹5Cr" ${this.formData.fundingRequired === '₹1Cr – ₹5Cr' ? 'selected' : ''}>₹1Cr – ₹5Cr (Early Growth)</option>
                  <option value="₹5Cr – ₹10Cr" ${this.formData.fundingRequired === '₹5Cr – ₹10Cr' ? 'selected' : ''}>₹5Cr – ₹10Cr (Series A)</option>
                  <option value="₹10Cr+" ${this.formData.fundingRequired === '₹10Cr+' ? 'selected' : ''}>₹10Cr+ (Growth)</option>
                  <option value="Other / Exact Amount" ${this.formData.fundingRequired === 'Other / Exact Amount' ? 'selected' : ''}>Other / Exact Amount</option>
                </select>
              </div>

              <div class="wizard-field">
                <label>8. Current Funding Status <span style="color:var(--error);">*</span></label>
                <select id="ob-funding-status">
                  <option value="Bootstrapped" ${this.formData.fundingStatus === 'Bootstrapped' ? 'selected' : ''}>Bootstrapped</option>
                  <option value="Pre-funded" ${this.formData.fundingStatus === 'Pre-funded' ? 'selected' : ''}>Pre-funded</option>
                  <option value="Friends & Family" ${this.formData.fundingStatus === 'Friends & Family' ? 'selected' : ''}>Friends & Family</option>
                  <option value="Angel Investment" ${this.formData.fundingStatus === 'Angel Investment' ? 'selected' : ''}>Angel Investment</option>
                  <option value="Venture Capital" ${this.formData.fundingStatus === 'Venture Capital' ? 'selected' : ''}>Venture Capital</option>
                  <option value="Grants" ${this.formData.fundingStatus === 'Grants' ? 'selected' : ''}>Government Grants</option>
                  <option value="Other" ${this.formData.fundingStatus === 'Other' ? 'selected' : ''}>Other</option>
                </select>
              </div>
            </div>

            <!-- REVEALABLE EXACT FUNDING INPUT -->
            <div id="exact-funding-box" class="wizard-field" style="display:${this.formData.fundingRequired === 'Other / Exact Amount' ? 'flex' : 'none'}; margin-top:1rem;">
              <label>Specify Exact Funding Amount <span style="color:var(--error);">*</span></label>
              <input type="text" id="ob-exact-funding" placeholder="e.g. $500,000 / ₹4.0 Crore" value="${this.formData.exactFunding}">
            </div>
          </div>

          <!-- GROUP 4: PREFERENCES -->
          <div style="margin-bottom:1.5rem;">
            <h4 style="font-size:0.85rem; font-weight:800; color:var(--accent); text-transform:uppercase; letter-spacing:0.05em; margin-bottom:0.75rem;">INTERVIEW PREFERENCES</h4>
            
            <div class="wizard-grid" style="margin-bottom:1rem;">
              <div class="wizard-field">
                <label>9. Preferred Language <span style="color:var(--error);">*</span></label>
                <select id="ob-language">
                  <option value="en" ${this.formData.language === 'en' ? 'selected' : ''}>English</option>
                  <option value="hi" ${this.formData.language === 'hi' ? 'selected' : ''}>Hindi (हिंदी)</option>
                  <option value="hinglish" ${this.formData.language === 'hinglish' ? 'selected' : ''}>Hinglish (Natural Business)</option>
                </select>
              </div>
              <div class="wizard-field">
                <label>AI Investor Persona Choice</label>
                <select id="ob-persona-select">
                  <option value="tough_vc" ${this.formData.persona === 'tough_vc' ? 'selected' : ''}>Tough VC (Metrics-Focused)</option>
                  <option value="friendly_angel" ${this.formData.persona === 'friendly_angel' ? 'selected' : ''}>Friendly Angel (Vision-Focused)</option>
                  <option value="govt_officer" ${this.formData.persona === 'govt_officer' ? 'selected' : ''}>Govt Officer (Grant Evaluator)</option>
                  <option value="rapid_fire" ${this.formData.persona === 'rapid_fire' ? 'selected' : ''}>Rapid-Fire (Fast Cross-Questions)</option>
                </select>
              </div>
            </div>
          </div>

          <div style="text-align:center; margin-top:2rem; border-top:1px solid var(--border-light); padding-top:1.5rem;">
            <button id="begin-interview-btn" class="splash-btn-primary" style="padding:1rem 3rem; font-size:1.15rem; font-weight:800;">
              Start Investor Interview →
            </button>
          </div>

        </div>
      </div>
    `;

    if (typeof document !== 'undefined') {
      // Funding Required Change Event
      document.getElementById('ob-funding-required')?.addEventListener('change', (e) => {
        const val = e.target.value;
        const box = document.getElementById('exact-funding-box');
        if (box) box.style.display = val === 'Other / Exact Amount' ? 'flex' : 'none';
      });

      // Language selection change event
      document.getElementById('ob-language')?.addEventListener('change', (e) => {
        const selectedLang = e.target.value;
        this.formData.language = selectedLang;
        this.formData.preferredLanguage = selectedLang;
        languageService.setLanguage(selectedLang);
      });

      // Validation & Complete wizard event
      document.getElementById('begin-interview-btn')?.addEventListener('click', () => {
        const founderName = document.getElementById('ob-founder-name')?.value.trim();
        const startupName = document.getElementById('ob-startup-name')?.value.trim();
        const industry = document.getElementById('ob-industry')?.value;
        const stage = document.getElementById('ob-stage')?.value;
        const businessModel = document.getElementById('ob-business-model')?.value;
        const country = document.getElementById('ob-country')?.value;
        const cityState = document.getElementById('ob-city-state')?.value.trim();
        let fundingRequired = document.getElementById('ob-funding-required')?.value;
        const fundingStatus = document.getElementById('ob-funding-status')?.value;
        const language = document.getElementById('ob-language')?.value || 'en';
        const persona = document.getElementById('ob-persona-select')?.value || 'tough_vc';

        const exactFunding = document.getElementById('ob-exact-funding')?.value.trim();
        if (fundingRequired === 'Other / Exact Amount' && exactFunding) {
          fundingRequired = exactFunding;
        }

        const errBox = document.getElementById('ob-validation-error');

        // Check required fields
        if (!founderName || !startupName || !industry || !stage || !businessModel || !country || !cityState || !fundingRequired || !fundingStatus) {
          if (errBox) {
            errBox.textContent = `Please complete all 9 required fields (Founder Name, Startup Name, Industry, Stage, Business Model, Country, City/State, Funding Required, Funding Status) before continuing!`;
            errBox.style.display = 'block';
          }
          return;
        }
        if (errBox) errBox.style.display = 'none';

        // Store consolidated profile
        this.formData = {
          founderName,
          name: startupName,
          companyName: startupName,
          startupName,
          industry,
          sector: industry,
          startupStage: stage,
          stage,
          businessModel,
          country,
          cityState,
          location: `${cityState}, ${country}`,
          fundingRequired,
          targetCapital: fundingRequired,
          exactFunding,
          fundingStatus,
          preferredLanguage: language,
          language,
          persona
        };

        languageService.setLanguage(language);

        if (this.onComplete) {
          this.onComplete(this.formData);
        }
      });
    }
  }
}
