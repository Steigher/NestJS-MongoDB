import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, BadRequestException } from '@nestjs/common';

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule, {
      // Abort connection attempts if they take too long
      abortOnError: false, // Don't abort on errors, let the app continue
    });
    
    // Enable ValidationPipe globally to validate DTOs automatically
    // This ensures that all incoming requests are validated against DTO decorators
    // (like @IsString(), @IsNotEmpty(), @IsUrl()) defined in CreateUserDto
    // If validation fails, it returns a 400 Bad Request error with validation details
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true, // Strip properties that don't have decorators
      forbidNonWhitelisted: true, // Throw error if non-whitelisted properties are sent
      transform: true, // Automatically transform payloads to DTO instances
      exceptionFactory: (errors) => {
        // Return detailed validation error messages
        const messages = errors.map(error => {
          const constraints = error.constraints || {};
          return Object.values(constraints).join(', ');
        });
        return new BadRequestException({
          message: 'Validation failed',
          errors: messages,
        });
      },
    }));
    
    const port = process.env.PORT ?? 3000;
    await app.listen(port);
    
    console.log(`🚀 Application is running on: http://localhost:${port}`);
    console.log(`⚠️  Note: MongoDB connection may still be retrying in the background`);
    console.log(`💡 To start MongoDB: brew services start mongodb-community`);
  } catch (error) {
    console.error('❌ Error starting the application:', error);
    // Don't crash - log the error and exit gracefully
    process.exit(1);
  }
}
bootstrap();
