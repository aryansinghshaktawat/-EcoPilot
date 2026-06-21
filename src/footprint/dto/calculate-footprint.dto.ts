import { IsNumber, Min, Max, IsString, IsIn, IsOptional } from 'class-validator';

export class CalculateFootprintDto {
  @IsNumber()
  @Min(0)
  @Max(1000)
  transport: number;

  @IsNumber()
  @Min(0)
  @Max(5000)
  energy: number;

  @IsString()
  @IsIn(['Vegan', 'Vegetarian', 'Omnivore', 'vegan', 'vegetarian', 'omnivore'], {
    message: 'diet must be Vegan, Vegetarian, or Omnivore',
  })
  diet: string;

  @IsString()
  @IsOptional()
  userId?: string;
}
