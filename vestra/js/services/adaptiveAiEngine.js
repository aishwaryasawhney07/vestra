/**
 * VESTRA — Adaptive AI Investor Engine (Multilingual & Jaccard Anti-Repetition Shield)
 * Uses Google Gemini API (gemini-2.5-flash) or progressive due-diligence fallback
 * to generate dynamic investor cross-questions based on actual founder responses & 9 onboarding fields.
 */

import { PERSONAS } from './investorPersonas.js';

export class AdaptiveAiEngine {
  constructor(personaId = 'tough_vc', apiKey = '') {
    this.personaId = personaId;
    this.persona = PERSONAS[personaId] || PERSONAS['tough_vc'];
    this.apiKey = apiKey || (typeof localStorage !== 'undefined' ? localStorage.getItem('vestra_gemini_key') : '') || '';
    this.language = this.getSavedLanguage();

    this.askedQuestions = [];
    this.turnCount = 0;
    this.maxTurns = 12;
    this.consecutiveFollowUps = 0;
    this.claimedMetrics = {};
    this.detectedContradictions = [];

    this.pillars = [
      { id: 'problem_market', name: 'Problem & Market Size', status: 'Pending', questionsAsked: 0 },
      { id: 'solution_product', name: 'Solution & Product Moat', status: 'Pending', questionsAsked: 0 },
      { id: 'business_model', name: 'Business Model & Pricing', status: 'Pending', questionsAsked: 0 },
      { id: 'traction_unit_econ', name: 'Traction & Unit Economics', status: 'Pending', questionsAsked: 0 },
      { id: 'competition', name: 'Competition & Defensibility', status: 'Pending', questionsAsked: 0 },
      { id: 'team_ask', name: 'Team & Capital Allocation', status: 'Pending', questionsAsked: 0 }
    ];

    this.questionBank = {
      en: {
        problem_market: [
          "What specific pain point are your customers experiencing, and why hasn't existing software solved it?",
          "How large is your immediate Addressable Market (TAM/SAM), and what bottom-up data proves this size?"
        ],
        solution_product: [
          "Walk me through your core product workflow. What is the single feature users interact with daily?",
          "What proprietary technology or trade secret prevents a competitor from cloning your product in 3 months?"
        ],
        business_model: [
          "What is your pricing model, and how does your average contract value (ACV) scale as customers grow?",
          "What is your gross margin percentage, and what are your primary cost of goods sold (COGS)?"
        ],
        traction_unit_econ: [
          "How many active paying customers do you have today, and what is your current monthly recurring revenue (MRR)?",
          "What is your Customer Acquisition Cost (CAC) compared to your Customer Lifetime Value (LTV)?"
        ],
        competition: [
          "Who are your top two direct competitors, and why do customers choose your platform over theirs?",
          "If a well-funded incumbent copies your main feature tomorrow, how do you defend your account base?"
        ],
        team_ask: [
          "What unique domain expertise does your founding team possess that gives you an unfair execution advantage?",
          "How much capital are you raising in this round, and what exact 18-month milestones will it fund?"
        ]
      },
      hi: {
        problem_market: [
          "आपके ग्राहक किस विशिष्ट समस्या का सामना कर रहे हैं, और मौजूदा समाधान इसे हल करने में क्यों विफल रहे हैं?",
          "आपका तत्काल लक्षित बाजार (TAM/SAM) कितना बड़ा है, और इसे कौन सा डेटा साबित करता है?"
        ],
        solution_product: [
          "मुझे अपने मुख्य उत्पाद वर्कफ़्लो के बारे में बताएं। वह कौन सी सुविधा है जिसका उपयोगकर्ता दैनिक उपयोग करते हैं?",
          "आपकी तकनीक में ऐसा क्या अनोखा है जो प्रतिस्पर्धियों को 3 महीने में इसे कॉपी करने से रोकता है?"
        ],
        business_model: [
          "आपकी मूल्य निर्धारण (pricing) रणनीति क्या है, और ग्राहक अनुबंध मूल्य (ACV) कैसे बढ़ता है?",
          "आपका सकल लाभ मार्जिन (gross margin) प्रतिशत क्या है, और मुख्य लागत घटक क्या हैं?"
        ],
        traction_unit_econ: [
          "आज आपके पास कितने सक्रिय मासिक भुगतान करने वाले ग्राहक हैं, और आपका वर्तमान MRR क्या है?",
          "ग्राहक अधिग्रहण लागत (CAC) बनाम ग्राहक जीवनकाल मूल्य (LTV) का आपका अनुपात क्या है?"
        ],
        competition: [
          "आपके शीर्ष दो प्रत्यक्ष प्रतिस्पर्धी कौन हैं, और ग्राहक आपके समाधान को क्यों चुनते हैं?",
          "यदि कोई बड़ा प्रतिस्पर्धी कल आपकी मुख्य विशेषता को कॉपी कर लेता है, तो आप अपने ग्राहकों की रक्षा कैसे करेंगे?"
        ],
        team_ask: [
          "आपकी संस्थापक टीम के पास क्या विशिष्ट अनुभव है जो आपको निष्पादन लाभ देता है?",
          "आप इस दौर में कितनी पूंजी जुटा रहे हैं, और यह किन 18 महीने के लक्ष्यों को वित्तपोषित करेगी?"
        ]
      },
      hinglish: {
        problem_market: [
          "Aapke target customers kis specific pain point ko face kar rahe hain, aur existing products ise solve kyun nahi kar paaye?",
          "Aapka Total Addressable Market (TAM/SAM) kitna bada hai, aur bottom-up numbers kya kehte hain?"
        ],
        solution_product: [
          "Mujhe apne core product workflow ke baare mein bataiye. Wo konsa single feature hai jo users daily run karte hain?",
          "Aapka technological moat kya hai jo kisi competitor ko 3 months mein aapka product copy karne se rokta hai?"
        ],
        business_model: [
          "Aapka monetization model kya hai, aur average contract value (ACV) customers ke saath kaise grow karti hai?",
          "Aapka gross margin percentage kitna hai, aur primary COGS costs kya hain?"
        ],
        traction_unit_econ: [
          "Aaj aapke paas kitne active paying clients hain, aur aapka current Monthly Recurring Revenue (MRR) kitna hai?",
          "Aapka Customer Acquisition Cost (CAC) vs Lifetime Value (LTV) ratio kya hai?"
        ],
        competition: [
          "Aapke top 2 direct competitors kaun hain, aur clients unhe chhod kar aapko kyun choose karte hain?",
          "Agar koi well-funded enterprise kal aapka main feature copy kar le, toh aapka defensive moat kya hoga?"
        ],
        team_ask: [
          "Aapki founding team ka unfair advantage aur past domain experience kya hai?",
          "Aap is round mein kitna capital raise kar rahe hain, aur next 18 months ke key milestones kya hain?"
        ]
      }
    };
  }

  getSavedLanguage() {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('vestra_language');
      if (saved) return this.normalizeLanguageName(saved);
    }
    return 'English';
  }

  normalizeLanguageName(lang) {
    if (!lang) return 'English';
    const l = lang.toLowerCase();
    if (l === 'hi' || l === 'hindi') return 'Hindi';
    if (l === 'hinglish') return 'Hinglish';
    return 'English';
  }

  setApiKey(key) { this.apiKey = key; if (key) localStorage.setItem('vestra_gemini_key', key); }
  setPersona(pId) { this.personaId = pId; this.persona = PERSONAS[pId] || PERSONAS['tough_vc']; }
  setLanguage(lang) {
    this.language = this.normalizeLanguageName(lang);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('vestra_language', lang);
    }
  }

  async generateNextQuestion(history = [], profile = {}) {
    this.turnCount++;

    if (this.turnCount > this.maxTurns) {
      if (this.language === 'Hindi') return "धन्यवाद! मैंने आपकी निवेश तैयारी रिपोर्ट को पूरा करने के लिए सभी छह स्तंभों में पर्याप्त विवरण एकत्र कर लिए हैं।";
      if (this.language === 'Hinglish') return "Thank you! Maine aapki Investment Readiness Report complete karne ke liye sabhi 6 pillars ke details collect kar liye hain.";
      return "Thank you! I have gathered sufficient due-diligence details across all six pillars to complete your Investment Readiness Report.";
    }

    // Personalized Question 1 using 9 Onboarding Fields
    if (this.turnCount === 1) {
      const fName = profile.founderName || 'Founder';
      const cName = profile.name || profile.companyName || profile.startupName || 'your startup';
      const industry = profile.industry || profile.sector || 'your industry';
      const stage = profile.stage || profile.startupStage || 'Seed';
      const model = profile.businessModel || 'B2B';
      const location = profile.location || profile.cityState || 'India';
      const ask = profile.fundingRequired || profile.targetCapital || 'capital';
      const status = profile.fundingStatus || 'Bootstrapped';

      let q1 = `Hello ${fName}! I am ${this.persona.name}. Welcome to VESTRA. I see you are building ${cName}, a ${stage}-stage ${model} ${industry} startup based in ${location}, seeking ${ask} (currently ${status}). What specific pain point are you solving for your target clients?`;
      if (this.language === 'Hindi') {
        q1 = `नमस्ते ${fName}! मैं ${this.persona.name} हूँ। वेस्ट्रा में आपका स्वागत है। मैं देख रहा हूँ कि आप ${cName} बना रहे हैं, जो ${location} में एक ${stage}-stage ${model} ${industry} स्टार्टअप है, जो ${ask} की पूंजी मांग रहा है। आप अपने लक्षित ग्राहकों के लिए किस विशिष्ट समस्या का समाधान कर रहे हैं?`;
      } else if (this.language === 'Hinglish') {
        q1 = `Hello ${fName}! Main ${this.persona.name} hoon. VESTRA mein aapka swagat hai. Main dekh raha hoon ki aap ${cName} bana rahe hain, jo ${location} mein ek ${stage}-stage ${model} ${industry} startup hai, jo ${ask} capital seek kar raha hai. Aap apne target clients ke liye kis specific problem ko solve kar rahe hain?`;
      }

      this.askedQuestions.push(q1);
      return q1;
    }

    const lastMsg = history.length > 0 ? history[history.length - 1].content : '';
    this.extractMetricsAndCheckContradictions(lastMsg);

    // Call Gemini API if Key is present
    if (this.apiKey) {
      try {
        const geminiQ = await this.fetchGeminiQuestion(history, profile);
        if (geminiQ && !this.isDuplicateOrSimilar(geminiQ)) {
          this.askedQuestions.push(geminiQ);
          return geminiQ;
        }
      } catch (err) {
        console.warn("[AdaptiveAiEngine] Gemini API call failed:", err);
      }
    }

    // Dynamic Cross-Questioning & Anti-Repetition Shield
    let selectedQuestion = null;

    if (this.consecutiveFollowUps < 2 && lastMsg.length > 10) {
      selectedQuestion = this.formulateCrossQuestion(lastMsg, history, profile);
    }

    if (!selectedQuestion) {
      this.consecutiveFollowUps = 0;
      selectedQuestion = this.pickNextPillarQuestion(profile);
    }

    if (this.isDuplicateOrSimilar(selectedQuestion)) {
      selectedQuestion = this.pickFallbackQuestion();
    }

    this.askedQuestions.push(selectedQuestion);

    const currentPillar = this.pillars.find(p => p.status !== 'Complete');
    if (currentPillar) {
      currentPillar.questionsAsked++;
      if (currentPillar.questionsAsked >= 2) currentPillar.status = 'Complete';
    }

    return selectedQuestion;
  }

  formulateCrossQuestion(lastMsg, history, profile) {
    const text = lastMsg.toLowerCase();
    const langKey = this.language === 'Hindi' ? 'hi' : this.language === 'Hinglish' ? 'hinglish' : 'en';

    const numMatch = text.match(/(\d[\d,.]*)/);
    if (numMatch && (text.includes('user') || text.includes('customer') || text.includes('उपयोगकर्ता') || text.includes('ग्राहक') || text.includes('client')) && !this.isTopicAsked('paying_conversion')) {
      this.consecutiveFollowUps++;
      const val = numMatch[1];
      if (langKey === 'hi') return `आपने ${val} उपयोगकर्ताओं का उल्लेख किया। उनमें से कितने सक्रिय मासिक भुगतान करने वाले ग्राहक हैं, और आपकी रूपांतरण दर (conversion rate) क्या है?`;
      if (langKey === 'hinglish') return `Aapne ${val} users bataye. Inme se kitne active monthly paying customers hain aur aapka conversion rate kya hai?`;
      return `You mentioned having ${val} users. How many of those are active monthly paying customers, and what is your conversion rate?`;
    }

    const revMatch = text.match(/(\d+[\d,]*\s*(lakh|crore|k|thousand|million|mrr|arr|\$|₹|लाख|करोड़))/i);
    if (revMatch && !this.isTopicAsked('unit_econ')) {
      this.consecutiveFollowUps++;
      if (langKey === 'hi') return `आपके राजस्व (revenue) के संबंध में, प्रत्येक ग्राहक को प्राप्त करने के लिए आपकी ग्राहक अधिग्रहण लागत (CAC) क्या है, और आपकी औसत पेबैक अवधि क्या है?`;
      if (langKey === 'hinglish') return `Aapke revenue ke regarding, har customer ko acquire karne ke liye aapka Customer Acquisition Cost (CAC) kitna hai aur payback period kitna hai?`;
      return `Regarding your revenue, what is your Customer Acquisition Cost (CAC) to acquire each customer, and what is your average payback period in months?`;
    }

    if ((text.includes('no competitor') || text.includes('no competition') || text.includes('कोई प्रतियोगी नहीं')) && !this.isTopicAsked('no_competitor_probe')) {
      this.consecutiveFollowUps++;
      if (langKey === 'hi') return `यदि आपका समाधान आज मौजूद नहीं होता, तो लक्षित ग्राहक वर्तमान में इस समस्या को कैसे हल कर रहे हैं?`;
      if (langKey === 'hinglish') return `Agar aapka solution aaj exist nahi karta, toh target customers abhi is problem ko kaise solve kar rahe hain?`;
      return `If your solution didn't exist today, how are target customers currently solving or working around this problem?`;
    }

    return null;
  }

  pickNextPillarQuestion(profile) {
    let targetIndex = this.pillars.findIndex(p => p.status !== 'Complete');
    if (targetIndex === -1) targetIndex = 0;
    const targetPillar = this.pillars[targetIndex];

    const langKey = this.language === 'Hindi' ? 'hi' : this.language === 'Hinglish' ? 'hinglish' : 'en';
    const bank = this.questionBank[langKey] || this.questionBank['en'];
    const candidates = bank[targetPillar.id] || bank['problem_market'];

    for (const q of candidates) {
      if (!this.isDuplicateOrSimilar(q)) return q;
    }

    return candidates[0];
  }

  pickFallbackQuestion() {
    const langKey = this.language === 'Hindi' ? 'hi' : this.language === 'Hinglish' ? 'hinglish' : 'en';
    const bank = this.questionBank[langKey] || this.questionBank['en'];
    const allBankQuestions = Object.values(bank).flat();

    for (const q of allBankQuestions) {
      if (!this.isDuplicateOrSimilar(q)) return q;
    }

    if (langKey === 'hi') return `मुख्य मील के पत्थर पर विचार करते हुए, कौन से प्रमुख जोखिम आपके स्टार्टअप को 12 महीने के लक्ष्यों को प्राप्त करने से रोक सकते हैं?`;
    if (langKey === 'hinglish') return `Key operational milestones ko dekhte hue, kaun se major risks aapke startup ko 12-month targets achieve karne se rok sakte hain?`;
    return `Looking at key operational milestone #${this.askedQuestions.length + 1}, what major risks could prevent your startup from achieving its 12-month targets?`;
  }

  isDuplicateOrSimilar(newQuestion) {
    if (!newQuestion) return true;
    const normNew = this.normalizeText(newQuestion);
    for (const prevQ of this.askedQuestions) {
      const normPrev = this.normalizeText(prevQ);
      if (normNew === normPrev) return true;
      if (this.calculateJaccardSimilarity(normNew, normPrev) > 0.42) return true;
    }
    return false;
  }

  isTopicAsked(topicKey) {
    const keyMap = { paying_conversion: 'paying customers', unit_econ: 'customer acquisition cost', no_competitor_probe: 'solving or working around' };
    const targetSub = keyMap[topicKey] || topicKey;
    return this.askedQuestions.some(q => q.toLowerCase().includes(targetSub.toLowerCase()));
  }

  normalizeText(text) {
    return text.toLowerCase().replace(/[^\w\s]/gi, '').replace(/\b(a|an|the|is|are|was|were|what|how|why|who|tell|me|about|your|you|our|we)\b/g, '').replace(/\s+/g, ' ').trim();
  }

  calculateJaccardSimilarity(str1, str2) {
    const set1 = new Set(str1.split(' ').filter(w => w.length > 2));
    const set2 = new Set(str2.split(' ').filter(w => w.length > 2));
    if (set1.size === 0 || set2.size === 0) return 0;
    let intersection = 0;
    for (const word of set1) { if (set2.has(word)) intersection++; }
    return intersection / (set1.size + set2.size - intersection);
  }

  extractMetricsAndCheckContradictions(text) {
    const annMatch = text.match(/(₹|\$)?\s*(\d+[\d,]*)\s*(lakh|crore|million|k|लाख|करोड़)?\s*(annual|per year|yearly|annually|वार्षिक)/i);
    const mrrMatch = text.match(/(₹|\$)?\s*(\d+[\d,]*)\s*(lakh|crore|million|k|लाख|करोड़)?\s*(monthly|per month|mrr|मासिक)/i);

    if (annMatch) this.claimedMetrics.annualRevenue = annMatch[2];
    if (mrrMatch) {
      const mrrVal = mrrMatch[2];
      this.claimedMetrics.monthlyRevenue = mrrVal;
      if (this.claimedMetrics.annualRevenue && parseInt(mrrVal) * 12 > parseInt(this.claimedMetrics.annualRevenue) * 1.5) {
        if (this.language === 'Hindi') {
          this.detectedContradictions.push(`पहले आपने ₹${this.claimedMetrics.annualRevenue} के वार्षिक राजस्व का उल्लेख किया था, जबकि ₹${mrrVal} का मासिक राजस्व ~₹${parseInt(mrrVal) * 12} का तात्पर्य देता है। कृपया स्पष्ट करें कि कौन सा आंकड़ा सटीक है?`);
        } else if (this.language === 'Hinglish') {
          this.detectedContradictions.push(`Pehle aapne ₹${this.claimedMetrics.annualRevenue} annual revenue bataya tha, jabki ₹${mrrVal} monthly revenue se ~₹${parseInt(mrrVal) * 12} banta hai. Konsa figure accurate hai?`);
        } else {
          this.detectedContradictions.push(`Earlier you mentioned annual revenue of ₹${this.claimedMetrics.annualRevenue}, while monthly revenue of ₹${mrrVal} implies ~₹${parseInt(mrrVal) * 12}. Could you clarify which figure is accurate?`);
        }
      }
    }
  }

  async fetchGeminiQuestion(history, profile) {
    const prevQList = this.askedQuestions.map((q, idx) => `${idx + 1}. "${q}"`).join('\n');
    const systemPrompt = `You are VESTRA AI acting as ${this.persona.name}. Conduct the interview with Founder ${profile.founderName || 'Founder'} of company ${profile.name || 'Startup'} (${profile.industry || profile.sector || 'Industry'}, ${profile.stage || 'Seed'}, ${profile.location || 'India'}, seeking ${profile.fundingRequired || 'capital'}) STRICTLY in ${this.language} ('English', 'Hindi' in Devanagari, or 'Hinglish' in Roman Hindi). Never switch back to English if Hindi or Hinglish is requested. Never ask any of these previously asked questions:\n${prevQList || 'None'}\nAsk ONLY ONE concise question at a time. Do NOT ask for basic info already provided in onboarding (industry, stage, location, funding required, funding status). Explore deep financials, traction, CAC/LTV, TAM, and unit economics.`;
    const contents = history.map(item => ({ role: item.role === 'investor' ? 'model' : 'user', parts: [{ text: item.content }] }));
    if (contents.length === 0) contents.push({ role: 'user', parts: [{ text: `Hello ${this.persona.name}, I am ${profile.founderName || 'Founder'} pitching ${profile.name || 'Startup'}. Ask your first question in ${this.language}.` }] });

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${this.apiKey}`;
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents, systemInstruction: { parts: [{ text: systemPrompt }] } }) });
    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  }
}
