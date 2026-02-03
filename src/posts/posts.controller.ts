import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    HttpCode,
    HttpStatus,
    NotFoundException,
    BadRequestException,
    Query,
    Put,
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dtos/createpost.dto';
import { UpdatePostDto } from './dtos/updatepost.dto';
import { Types } from 'mongoose';

/**
 * PostsController handles HTTP requests for post operations
 * All routes are prefixed with /posts
 */
@Controller('posts')
export class PostsController {
    constructor(private readonly postsService: PostsService) {}

    /**
     * POST /posts
     * Creates a new post
     */
    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(@Body() createPostDto: CreatePostDto) {
        try {
            // Validate author ID format
            if (!Types.ObjectId.isValid(createPostDto.author)) {
                throw new BadRequestException(`Invalid author ID format: ${createPostDto.author}. MongoDB ObjectId must be 24 hexadecimal characters.`);
            }

            const post = await this.postsService.create(createPostDto);
            
            // Transform response to exclude __v
            const { __v, ...postResponse } = post.toObject();
            return postResponse;
        } catch (error: any) {
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException({
                message: 'Failed to create post',
                reason: error.message || 'Unknown error occurred',
            });
        }
    }

    /**
     * GET /posts
     * Retrieves all posts, optionally filtered by author
     */
    @Get()
    async findAll(@Query('author') authorId?: string) {
        try {
            let posts;
            
            // If author query parameter is provided, filter by author
            if (authorId) {
                if (!Types.ObjectId.isValid(authorId)) {
                    throw new BadRequestException(`Invalid author ID format: ${authorId}. MongoDB ObjectId must be 24 hexadecimal characters.`);
                }
                posts = await this.postsService.findByAuthor(authorId);
            } else {
                posts = await this.postsService.findAll();
            }

            // Transform response to exclude __v from all posts
            return posts.map(post => {
                const { __v, ...postResponse } = post.toObject();
                return postResponse;
            });
        } catch (error: any) {
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException({
                message: 'Failed to retrieve posts',
                reason: error.message || 'Unknown error occurred',
            });
        }
    }

    /**
     * GET /posts/:id
     * Retrieves a single post by ID
     */
    @Get(':id')
    async findOne(@Param('id') id: string) {
        try {
            // Validate that the ID is a valid MongoDB ObjectId
            if (!Types.ObjectId.isValid(id)) {
                throw new BadRequestException(`Invalid post ID format: ${id}. MongoDB ObjectId must be 24 hexadecimal characters.`);
            }

            const result = await this.postsService.findOne(id);

            // Check if service returned an error
            if ('error' in result) {
                throw new NotFoundException(result.message);
            }

            // Transform response to exclude __v
            const { __v, ...postResponse } = result.toObject();
            return postResponse;
        } catch (error: any) {
            if (error instanceof NotFoundException || error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException({
                message: 'Failed to retrieve post',
                reason: error.message || 'Unknown error occurred',
            });
        }
    }

    /**
     * PUT /posts/:id
     * Updates an existing post
     */
    @Put(':id')
    async update(
        @Param('id') id: string,
        @Body() updatePostDto: UpdatePostDto,
    ) {
        try {
            // Validate that the ID is a valid MongoDB ObjectId
            if (!Types.ObjectId.isValid(id)) {
                throw new BadRequestException(`Invalid post ID format: ${id}. MongoDB ObjectId must be 24 hexadecimal characters.`);
            }

            // Validate author ID if provided in update
            if (updatePostDto.author && !Types.ObjectId.isValid(updatePostDto.author)) {
                throw new BadRequestException(`Invalid author ID format: ${updatePostDto.author}. MongoDB ObjectId must be 24 hexadecimal characters.`);
            }

            const result = await this.postsService.update(id, updatePostDto);

            // Check if service returned an error
            if ('error' in result) {
                if (result.error === 'NOT_FOUND') {
                    throw new NotFoundException(result.message);
                }
                throw new BadRequestException(result.message);
            }

            // Transform response to exclude __v
            const { __v, ...postResponse } = result.toObject();
            return postResponse;
        } catch (error: any) {
            if (error instanceof NotFoundException || error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException({
                message: 'Failed to update post',
                reason: error.message || 'Unknown error occurred',
            });
        }
    }

    /**
     * DELETE /posts/:id
     * Deletes a post
     */
    @Delete(':id')
    async remove(@Param('id') id: string) {
        try {
            // Validate that the ID is a valid MongoDB ObjectId
            if (!Types.ObjectId.isValid(id)) {
                throw new BadRequestException(`Invalid post ID format: ${id}. MongoDB ObjectId must be 24 hexadecimal characters.`);
            }

            const result = await this.postsService.remove(id);

            // Check if service returned an error
            if ('error' in result) {
                if (result.error === 'NOT_FOUND') {
                    throw new NotFoundException(result.message);
                }
                throw new BadRequestException(result.message);
            }

            // Return success message
            return { message: `Post with ID ${id} deleted successfully` };
        } catch (error: any) {
            if (error instanceof NotFoundException || error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException({
                message: 'Failed to delete post',
                reason: error.message || 'Unknown error occurred',
            });
        }
    }
}
