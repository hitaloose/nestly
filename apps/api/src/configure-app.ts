import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DomainErrorFilter } from './shared/presentation/domain-error.filter';

export const API_PREFIX = 'api';

export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix(API_PREFIX);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new DomainErrorFilter());
  app.enableShutdownHooks();
}
