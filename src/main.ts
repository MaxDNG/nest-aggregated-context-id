import { ContextIdFactory, ModuleRef, NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AggregateByTenantContextIdStrategy } from './aggregate-strategy';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);

  const moduleRef = app.get(ModuleRef);

  ContextIdFactory.apply(new AggregateByTenantContextIdStrategy(moduleRef));
}

bootstrap();
