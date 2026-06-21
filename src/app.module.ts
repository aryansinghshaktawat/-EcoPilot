import { Module } from '@nestjs/common';
import { join } from 'path';
import { existsSync } from 'fs';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ThrottlerGuard, ThrottlerModule, seconds } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { FirebaseModule } from './firebase/firebase.module';
import { GeminiModule } from './gemini/gemini.module';
import { FootprintModule } from './footprint/footprint.module';

// Robust path resolution for both local and Docker container environments
const localPublicPath = join(__dirname, '..', 'public');
const dockerPublicPath = join(process.cwd(), 'public');
const rootPath = existsSync(dockerPublicPath) ? dockerPublicPath : localPublicPath;

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: rootPath,
      serveRoot: '/',
    }),
    ThrottlerModule.forRoot([{
      ttl: seconds(60),
      limit: 10,
    }]),
    FirebaseModule,
    GeminiModule,
    FootprintModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
