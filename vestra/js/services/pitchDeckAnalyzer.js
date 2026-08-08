/**
 * VESTRA — Real Content-Specific Pitch Deck Analyzer Engine
 * Unzips PPTX, extracts clean slide text, validates content, and sends actual slide text
 * directly to Google Gemini API (gemini-2.5-flash) for evidence-grounded investor evaluation.
 */

import { PptxParser } from './pptxParser.js';

export class PitchDeckAnalyzer {
  /**
   * Main entry point to analyze pitch deck content using Gemini API or deterministic evidence extraction.
   * @param {Array|string} deckInput 
   * @param {string} fileName 
   * @param {string} apiKey 
   * @returns {Promise<Object>}
   */
  static async analyze(deckInput, fileName = 'PitchDeck.pdf', apiKey = '') {
    let slidesData = [];
    let fullText = '';

    if (Array.isArray(deckInput)) {
      slidesData = deckInput;
      fullText = slidesData.map(s => s.text).join('\n\n');
    } else if (typeof deckInput === 'string') {
      fullText = deckInput.trim();
      slidesData = this.parseSlidesFromText(fullText);
    } else {
      return { error: true, message: "VESTRA could not extract readable content from this presentation." };
    }

    if (!fullText || fullText.length < 15) {
      return { error: true, message: "VESTRA could not extract readable content from this presentation. The uploaded document contains no text." };
    }

    // EXTRACTION VALIDATION STEP (STEP 3)
    const valResult = PptxParser.validateExtractedText(fullText);
    if (!valResult.valid) {
      return {
        error: true,
        message: "VESTRA could not extract readable content from this PowerPoint presentation because raw file metadata headers were detected. Please upload a valid .pptx document or paste your slide copy text below."
      };
    }

    // Check for API key in localStorage or parameter
    const effectiveApiKey = apiKey || (typeof localStorage !== 'undefined' ? localStorage.getItem('vestra_gemini_key') : '') || '';

    if (effectiveApiKey) {
      try {
        const geminiResult = await this.fetchGeminiAnalysis(slidesData, fileName, effectiveApiKey);
        if (geminiResult && !geminiResult.error) {
          return geminiResult;
        }
      } catch (err) {
        console.warn("[PitchDeckAnalyzer] Gemini API analysis failed:", err);
        return {
          error: true,
          message: `AI Analysis Unavailable: ${err.message || 'Gemini API call failed'}. Please check your Gemini API key.`
        };
      }
    }

    // Local deterministic evidence-based analysis when no Gemini key is provided
    return this.analyzeDeterministic(slidesData, fullText, fileName);
  }

  /**
   * Calls Google Gemini API (gemini-2.5-flash) with the EXACT extracted text of each slide.
   */
  static async fetchGeminiAnalysis(slidesData, fileName, apiKey) {
    const slideTextPrompt = slidesData.map(s => `SLIDE ${s.slideNumber}:\n"${s.text}"`).join('\n\n');

    const systemInstruction = `You are VESTRA AI, a senior Venture Capital partner with 20 years of experience evaluating pitch decks.
You are reviewing the actual pitch deck file "${fileName}".

Here is the EXACT extracted slide-by-slide text from the uploaded deck:

${slideTextPrompt}

INSTRUCTIONS:
1. Analyze ONLY the supplied slide text above. Cite exact quotes, names, numbers, and facts in your feedback.
2. Determine the dynamic category of EACH slide based on its content (Company Overview, Problem, Solution, Product, Market Opportunity, Business Model, Traction, Financials, Competition, Go-To-Market, Team, Funding Ask, Use of Funds, Vision).
3. For EVERY slide, provide the extracted text as evidence, strengths, weaknesses, and investor concerns.
4. Identify missing critical slides (Traction, Financials, Funding Ask, Moat) if NOT present in the text.
5. Calculate a fair readiness score out of 100 based strictly on the supplied deck content.

Return ONLY a raw JSON object with NO markdown formatting matching this exact structure:
{
  "overallScore": 82,
  "tier": "Strong Investor Ready 🟢",
  "claims": [{"type": "Revenue", "claim": "₹50 lakh ARR"}],
  "missingInfo": [{"area": "Financials", "severity": "High", "impact": "No burn rate stated"}],
  "contradictions": [{"issue": "Revenue Inconsistency", "details": "ARR mismatch"}],
  "slideAnalysis": [
    {
      "slideNumber": 1,
      "topic": "Company Overview",
      "status": "Strong",
      "type": "success",
      "extractedEvidence": "exact quote from slide 1",
      "feedback": "specific evidence-grounded feedback referencing exact slide facts"
    }
  ]
}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: systemInstruction }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini HTTP ${res.status}: ${errText.substring(0, 100)}`);
    }

    const data = await res.json();
    const jsonStr = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '';
    if (!jsonStr) throw new Error("Empty response from Gemini API");

    const parsed = JSON.parse(jsonStr.replace(/```json/gi, '').replace(/```/g, ''));
    return {
      error: false,
      fileName,
      totalSlides: slidesData.length,
      overallScore: parsed.overallScore || 70,
      tier: parsed.tier || 'Developing Pitch 🟡',
      claims: parsed.claims || [],
      missingInfo: parsed.missingInfo || [],
      contradictions: parsed.contradictions || [],
      slideAnalysis: (parsed.slideAnalysis || []).map((s, idx) => ({
        slideNumber: s.slideNumber || idx + 1,
        topic: s.topic || 'General Overview',
        status: s.status || 'Developing',
        type: s.type || (s.status === 'Strong' ? 'success' : 'warning'),
        extractedEvidence: s.extractedEvidence || slidesData[idx]?.text || 'No text extracted',
        quotedSnippet: s.extractedEvidence || slidesData[idx]?.text || '',
        feedback: s.feedback || 'Evaluated slide text.'
      }))
    };
  }

  /**
   * Deterministic local analysis when Gemini API key is missing.
   * Categorizes dynamically based on actual keywords and cites exact slide evidence.
   */
  static analyzeDeterministic(slidesData, fullText, fileName) {
    const slideAnalysis = slidesData.map((slide, index) => this.analyzeSingleSlide(slide, index + 1));
    const missingInfo = this.detectMissingInformation(fullText, slideAnalysis);
    const claims = this.extractClaims(fullText);
    const contradictions = this.detectContradictions(fullText, claims);
    const scoring = this.calculateDynamicScore(fullText, slideAnalysis, missingInfo, contradictions, claims);

    return {
      error: false,
      fileName,
      totalSlides: slidesData.length,
      overallScore: scoring.overallScore,
      tier: scoring.tier,
      categoryScores: scoring.categoryScores,
      slideAnalysis,
      missingInfo,
      claims,
      contradictions
    };
  }

  static parseSlidesFromText(text) {
    let blocks = text.split(/(?:slide\s*\d+|page\s*\d+|---|===|\n{3,})/i).filter(b => b.trim().length > 10);
    if (blocks.length <= 1) blocks = text.split(/\n\s*\n/).filter(b => b.trim().length > 10);
    if (blocks.length <= 1) {
      const chunkSize = 350; blocks = [];
      for (let i = 0; i < text.length; i += chunkSize) blocks.push(text.substring(i, i + chunkSize));
    }
    return blocks.slice(0, 15).map((blockText, idx) => ({
      slideNumber: idx + 1,
      text: blockText.trim()
    }));
  }

  static analyzeSingleSlide(slide, defaultNum) {
    const slideNum = slide.slideNumber || defaultNum;
    const content = (slide.text || '').trim();
    const lower = content.toLowerCase();

    let topic = 'Company Overview';
    let status = 'Needs Improvement';
    let type = 'warning';

    const keywordsMap = {
      'Traction & Revenue': ['traction', 'users', 'customers', 'growth', 'retention', 'revenue', 'mrr', 'arr', 'paid', 'clients', 'crore arr'],
      'Funding Ask & Use of Funds': ['raise', 'raising', 'ask', 'funding', 'use of funds', 'capital', 'seeking', 'investment', 'crore funding'],
      'Problem & Pain Point': ['problem', 'pain', 'challenge', 'issue', 'struggle', 'frustration', 'inefficiency', 'loss', 'bottleneck'],
      'Solution & Product': ['solution', 'product', 'platform', 'app', 'software', 'technology', 'system', 'deliver', 'banana'],
      'Market Opportunity (TAM)': ['market', 'tam', 'sam', 'som', 'billion', 'million', 'industry', 'market size'],
      'Business Model & Pricing': ['business model', 'pricing', 'monetization', 'subscription', 'fee', 'saas pricing'],
      'Competition & Differentiation': ['competitor', 'competition', 'moat', 'advantage', 'versus', 'differentiation'],
      'Founding Team Credentials': ['team', 'founder', 'co-founder', 'cto', 'ceo', 'experience', 'background']
    };

    for (const [topName, kwList] of Object.entries(keywordsMap)) {
      if (kwList.some(kw => lower.includes(kw))) {
        topic = topName;
        break;
      }
    }

    const numbers = content.match(/(\$|₹)?\s*\d+[\d,.]*\s*(lakh|crore|million|billion|k|mrr|arr|users|customers|%|x)?/gi) || [];
    const extractedEvidence = content.substring(0, 180).replace(/\s+/g, ' ') + (content.length > 180 ? '...' : '');

    let feedback = `Evaluated slide text: "${extractedEvidence}".`;
    if (topic === 'Traction & Revenue') {
      status = 'Strong'; type = 'success';
      feedback = `Slide ${slideNum} presents traction metrics ("${extractedEvidence}"). Demonstrates customer activity.`;
    } else if (topic === 'Funding Ask & Use of Funds') {
      status = 'Strong'; type = 'success';
      feedback = `Slide ${slideNum} defines capital request ("${extractedEvidence}"). Specify allocation timelines across R&D and hiring.`;
    } else if (topic === 'Problem & Pain Point') {
      feedback = `Slide ${slideNum} details problem scope ("${extractedEvidence}"). Add quantitative cost metric.`;
    }

    return {
      slideNumber: slideNum,
      topic,
      status,
      type,
      extractedEvidence,
      quotedSnippet: extractedEvidence,
      feedback,
      numbersExtracted: numbers.slice(0, 4)
    };
  }

  static detectMissingInformation(text, slideAnalysis) {
    const lower = text.toLowerCase();
    const missing = [];
    const topicsFound = new Set(slideAnalysis.map(s => s.topic));

    if (!topicsFound.has('Traction & Revenue') && !lower.includes('mrr') && !lower.includes('arr') && !lower.includes('users')) {
      missing.push({ area: 'Traction & Customer Proof', severity: 'High', impact: 'Financial & customer traction metrics are not provided in the submitted deck.' });
    }
    if (!topicsFound.has('Funding Ask & Use of Funds') && !lower.includes('raising') && !lower.includes('capital ask')) {
      missing.push({ area: 'Funding Ask & Capital Allocation', severity: 'Critical', impact: 'The funding amount and use of funds are not stated in the deck.' });
    }
    return missing;
  }

  static extractClaims(text) {
    const claims = [];
    const userMatch = text.match(/(\d[\d,.]*)\s*(users|customers|clients|subscribers|beta users)/gi);
    if (userMatch) claims.push({ type: 'Users/Traction', claim: userMatch[0] });
    const revMatch = text.match(/(₹|\$)?\s*(\d[\d,.]*)\s*(lakh|crore|million|k)?\s*(mrr|arr|revenue)/gi);
    if (revMatch) claims.push({ type: 'Revenue', claim: revMatch[0] });
    const askMatch = text.match(/(raising|raise|ask|seeking)\s*(₹|\$)?\s*(\d[\d,.]*)\s*(lakh|crore|million|k|usd|inr)?/gi);
    if (askMatch) claims.push({ type: 'Funding Ask', claim: askMatch[0] });
    return claims;
  }

  static detectContradictions(text, claims) {
    const contradictions = [];
    const lower = text.toLowerCase();
    if (lower.includes('no competitor') || lower.includes('no competition')) {
      contradictions.push({ issue: 'Unrealistic Market Claim', details: 'Deck claims "no competition". Investors view this as a red flag.' });
    }
    return contradictions;
  }

  static calculateDynamicScore(text, slideAnalysis, missingInfo, contradictions, claims) {
    let score = 50;
    const topics = new Set(slideAnalysis.map(s => s.topic));
    score += topics.size * 5;
    if (claims.length >= 2) score += 10;
    score -= missingInfo.length * 12;
    score -= contradictions.length * 10;
    const overallScore = Math.max(25, Math.min(96, Math.round(score)));

    let tier = 'Needs Heavy Preparation 🔴';
    if (overallScore >= 80) tier = 'Strong Investor Ready 🟢';
    else if (overallScore >= 65) tier = 'Developing Pitch 🟡';

    return { overallScore, tier };
  }
}
