import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis;
  // ioredis retries every few hundred ms and emits 'error' on each attempt;
  // log only the first failure of an outage instead of flooding the terminal.
  private errorLogged = false;

  constructor(configService: ConfigService) {
    const url = configService.getOrThrow<string>('REDIS_URL');
    this.client = new Redis(url);

    this.client.on('ready', () => {
      this.errorLogged = false;
      this.logger.log('Connected to Redis');
    });

    this.client.on('error', (err: NodeJS.ErrnoException) => {
      if (this.errorLogged) return;
      this.errorLogged = true;
      this.logger.error(
        `Cannot reach Redis at ${new URL(url).host} (${err.code ?? err.message}). ` +
          'Is WSL running? Redis starts with it: open a terminal and run `wsl`, keep it open.',
      );
    });
  }

  async onModuleDestroy() {
    await this.client.quit();
  }

  async set(key: string, value: string | number, ttlSeconds: number) {
    await this.client.set(key, value, 'EX', ttlSeconds);
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async del(key: string) {
    await this.client.del(key);
  }
}
