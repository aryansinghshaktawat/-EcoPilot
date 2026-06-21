import { Test, TestingModule } from '@nestjs/testing';
import { GeminiService } from './gemini.service';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Mock the Google Generative AI SDK at the module level
const mockGenerateContent = jest.fn();
const mockGetGenerativeModel = jest.fn().mockReturnValue({
  generateContent: mockGenerateContent,
});

jest.mock('@google/generative-ai', () => {
  return {
    GoogleGenerativeAI: jest.fn().mockImplementation(() => {
      return {
        getGenerativeModel: mockGetGenerativeModel,
      };
    }),
  };
});

describe('GeminiService', () => {
  let service: GeminiService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GeminiService],
    }).compile();

    service = module.get<GeminiService>(GeminiService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should format the prompt correctly and parse the JSON response accurately', async () => {
    // Mock the generative model response
    mockGenerateContent.mockResolvedValue({
      response: {
        text: () => '["Walk more", "Use LED bulbs", "Eat plant-based"]',
      },
    });

    const tips = await service.generateReductionTips(100, 200, 'vegan');

    // Verify prompt formats driving, energy, and diet correctly
    expect(mockGetGenerativeModel).toHaveBeenCalledWith({ model: 'gemini-2.5-flash' });
    expect(mockGenerateContent).toHaveBeenCalledWith(
      expect.stringContaining('100km driving'),
    );
    expect(mockGenerateContent).toHaveBeenCalledWith(
      expect.stringContaining('200kWh energy'),
    );
    expect(mockGenerateContent).toHaveBeenCalledWith(
      expect.stringContaining('vegan diet'),
    );

    // Verify response was parsed accurately
    expect(tips).toEqual(['Walk more', 'Use LED bulbs', 'Eat plant-based']);
  });

  it('should return fallback tips if generative model call fails', async () => {
    mockGenerateContent.mockRejectedValue(new Error('SDK Error'));

    const tips = await service.generateReductionTips(100, 200, 'vegan');

    // Expect fallback array of strings instead of throwing
    expect(tips).toEqual([
      'Reduce private vehicle use and opt for public transit or cycling.',
      'Improve home energy efficiency by upgrading to LED bulbs and energy-star appliances.',
      'Incorporate more plant-based meals into your weekly diet to lower emissions.',
    ]);
  });
});
