import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Service to interface with Google Generative AI (Gemini)
 * for providing domain-aligned carbon footprint reduction tips.
 */
@Injectable()
export class GeminiService {
  private readonly logger: Logger = new Logger(GeminiService.name);
  private ai: GoogleGenerativeAI;

  /**
   * Initializes the GoogleGenerativeAI SDK using the GEMINI_API_KEY environment variable.
   */
  constructor() {
    const apiKey: string = process.env.GEMINI_API_KEY || '';
    this.ai = new GoogleGenerativeAI(apiKey);
  }

  /**
   * Invokes the gemini-2.5-flash model to generate 3 actionable, domain-specific carbon footprint
   * reduction recommendations referencing standard sustainability frameworks or exact CO2e reductions.
   *
   * @param {number} transport - Daily driving distance in kilometers.
   * @param {number} energy - Monthly home energy usage in kWh.
   * @param {string} diet - Primary diet classification.
   * @returns {Promise<string[]>} List of exactly 3 reduction recommendations.
   */
  async generateReductionTips(
    transport: number,
    energy: number,
    diet: string,
  ): Promise<string[]> {
    try {
      const model = this.ai.getGenerativeModel({ model: 'gemini-2.5-flash' });
      const prompt = `You are a carbon footprint assistant. Based on ${transport}km driving, ${energy}kWh energy, and a ${diet} diet, return EXACTLY 3 short, actionable reduction tips. Recommendations MUST explicitly reference standard sustainability frameworks or exact CO2e (carbon dioxide equivalent) reduction estimates. Output MUST be a raw JSON array of strings. Do not use markdown backticks, formatting, or conversational text. Only valid JSON.`;

      const result = await model.generateContent(prompt);
      const text: string = result.response.text().trim();

      // Clean up markdown formatting if any is returned despite prompt instructions
      const cleanedJson: string = text
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();

      return JSON.parse(cleanedJson) as string[];
    } catch (error) {
      this.logger.error('Error generating reduction tips from Gemini:', error);
      // Return fallback tips on error
      return [
        'Reduce private vehicle use and opt for public transit or cycling.',
        'Improve home energy efficiency by upgrading to LED bulbs and energy-star appliances.',
        'Incorporate more plant-based meals into your weekly diet to lower emissions.',
      ];
    }
  }
}
