/**
 * VESTRA — Language-Aware Voice Speech Engine (STT & TTS)
 * Supports language-aware speech recognition (hi-IN, en-US, en-IN) and TTS voice selection.
 */

export class VoiceEngine {
  constructor() {
    const SpeechRec = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
    this.recognition = SpeechRec ? new SpeechRec() : null;
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    this.currentLanguage = 'en';
  }

  setLanguage(langCode) {
    this.currentLanguage = langCode || 'en';
    if (this.recognition) {
      if (langCode === 'hi' || langCode === 'Hindi') {
        this.recognition.lang = 'hi-IN';
      } else if (langCode === 'hinglish' || langCode === 'Hinglish') {
        this.recognition.lang = 'hi-IN';
      } else {
        this.recognition.lang = 'en-US';
      }
    }
  }

  startListening(onInterim, onFinal, onError) {
    if (!this.recognition) return;
    this.recognition.onresult = (e) => {
      let interim = '';
      let final = '';
      for (let i = e.resultIndex; i < e.results.length; ++i) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript;
        else interim += e.results[i][0].transcript;
      }
      if (interim && onInterim) onInterim(interim);
      if (final && onFinal) onFinal(final);
    };
    this.recognition.onerror = (err) => { if (onError) onError(err); };
    try { this.recognition.start(); } catch (e) {}
  }

  stopListening() {
    if (this.recognition) try { this.recognition.stop(); } catch (e) {}
  }

  speak(text, persona, onEnd) {
    if (!this.synth) { if (onEnd) onEnd(); return; }
    this.synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = persona?.id === 'rapid_fire' ? 1.15 : 0.98;
    utter.pitch = persona?.id === 'tough_vc' ? 0.9 : 1.05;

    // Search for language matching voice
    if (this.synth.getVoices) {
      const voices = this.synth.getVoices();
      const targetLang = (this.currentLanguage === 'hi' || this.currentLanguage === 'Hindi' || this.currentLanguage === 'hinglish' || this.currentLanguage === 'Hinglish') ? 'hi' : 'en';

      const matchedVoice = voices.find(v => v.lang.toLowerCase().includes(targetLang) || v.name.toLowerCase().includes(targetLang));
      if (matchedVoice) {
        utter.voice = matchedVoice;
      }
    }

    utter.onend = () => { if (onEnd) onEnd(); };
    utter.onerror = () => { if (onEnd) onEnd(); };
    this.synth.speak(utter);
  }
}
