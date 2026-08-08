/**
 * VESTRA — Master Application Orchestrator & State Manager (Multilingual & Flow Restored)
 */

import { VoiceEngine } from './services/voiceEngine.js';
import { AdaptiveAiEngine } from './services/adaptiveAiEngine.js';
import { ReadinessScorer } from './services/readinessScorer.js';
import { languageService } from './services/languageService.js';

import { SplashOnboardingComponent } from './components/SplashOnboarding.js';
import { InterviewRoomComponent } from './components/InterviewRoom.js';
import { ReadinessDashboardComponent } from './components/ReadinessDashboard.js';
import { PitchDeckReviewerComponent } from './components/PitchDeckReviewer.js';
import { MockPitchStudioComponent } from './components/MockPitchStudio.js';
import { FundingSchemesComponent } from './components/FundingSchemes.js';
import { CoFounderMatchComponent } from './components/CoFounderMatch.js';
import { MentorMatchingComponent } from './components/MentorMatching.js';
import { NetworkingHubComponent } from './components/NetworkingHub.js';
import { ProgressTrackerComponent } from './components/ProgressTracker.js';

class VestraApp {
  constructor() {
    this.startupProfile = this.loadStartupProfile();
    this.latestEvaluation = this.loadLatestEvaluation();
    this.sessionHistory = this.loadSessionHistory();

    this.voiceEngine = new VoiceEngine();
    this.adaptiveEngine = new AdaptiveAiEngine('tough_vc');

    this.currentTab = 'interview';

    // Component Instances
    this.splashComp = null;
    this.interviewRoomComp = null;
    this.readinessComp = null;
    this.pitchDeckComp = null;
    this.mockPitchComp = null;
    this.fundingComp = null;
    this.mentorComp = null;
    this.networkingComp = null;
    this.coFounderComp = null;
    this.trackerComp = null;

    this.init();
  }

  init() {
    // Apply initial saved language
    const currentLang = languageService.getLanguage();
    this.adaptiveEngine.setLanguage(currentLang);
    this.voiceEngine.setLanguage(currentLang);

    this.updateHeaderProfileUI();
    this.bindNavigationEvents();
    this.bindProfileModalEvents();
    this.bindGeminiModalEvents();
    this.updateGeminiKeyPill();

    languageService.translateUI();

    // ALWAYS launch Splash & Onboarding on session start / app load
    this.launchSplashOnboarding();
  }

  launchSplashOnboarding() {
    this.splashComp = new SplashOnboardingComponent('splash-container', (onboardingData) => {
      this.updateProfileFromOnboarding(onboardingData);
      const splashBox = document.getElementById('splash-container');
      if (splashBox) splashBox.innerHTML = '';
      this.switchTab('interview');
    });
    this.splashComp.render();
  }

  updateProfileFromOnboarding(data) {
    this.startupProfile = {
      founderName: data.founderName || 'Aishwarya',
      name: data.startupName || 'VESTRA AI',
      sector: data.sector || 'B2B SaaS',
      stage: data.stage || 'Seed',
      targetCapital: data.targetCapital || '$500,000 / ₹4.0 Cr',
      location: data.location || 'Bengaluru, India',
      revenue: data.revenue || '$15,000 MRR',
      customers: data.customers || '25 paying clients',
      summary: `${data.startupName} is an innovative ${data.sector} startup founded by ${data.founderName}.`
    };
    this.saveStartupProfile(this.startupProfile);

    const lang = data.language || 'en';
    languageService.setLanguage(lang);
    this.adaptiveEngine = new AdaptiveAiEngine(data.persona || 'tough_vc');
    this.adaptiveEngine.setLanguage(lang);
    this.voiceEngine.setLanguage(lang);

    this.updateHeaderProfileUI();
    this.translateNavigation();
  }

  loadStartupProfile() {
    const saved = localStorage.getItem('vestra_startup_profile');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return {
      founderName: 'Aishwarya',
      name: 'VESTRA AI',
      sector: 'B2B SaaS',
      stage: 'Seed',
      targetCapital: '$500,000 / ₹4.0 Cr',
      location: 'Bengaluru, India',
      revenue: '$15,000 MRR',
      customers: '25 paying clients',
      summary: 'Autonomous AI agents for enterprise workflow automation.'
    };
  }

  saveStartupProfile(profile) {
    localStorage.setItem('vestra_startup_profile', JSON.stringify(profile));
    this.updateHeaderProfileUI();
  }

  loadLatestEvaluation() {
    const saved = localStorage.getItem('vestra_latest_eval');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return ReadinessScorer.evaluate([], this.loadStartupProfile());
  }

  saveLatestEvaluation(evalData) {
    this.latestEvaluation = evalData;
    localStorage.setItem('vestra_latest_eval', JSON.stringify(evalData));
  }

  loadSessionHistory() {
    const saved = localStorage.getItem('vestra_session_history');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [];
  }

  saveSessionHistory(history) {
    this.sessionHistory = history;
    localStorage.setItem('vestra_session_history', JSON.stringify(history));
  }

  updateHeaderProfileUI() {
    const nameEl = document.getElementById('header-startup-name');
    const metaEl = document.getElementById('header-startup-meta');
    if (nameEl) nameEl.textContent = this.startupProfile.name || 'VESTRA AI';
    if (metaEl) metaEl.textContent = `${this.startupProfile.sector} • ${this.startupProfile.founderName || 'Founder'}`;
  }

  bindNavigationEvents() {
    const tabs = document.querySelectorAll('.nav-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const targetTab = tab.getAttribute('data-tab');
        this.switchTab(targetTab);
      });
    });

    document.getElementById('brand-home-btn')?.addEventListener('click', () => {
      this.launchSplashOnboarding();
    });
  }

  translateNavigation() {
    languageService.translateUI();
  }

  switchTab(tabId) {
    this.currentTab = tabId;
    const contents = document.querySelectorAll('.tab-content');
    contents.forEach(c => c.classList.remove('active'));

    const activeEl = document.getElementById(`tab-${tabId}`);
    if (activeEl) activeEl.classList.add('active');

    const activeNavTab = document.querySelector(`.nav-tab[data-tab="${tabId}"]`);
    if (activeNavTab) {
      document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
      activeNavTab.classList.add('active');
    }

    this.renderCurrentTab();
  }

  renderCurrentTab() {
    switch (this.currentTab) {
      case 'interview':
        this.interviewRoomComp = new InterviewRoomComponent(
          'tab-interview',
          this.voiceEngine,
          this.adaptiveEngine,
          (history, signals) => this.handleInterviewCompletion(history, signals)
        );
        this.interviewRoomComp.render();
        break;

      case 'readiness':
        this.readinessComp = new ReadinessDashboardComponent(
          'tab-readiness',
          this.latestEvaluation,
          this.startupProfile,
          () => this.launchSplashOnboarding()
        );
        this.readinessComp.render();
        break;

      case 'pitchdeck':
        this.pitchDeckComp = new PitchDeckReviewerComponent('tab-pitchdeck');
        this.pitchDeckComp.render();
        break;

      case 'mockpitch':
        this.mockPitchComp = new MockPitchStudioComponent('tab-mockpitch', this.voiceEngine);
        this.mockPitchComp.render();
        break;

      case 'schemes':
        this.fundingComp = new FundingSchemesComponent('tab-schemes', this.startupProfile);
        this.fundingComp.render();
        break;

      case 'mentors':
        this.mentorComp = new MentorMatchingComponent('tab-mentors', this.latestEvaluation);
        this.mentorComp.render();
        break;

      case 'networking':
        this.networkingComp = new NetworkingHubComponent('tab-networking', this.startupProfile, this.latestEvaluation);
        this.networkingComp.render();
        break;

      case 'cofounder':
        this.coFounderComp = new CoFounderMatchComponent('tab-cofounder');
        this.coFounderComp.render();
        break;

      case 'health':
        this.trackerComp = new ProgressTrackerComponent('tab-health', this.latestEvaluation);
        this.trackerComp.render();
        break;

      default:
        this.switchTab('interview');
    }
  }

  handleInterviewCompletion(history, signals = {}) {
    const evaluation = ReadinessScorer.evaluate(history, this.startupProfile, signals);
    this.saveLatestEvaluation(evaluation);
    this.saveSessionHistory(history);
    this.switchTab('readiness');
  }

  bindProfileModalEvents() {
    const modal = document.getElementById('profile-modal');
    const openBtn = document.getElementById('profile-edit-btn');
    const closeBtn = document.getElementById('close-modal-btn');
    const cancelBtn = document.getElementById('cancel-profile-btn');
    const form = document.getElementById('profile-form');

    openBtn?.addEventListener('click', () => {
      document.getElementById('startup-name').value = this.startupProfile.name || '';
      document.getElementById('startup-sector').value = this.startupProfile.sector || 'B2B SaaS';
      document.getElementById('startup-stage').value = this.startupProfile.stage || 'Seed';
      document.getElementById('target-capital').value = this.startupProfile.targetCapital || '$500,000 / ₹4.0 Cr';
      document.getElementById('location').value = this.startupProfile.location || 'Bengaluru, India';
      document.getElementById('startup-summary').value = this.startupProfile.summary || '';

      modal?.classList.add('open');
    });

    const closeModal = () => modal?.classList.remove('open');

    closeBtn?.addEventListener('click', closeModal);
    cancelBtn?.addEventListener('click', closeModal);

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.startupProfile.name = document.getElementById('startup-name').value.trim();
      this.startupProfile.sector = document.getElementById('startup-sector').value;
      this.startupProfile.stage = document.getElementById('startup-stage').value;
      this.startupProfile.targetCapital = document.getElementById('target-capital').value.trim();
      this.startupProfile.location = document.getElementById('location').value.trim();
      this.startupProfile.summary = document.getElementById('startup-summary').value.trim();

      this.saveStartupProfile(this.startupProfile);
      closeModal();
      this.renderCurrentTab();
    });
  }

  bindGeminiModalEvents() {
    const modal = document.getElementById('gemini-modal');
    const openBtn = document.getElementById('gemini-key-btn');
    const closeBtn = document.getElementById('close-gemini-modal');
    const saveBtn = document.getElementById('save-gemini-key');
    const input = document.getElementById('gemini-api-input');

    openBtn?.addEventListener('click', () => {
      if (input) input.value = this.adaptiveEngine.apiKey || '';
      modal?.classList.add('open');
    });

    const closeModal = () => modal?.classList.remove('open');
    closeBtn?.addEventListener('click', closeModal);

    saveBtn?.addEventListener('click', () => {
      const key = input?.value.trim() || '';
      this.adaptiveEngine.setApiKey(key);
      this.updateGeminiKeyPill();
      closeModal();
    });
  }

  updateGeminiKeyPill() {
    const label = document.getElementById('gemini-label');
    const dot = document.getElementById('gemini-dot');
    if (this.adaptiveEngine.apiKey) {
      if (label) label.textContent = 'Gemini API: Connected 🟢';
      if (dot) dot.classList.add('active');
    } else {
      if (label) label.textContent = 'Gemini API: Auto ⚡';
      if (dot) dot.classList.remove('active');
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.vestraApp = new VestraApp();
});
