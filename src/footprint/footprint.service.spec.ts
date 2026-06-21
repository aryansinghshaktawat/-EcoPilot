import { Test, TestingModule } from '@nestjs/testing';
import { FootprintService } from './footprint.service';
import { FirebaseService } from '../firebase/firebase.service';
import { GeminiService } from '../gemini/gemini.service';

describe('FootprintService', () => {
  let service: FootprintService;
  let firebaseService: jest.Mocked<FirebaseService>;
  let geminiService: jest.Mocked<GeminiService>;

  const mockFirestore = {
    collection: jest.fn().mockReturnThis(),
    add: jest.fn().mockResolvedValue({ id: 'mock-doc-id' }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FootprintService,
        {
          provide: FirebaseService,
          useValue: {
            getFirestore: jest.fn().mockReturnValue(mockFirestore),
          },
        },
        {
          provide: GeminiService,
          useValue: {
            generateReductionTips: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<FootprintService>(FootprintService);
    firebaseService = module.get(FirebaseService) as jest.Mocked<FirebaseService>;
    geminiService = module.get(GeminiService) as jest.Mocked<GeminiService>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should correctly calculate the footprint math based on standard inputs', async () => {
    geminiService.generateReductionTips.mockResolvedValue(['Tip 1', 'Tip 2', 'Tip 3']);

    // Vegan: factor 45
    // transport = 100, energy = 200, diet = 'vegan'
    // Math: 100 * 0.21 * 30 (630) + 200 * 0.5 (100) + 45 = 775
    const veganResult = await service.calculateAndLog(100, 200, 'vegan');
    expect(veganResult.score).toBe(775);

    // Vegetarian: factor 75
    // transport = 50, energy = 100, diet = 'vegetarian'
    // Math: 50 * 0.21 * 30 (315) + 100 * 0.5 (50) + 75 = 440
    const vegetarianResult = await service.calculateAndLog(50, 100, 'vegetarian');
    expect(vegetarianResult.score).toBe(440);

    // Omnivore: factor 150
    // transport = 10, energy = 50, diet = 'omnivore'
    // Math: 10 * 0.21 * 30 (63) + 50 * 0.5 (25) + 150 = 238
    const omnivoreResult = await service.calculateAndLog(10, 50, 'omnivore');
    expect(omnivoreResult.score).toBe(238);

    // Other/Default: factor 120
    const otherResult = await service.calculateAndLog(0, 0, 'unknown');
    expect(otherResult.score).toBe(120);
  });

  it('should successfully call the Gemini service and Firebase service', async () => {
    const mockTips = ['Use public transit', 'Unplug electronics', 'Eat vegetarian'];
    geminiService.generateReductionTips.mockResolvedValue(mockTips);

    const result = await service.calculateAndLog(100, 200, 'vegan', 'test-user');

    expect(geminiService.generateReductionTips).toHaveBeenCalledWith(100, 200, 'vegan');
    expect(firebaseService.getFirestore).toHaveBeenCalled();
    expect(mockFirestore.collection).toHaveBeenCalledWith('carbon_logs');
    expect(mockFirestore.add).toHaveBeenCalledWith(
      expect.objectContaining({
        score: 775,
        inputs: { transport: 100, energy: 200, diet: 'vegan' },
        tips: mockTips,
        userId: 'test-user',
        timestamp: expect.any(String),
      }),
    );
    expect(result.tips).toEqual(mockTips);
  });

  it('should handle and throw appropriate errors if the Gemini API fails', async () => {
    const mockError = new Error('Gemini API Failure');
    geminiService.generateReductionTips.mockRejectedValue(mockError);

    await expect(service.calculateAndLog(100, 200, 'vegan')).rejects.toThrow('Gemini API Failure');
  });
});
