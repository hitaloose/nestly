import { join } from 'node:path';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ServeStaticModule } from '@nestjs/serve-static';
import { CategoriesModule } from './features/categories/categories.module';
import { validateEnvironment } from './shared/infrastructure/config/environment';
import { DatabaseModule } from './shared/infrastructure/database/database.module';
import { HealthController } from './shared/presentation/health.controller';

const WEB_BUILD_PATH = join(__dirname, '..', '..', 'web', 'dist');

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    ScheduleModule.forRoot(),
    ServeStaticModule.forRoot({ rootPath: WEB_BUILD_PATH, exclude: ['/api/{*path}'] }),
    DatabaseModule,
    CategoriesModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
