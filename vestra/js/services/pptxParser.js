/**
 * VESTRA — Real PPTX & Document Text Extraction Engine
 * Unzips PPTX OOXML packages, extracts text inside <a:t> elements per slide,
 * strips ZIP headers/metadata (PK..., _rels, docProps, [Content_Types].xml),
 * and returns structured slide text array.
 */

export class PptxParser {
  /**
   * Main entry point to extract slides from a PPTX file ArrayBuffer or text.
   * @param {ArrayBuffer|File} fileOrBuffer 
   * @param {string} fileName 
   * @returns {Promise<{error: boolean, slides: Array<{slideNumber: number, text: string}>, message?: string}>}
   */
  static async parsePPTX(fileOrBuffer, fileName = 'Presentation.pptx') {
    try {
      let arrayBuffer;
      if (fileOrBuffer instanceof ArrayBuffer) {
        arrayBuffer = fileOrBuffer;
      } else if (fileOrBuffer && typeof fileOrBuffer.arrayBuffer === 'function') {
        arrayBuffer = await fileOrBuffer.arrayBuffer();
      } else {
        return { error: true, message: "Invalid PPTX file buffer provided." };
      }

      // Load JSZip library dynamically if not loaded globally
      const jszip = await this.getJSZip();
      if (!jszip) {
        // Fallback: Inflate / regex extract <a:t> tags from raw buffer text if JSZip is missing
        return this.parseRawBufferFallback(arrayBuffer);
      }

      const zip = await jszip.loadAsync(arrayBuffer);
      const slideFiles = [];

      // Find all slide XML files (ppt/slides/slide1.xml, slide2.xml...)
      zip.forEach((relativePath, zipEntry) => {
        if (!zipEntry.dir && /^ppt\/slides\/slide\d+\.xml$/i.test(relativePath)) {
          const slideNumMatch = relativePath.match(/slide(\d+)\.xml$/i);
          const slideNum = slideNumMatch ? parseInt(slideNumMatch[1], 10) : 999;
          slideFiles.push({ path: relativePath, num: slideNum, entry: zipEntry });
        }
      });

      if (slideFiles.length === 0) {
        return { error: true, message: "No slide content files found inside the PowerPoint document." };
      }

      // Sort slides numerically (slide1.xml, slide2.xml...)
      slideFiles.sort((a, b) => a.num - b.num);

      const slides = [];
      for (const item of slideFiles) {
        const xmlText = await item.entry.async('text');
        const extractedText = this.extractTextFromSlideXml(xmlText);
        if (extractedText.trim().length > 0) {
          slides.push({
            slideNumber: item.num,
            text: extractedText
          });
        }
      }

      // Extraction Validation Step
      const validation = this.validateExtractedSlides(slides);
      if (!validation.valid) {
        return { error: true, message: validation.message };
      }

      return { error: false, slides };
    } catch (err) {
      console.error("[PptxParser] Extraction failed:", err);
      return { error: true, message: "Unable to extract readable content from this PowerPoint presentation. Please check the file format or paste your slide copy text below." };
    }
  }

  static async getJSZip() {
    if (typeof window !== 'undefined' && window.JSZip) {
      return window.JSZip;
    }
    // Attempt dynamic import if available or load CDN script
    if (typeof window !== 'undefined') {
      return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
        script.onload = () => resolve(window.JSZip || null);
        script.onerror = () => resolve(null);
        document.head.appendChild(script);
      });
    }
    return null;
  }

  /**
   * Parses XML content of a single slide to extract text inside <a:t> elements.
   * Strips all XML tags, metadata, and OOXML schema declarations.
   */
  static extractTextFromSlideXml(xmlText) {
    if (!xmlText) return '';

    // Match all <a:t...>text</a:t> elements
    const matches = [];
    const regex = /<a:t[^>]*>(.*?)<\/a:t>/gi;
    let match;
    while ((match = regex.exec(xmlText)) !== null) {
      if (match[1]) {
        // Decode XML entities like &amp;, &lt;, &gt;
        const decoded = match[1]
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .trim();
        if (decoded) matches.push(decoded);
      }
    }

    if (matches.length > 0) {
      return matches.join(' ');
    }

    // Fallback: strip all tags if <a:t> wasn't explicitly matched
    const stripped = xmlText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    // Exclude schema headers
    if (stripped.includes('schemas.openxmlformats.org')) return '';
    return stripped;
  }

  /**
   * Fallback parser for raw binary buffer text when JSZip is unavailable.
   * Extract <a:t> tags directly from raw string without ZIP header metadata.
   */
  static parseRawBufferFallback(arrayBuffer) {
    const dec = new TextDecoder('utf-8', { fatal: false });
    const rawStr = dec.decode(arrayBuffer);

    // Extract all <a:t> content
    const textPieces = [];
    const regex = /<a:t[^>]*>(.*?)<\/a:t>/gi;
    let match;
    while ((match = regex.exec(rawStr)) !== null) {
      if (match[1] && !match[1].includes('openxmlformats') && !match[1].includes('schemas-microsoft')) {
        const decoded = match[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
        if (decoded && decoded.length > 1) textPieces.push(decoded);
      }
    }

    const fullText = textPieces.join(' ');
    const validation = this.validateExtractedText(fullText);

    if (!validation.valid) {
      return { error: true, message: validation.message };
    }

    // Split into pseudo-slides if multi-paragraph
    const paragraphs = fullText.split(/(?=Slide \d+|Title:|Executive Overview|Problem|Solution|Market|Traction|Financials)/i).filter(p => p.trim().length > 10);
    const slides = (paragraphs.length > 0 ? paragraphs : [fullText]).slice(0, 15).map((txt, idx) => ({
      slideNumber: idx + 1,
      text: txt.trim()
    }));

    return { error: false, slides };
  }

  /**
   * Validation step to prevent raw ZIP headers, OOXML metadata, and unreadable data from passing to AI.
   */
  static validateExtractedSlides(slides) {
    if (!slides || slides.length === 0) {
      return { valid: false, message: "Unable to extract readable slide text from the presentation." };
    }

    let rawMetadataCount = 0;
    for (const slide of slides) {
      const checkResult = this.validateExtractedText(slide.text);
      if (!checkResult.valid) {
        rawMetadataCount++;
      }
    }

    if (rawMetadataCount >= slides.length) {
      return {
        valid: false,
        message: "Unable to extract readable content from this PowerPoint presentation because raw file metadata was detected. Please upload a valid .pptx document or paste your slide copy text below."
      };
    }

    return { valid: true };
  }

  static validateExtractedText(text) {
    if (!text || text.length < 5) {
      return { valid: false, message: "Extracted text is empty or too short." };
    }

    const invalidKeywords = [
      'PK\x03\x04',
      'PK\x05\x06',
      '_rels',
      'docProps',
      '[Content_Types].xml',
      'application/vnd.openxmlformats',
      'presentationml.slide+xml',
      'schemas.openxmlformats.org'
    ];

    for (const kw of invalidKeywords) {
      if (text.includes(kw)) {
        return { valid: false, message: `Raw ZIP metadata string "${kw}" detected in slide content.` };
      }
    }

    return { valid: true };
  }
}
