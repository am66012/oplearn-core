import { Controller, Get } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import type { Connection } from 'mongoose';
import { Optional } from '@nestjs/common';

@Controller('health')
export class HealthController {
  constructor(@Optional() @InjectConnection() private readonly db?: Connection) {}

  /** `accounts` tells the UI whether to offer sign-in. */
  @Get()
  check() {
    const dbState = this.db ? (['disconnected', 'connected', 'connecting', 'disconnecting'][this.db.readyState] ?? 'unknown') : 'disabled';
    return {
      status: 'ok',
      service: 'amj-core',
      db: dbState,
      accounts: dbState === 'connected',
      time: new Date().toISOString(),
    };
  }
}
