import { Logger, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { ProxyAwareThrottlerGuard } from './common/proxy-aware-throttler.guard';
import { CurriculumModule } from './curriculum/curriculum.module';
import { HealthController } from './health/health.controller';
import { ProgressModule } from './progress/progress.module';

// Accounts + progress need MongoDB and a JWT secret. Without them the API still serves
// health + curriculum, and the UI keeps learners in guest mode (progress in the browser).
const accountsEnabled = Boolean(process.env.MONGODB_URI && process.env.JWT_SECRET);
if (!accountsEnabled) {
  Logger.warn('MONGODB_URI or JWT_SECRET not set — accounts and progress sync are disabled', 'AppModule');
}

const accountModules = accountsEnabled
  ? [MongooseModule.forRoot(process.env.MONGODB_URI as string), AuthModule, ProgressModule]
  : [];

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    ...accountModules,
    CurriculumModule,
  ],
  controllers: [HealthController],
  providers: [{ provide: APP_GUARD, useClass: ProxyAwareThrottlerGuard }],
})
export class AppModule {}
