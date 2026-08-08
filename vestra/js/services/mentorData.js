/**
 * VESTRA — Personalized Mentor Matching Engine
 * Connects founders with specialized domain mentors based on their weakest readiness pillar.
 */

export const MENTOR_NETWORK = [
  {
    id: 'aris',
    name: 'Dr. Aris Thorne',
    role: 'Ex-CFO @ CloudScale Unicorn',
    pillarId: 'biz',
    pillarName: 'Business Fundamentals',
    avatarText: 'AT',
    rating: '4.98',
    sessionsCompleted: 142,
    expertise: ['Unit Economics', 'CAC/LTV Optimization', 'Financial Modeling', 'Gross Margins'],
    bio: 'Pioneered unit economic models for 3 enterprise SaaS scale-ups. Helps founders build audit-ready financial models before seed rounds.',
    hourlyRate: 'Pro-Bono via VESTRA'
  },
  {
    id: 'rohan',
    name: 'Rohan Varma',
    role: '2x Founder & DeepTech Angel',
    pillarId: 'team',
    pillarName: 'Founder & Team',
    avatarText: 'RV',
    rating: '4.95',
    sessionsCompleted: 98,
    expertise: ['Proprietary IP', 'Technical Moat', 'Founding Equity', 'Engineering Talent'],
    bio: 'Sold first startup to Cisco for $45M. Mentors founders on building defensible patent walls and resolving co-founder alignment.',
    hourlyRate: 'Pro-Bono via VESTRA'
  },
  {
    id: 'ananya',
    name: 'Ananya Deshmukh',
    role: 'Ex-McKinsey Principal & Market Strategist',
    pillarId: 'market',
    pillarName: 'Market Opportunity',
    avatarText: 'AD',
    rating: '4.99',
    sessionsCompleted: 184,
    expertise: ['TAM / SAM Calculation', 'GTM Strategy', 'Competitive Intelligence', 'Global Expansion'],
    bio: 'Advised Fortune 500 tech firms on market entry. Specializes in turning vague market estimates into bulletproof SAM/SOM calculations.',
    hourlyRate: 'Pro-Bono via VESTRA'
  },
  {
    id: 'marcus',
    name: 'Marcus Sterling',
    role: 'Venture Pitch Coach @ YC Alumni Network',
    pillarId: 'pitch',
    pillarName: 'Pitch Quality',
    avatarText: 'MS',
    rating: '4.97',
    sessionsCompleted: 210,
    expertise: ['Hard Q&A Handling', 'Metric Density', 'Pitch Deck Polish', 'Voice Cadence'],
    bio: 'Coached over 80+ founders who collectively raised $300M+. Focuses on eliminating pitch fluff and delivering razor-sharp answers.',
    hourlyRate: 'Pro-Bono via VESTRA'
  },
  {
    id: 'maya',
    name: 'Maya Lin',
    role: 'Head of Brand & Narrative @ Lightspeed Partner',
    pillarId: 'narrative',
    pillarName: 'Narrative Framing',
    avatarText: 'ML',
    rating: '4.96',
    sessionsCompleted: 115,
    expertise: ['Strategic Storytelling', 'Vision Framing', 'Category Creation', 'Founder Persona'],
    bio: 'Crafted launch narratives for category-defining AI startups. Helps technical founders articulate emotional, high-conviction visions.',
    hourlyRate: 'Pro-Bono via VESTRA'
  },
  {
    id: 'sanjay',
    name: 'Sanjay Kulkarni',
    role: 'Director @ National Incubator Advisory',
    pillarId: 'scheme',
    pillarName: 'Scheme & Investor Fit',
    avatarText: 'SK',
    rating: '4.94',
    sessionsCompleted: 165,
    expertise: ['SISFS & BIRAC Grants', 'Government Schemes', 'Runway Planning', 'DPIIT Compliance'],
    bio: 'Helped 120+ early startups secure non-dilutive government grants. Expert in incubator matching and seed fund compliance.',
    hourlyRate: 'Pro-Bono via VESTRA'
  }
];

export class MentorMatcher {
  static getRecommendedMentors(weakestPillarId = 'biz') {
    // Sort mentors so the primary mentor matching the weakest pillar is listed first
    return [...MENTOR_NETWORK].sort((a, b) => {
      if (a.pillarId === weakestPillarId) return -1;
      if (b.pillarId === weakestPillarId) return 1;
      return 0;
    });
  }
}
