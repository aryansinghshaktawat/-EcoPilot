import { Module } from '@nestjs/common';
import { join } from 'path';
import { existsSync } from 'fs';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ThrottlerGuard, ThrottlerModule, seconds } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { CacheModule } from '@nestjs/cache-manager';
import { FirebaseModule } from './firebase/firebase.module';
import { GeminiModule } from './gemini/gemini.module';
import { FootprintModule } from './footprint/footprint.module';

// Robust path resolution for both local and Docker container environments
const localPublicPath = join(__dirname, '..', 'public');
const dockerPublicPath = join(process.cwd(), 'public');
const rootPath = existsSync(dockerPublicPath) ? dockerPublicPath : localPublicPath;

/**
 * The main application module (AppModule) responsible for coordinating
 * global providers, modules, static file serving, rate-limiting, and caching filters.
 */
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
    CacheModule.register({
      ttl: 60000, // 60 seconds
      max: 100, // maximum items in cache
    }),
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
