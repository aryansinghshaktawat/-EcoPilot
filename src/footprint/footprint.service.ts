import { Injectable, Logger } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { GeminiService } from '../gemini/gemini.service';

/**
 * Service mapping the computation of carbon scores, invocation of AI recommendations,
 * and persistence of footprint records in Firebase Firestore.
 */
@Injectable()
export class FootprintService {
  private readonly logger: Logger = new Logger(FootprintService.name);

  /**
   * Initializes dependencies required for calculation processing and logging.
   *
   * @param {FirebaseService} firebaseService - Reference to the Firestore db adapter.
   * @param {GeminiService} geminiService - Reference to the Google Gen AI client.
   */
  constructor(
    private readonly firebaseService: FirebaseService,
    private readonly geminiService: GeminiService,
  ) {}

  /**
   * Computes the carbon score based on inputs, requests tips from Gemini, logs
   * the outcome to Firestore, and returns the score and recommendations.
   *
   * @param {number} transport - Daily driving distance in kilometers.
   * @param {number} energy - Monthly home energy usage in kWh.
   * @param {string} diet - Primary diet classification.
   * @param {string} [userId] - Optional identifier of the logged-in user.
   * @returns {Promise<{ score: number; tips: string[] }>} Calculations score and list of 3 tips.
   */
  async calculateAndLog(
    transport: number,
    energy: number,
    diet: string,
    userId?: string,
  ): Promise<{ score: number; tips: string[] }> {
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
