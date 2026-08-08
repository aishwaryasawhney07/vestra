/**
 * VESTRA — Government Schemes & Grants Database
 * Smart matching algorithm mapping startup sector, stage, and funding readiness score to active schemes.
 */

export const FUNDING_SCHEMES = [
  {
    id: 'dpiit_sisfs',
    name: 'DPIIT Startup India Seed Fund Scheme (SISFS)',
    agency: 'Department for Promotion of Industry and Internal Trade (DPIIT)',
    type: 'Government Grant & Soft Loan',
    maxGrant: '₹50 Lakhs ($60,000)',
    sectors: ['All Sectors', 'B2B SaaS', 'Fintech', 'Healthtech', 'Deeptech', 'Agritech', 'Cleantech'],
    stages: ['Pre-Seed', 'Seed'],
    minReadinessScore: 55,
    description: 'Financial assistance to DPIIT-recognized startups for proof of concept, prototype development, product trials, and market entry.',
    eligibility: 'Must hold valid DPIIT Startup Recognition number and be incorporated as a Pvt Ltd or LLP within 2 years.',
    applyUrl: 'https://seedfund.startupindia.gov.in/',
    deadline: 'Rolling Applications'
  },
  {
    id: 'we_hub',
    name: 'WE Hub Women Entrepreneurship Fund & Incubator',
    agency: 'Government of Telangana / WE Hub',
    type: 'Grant & Incubation Acceleration',
    maxGrant: '₹25 Lakhs - ₹50 Lakhs',
    sectors: ['All Sectors', 'B2B SaaS', 'Fintech', 'Healthtech', 'Consumer', 'Deeptech'],
    stages: ['Pre-Seed', 'Seed', 'Early Revenue'],
    minReadinessScore: 50,
    description: 'India\'s premier state-led incubator dedicated to women-led startups with seed funding, technical mentoring, and investor matchings.',
    eligibility: 'Must have at least one woman co-founder with minimum 51% equity stake or primary leadership role.',
    applyUrl: 'https://wehub.telangana.gov.in/',
    deadline: 'Cohort 7 Applications Open'
  },
  {
    id: 'sidbi_fof',
    name: 'SIDBI Fund of Funds for Startups (FFS)',
    agency: 'Small Industries Development Bank of India (SIDBI)',
    type: 'Government Venture Equity Support',
    maxGrant: '₹1.0 Cr - ₹5.0 Cr ($120K - $600K)',
    sectors: ['All Sectors', 'B2B SaaS', 'Deeptech', 'Fintech', 'Healthtech', 'Cleantech'],
    stages: ['Seed', 'Early Revenue', 'Series A'],
    minReadinessScore: 68,
    description: 'Government of India equity support channelized through registered AIF venture funds to scale high-growth domestic enterprises.',
    eligibility: 'DPIIT recognized entity with clear audited financial records, unit economics validation, and registered corporate status.',
    applyUrl: 'https://www.sidbi.in/',
    deadline: 'Active Allocation Cycle'
  },
  {
    id: 'birac_big',
    name: 'BIRAC Biotechnology Ignition Grant (BIG)',
    agency: 'Department of Biotechnology (DBT)',
    type: 'Non-Dilutive Grant',
    maxGrant: '₹50 Lakhs ($60,000)',
    sectors: ['Healthtech', 'Agritech', 'Biotech', 'Cleantech'],
    stages: ['Pre-Seed', 'Seed'],
    minReadinessScore: 60,
    description: 'Fueling innovative early-stage biotech, medtech, and healthcare solutions from proof-of-concept to commercial validation.',
    eligibility: 'Open to DPIIT registered startups and individual innovators in medical devices, diagnostics, bio-agri, and health tech.',
    applyUrl: 'https://birac.nic.in/big.php',
    deadline: 'Next Batch Closes in 18 Days'
  },
  {
    id: 'samridh',
    name: 'MeitY SAMRIDH Scheme',
    agency: 'Ministry of Electronics & IT (MeitY)',
    type: 'Matching Accelerator Investment',
    maxGrant: '₹40 Lakhs ($48,000)',
    sectors: ['B2B SaaS', 'Deeptech', 'Fintech', 'Healthtech'],
    stages: ['Seed', 'Early Revenue'],
    minReadinessScore: 70,
    description: 'Matching investment scheme partnering with top tech accelerators to scale promising software startups with product-market fit.',
    eligibility: 'Software and AI startups with existing customer traction, revenue validation, and incubator endorsement.',
    applyUrl: 'https://meitystartups.in/',
    deadline: 'Batch 4 Applications Open'
  },
  {
    id: 'nidhi_prayas',
    name: 'NIDHI-PRAYAS Prototype Grant',
    agency: 'Department of Science & Technology (DST)',
    type: 'Non-Dilutive Grant',
    maxGrant: '₹10 Lakhs ($12,000)',
    sectors: ['Deeptech', 'Agritech', 'Cleantech', 'Healthtech'],
    stages: ['Pre-Seed'],
    minReadinessScore: 50,
    description: 'Grant support for physical prototype development to translate novel technical ideas into working products.',
    eligibility: 'Individual innovators or early-stage startups with an innovative hardware or deeptech prototype concept.',
    applyUrl: 'https://www.nifty.org.in/',
    deadline: 'Rolling Applications'
  },
  {
    id: 'peak_xv_surge',
    name: 'Peak XV Surge Seed Program',
    agency: 'Peak XV Partners (formerly Sequoia India)',
    type: 'Venture Capital & Accelerator',
    maxGrant: '$1,000,000 - $3,000,000',
    sectors: ['B2B SaaS', 'Fintech', 'Deeptech', 'Consumer'],
    stages: ['Seed', 'Early Revenue'],
    minReadinessScore: 78,
    description: 'Rapid seed capital combined with intensive global company-building immersion for world-class founders.',
    eligibility: 'High-growth tech startups with exceptional founding teams and global market ambitions.',
    applyUrl: 'https://www.surgeahead.com/',
    deadline: 'Cohort 11 Applications Open'
  }
];

export class SchemeMatcher {
  static getMatches(startupProfile, readinessScore = 70) {
    const { sector = 'B2B SaaS', stage = 'Seed' } = startupProfile;

    return FUNDING_SCHEMES.map(scheme => {
      let matchScore = 60;

      // Sector Match
      if (scheme.sectors.includes('All Sectors') || scheme.sectors.includes(sector)) {
        matchScore += 20;
      }

      // Stage Match
      if (scheme.stages.includes(stage)) {
        matchScore += 15;
      }

      // Readiness Score Fit
      if (readinessScore >= scheme.minReadinessScore) {
        matchScore += 5;
      } else {
        matchScore -= 10;
      }

      matchScore = Math.min(99, Math.max(40, matchScore));

      return {
        ...scheme,
        matchScore
      };
    }).sort((a, b) => b.matchScore - a.matchScore);
  }
}
