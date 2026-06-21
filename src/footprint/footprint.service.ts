import { Injectable, Logger } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { GeminiService } from '../gemini/gemini.service';

@Injectable()
export class FootprintService {
  private readonly logger = new Logger(FootprintService.name);

  constructor(
    private readonly firebaseService: FirebaseService,
    private readonly geminiService: GeminiService,
  ) {}

  async calculateAndLog(transport: number, energy: number, diet: string, userId?: string) {
    // Diet factor daily estimates scaled for 30 days:
    // vegan: ~1.5 kg CO2e/day * 30 = 45
    // vegetarian: ~2.5 kg CO2e/day * 30 = 75
    // omnivore: ~5.0 kg CO2e/day * 30 = 150
    // default/other: 120
    let dietFactor = 120;
    const normalizedDiet = diet.toLowerCase().trim();
    if (normalizedDiet === 'vegan') {
      dietFactor = 45;
    } else if (normalizedDiet === 'vegetarian') {
      dietFactor = 75;
    } else if (normalizedDiet === 'omnivore') {
      dietFactor = 150;
    }

    const score = transport * 0.21 * 30 + energy * 0.5 + dietFactor;

    // Get reduction tips from Gemini
    const tips = await this.geminiService.generateReductionTips(transport, energy, diet);

    const payload = {
      score,
      inputs: { transport, energy, diet },
      tips,
      userId: userId || 'anonymous',
      timestamp: new Date().toISOString(),
    };

    // Save to Firestore
    try {
      const db = this.firebaseService.getFirestore();
      await db.collection('carbon_logs').add(payload);
      this.logger.log('Successfully saved footprint calculation to Firestore.');
    } catch (error) {
      this.logger.error('Failed to write calculation to Firestore:', error);
    }

    return {
      score,
      tips,
    };
  }
}
