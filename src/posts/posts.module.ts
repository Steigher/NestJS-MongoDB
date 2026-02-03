import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Post, PostSchema } from '../schemas/post.schema';
import { PostsService } from './posts.service';
import { PostsController } from './posts.controller';

@Module({
    imports: [
        MongooseModule.forFeature([
            {
                name: Post.name,
                schema: PostSchema,
            },
        ]),
    ],
    controllers: [PostsController],
    providers: [PostsService],
    exports: [PostsService], // Export service so it can be used in other modules if needed
})
export class PostsModule {}
