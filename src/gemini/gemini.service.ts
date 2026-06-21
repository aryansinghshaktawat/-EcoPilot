import { Injectable, Logger } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class GeminiService {
  private readonly logger = new Logger(GeminiService.name);
  private ai: GoogleGenerativeAI;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY || '';
    this.ai = new GoogleGenerativeAI(apiKey);
  }

  async generateReductionTips(transport: number, energy: number, diet: string): Promise<string[]> {
    try {
      const model = this.ai.getGenerativeModel({ model: 'gemini-2.5-flash' });
      const prompt = `You are a carbon footprint assistant. Based on ${transport}km driving, ${energy}kWh energy, and a ${diet} diet, return EXACTLY 3 short, actionable reduction tips. Output MUST be a raw JSON array of strings. Do not use markdown backticks, formatting, or conversational text. Only valid JSON.`;
      
      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();
      
      // Clean up markdown formatting if any is returned despite prompt instructions
      const cleanedJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
      
      return JSON.parse(cleanedJson) as string[];
    } catch (error) {
      this.logger.error('Error generating reduction tips from Gemini:', error);
      // Return fallback tips on error
      return [
        'Reduce private vehicle use and opt for public transit or cycling.',
        'Improve home energy efficiency by upgrading to LED bulbs and energy-star appliances.',
        'Incorporate more plant-based meals into your weekly diet to lower emissions.'
      ];
    }
  }
}
