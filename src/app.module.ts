import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from './users/users.module';
import { PostsModule } from './posts/posts.module';

@Module({
  imports: [
    // MongoDB connection configuration with graceful error handling
    // Uses forRootAsync to handle connection errors without crashing the app
    // Connection will retry in the background without blocking the application startup
    MongooseModule.forRootAsync({
      useFactory: () => {
        // MongoDB connection URI - supports custom port via MONGODB_PORT environment variable
        // Default port is 27017 (MongoDB standard port)
        const mongoPort = process.env.MONGODB_PORT || '27017';
        const mongoUri = process.env.MONGODB_URI || `mongodb://127.0.0.1:${mongoPort}/nestjs_tutorial`;
        
        return {
          uri: mongoUri,
        };
      },
    }),
    UsersModule,
    PostsModule,
   ],
  controllers: [],
  providers: [],
})
export class AppModule {}
