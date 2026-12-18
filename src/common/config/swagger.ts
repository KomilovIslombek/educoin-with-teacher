import { DocumentBuilder } from '@nestjs/swagger';

// Swagger configuration
export const config = new DocumentBuilder()
  .addBearerAuth()
  .addTag('N6 EduCoin project')
  .build();
