import { Module } from '@nestjs/common';
import { join } from 'path';
import { ServeStaticModule } from '@nestjs/serve-static';
import { FirebaseModule } from './firebase/firebase.module';
import { GeminiModule } from './gemini/gemini.module';
import { FootprintModule } from './footprint/footprint.module';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
    }),
    FirebaseModule,
    GeminiModule,
    FootprintModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
