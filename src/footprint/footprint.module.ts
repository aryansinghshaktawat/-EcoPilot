import { Module } from '@nestjs/common';
import { FootprintController } from './footprint.controller';
import { FootprintService } from './footprint.service';
import { FirebaseModule } from '../firebase/firebase.module';
import { GeminiModule } from '../gemini/gemini.module';

@Module({
  imports: [FirebaseModule, GeminiModule],
  controllers: [FootprintController],
  providers: [FootprintService],
})
export class FootprintModule {}
