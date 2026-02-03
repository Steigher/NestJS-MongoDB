import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Post, PostDocument } from '../schemas/post.schema';
import { CreatePostDto } from './dtos/createpost.dto';
import { UpdatePostDto } from './dtos/updatepost.dto';

// Type for error responses
type ServiceError = { error: string; message: string };
type ServiceResult<T> = T | ServiceError;

@Injectable()
export class PostsService {
    constructor(
        @InjectModel(Post.name) private postModel: Model<PostDocument>,
    ) {}

    /**
     * Creates a new post with author reference
     * @param createPostDto - DTO containing post data and author ID
     * @returns The created post document with populated author
     */
    async create(createPostDto: CreatePostDto): Promise<PostDocument> {
        const postData: any = {
            title: createPostDto.title,
            content: createPostDto.content,
            ...(createPostDto.description && { description: createPostDto.description }),
            ...(createPostDto.published !== undefined && { published: createPostDto.published }),
            author: createPostDto.author,
        };

        const createdPost = new this.postModel(postData);
        const savedPost = await createdPost.save();
        
        // Populate author information when returning
        return savedPost.populate('author', 'username displayName avatarUrl');
    }

    /**
     * Finds all posts and populates their authors
     * @returns Array of all post documents with populated authors
     */
    async findAll(): Promise<PostDocument[]> {
        return this.postModel
            .find()
            .populate('author', 'username displayName avatarUrl')
            .sort({ createdAt: -1 }) // Sort by newest first
            .exec();
    }

    /**
     * Finds all posts by a specific author
     * @param authorId - The MongoDB _id of the author (as string)
     * @returns Array of posts by that author
     */
    async findByAuthor(authorId: string): Promise<PostDocument[]> {
        // Query posts where author field matches the provided authorId
        // Convert string to ObjectId for proper type matching with the reference field
        // Using type assertion to handle Mongoose's type system for reference queries
        return this.postModel
            .find({ author: new Types.ObjectId(authorId) } as Record<string, any>)
            .populate('author', 'username displayName avatarUrl')
            .sort({ createdAt: -1 })
            .exec();
    }

    /**
     * Finds a single post by ID and populates its author
     * @param id - The MongoDB _id of the post
     * @returns The post document if found, error object if not found
     */
    async findOne(id: string): Promise<ServiceResult<PostDocument>> {
        const post = await this.postModel
            .findById(id)
            .populate('author', 'username displayName avatarUrl')
            .exec();

        if (!post) {
            return { error: 'NOT_FOUND', message: `Post with ID ${id} not found` };
        }

        return post;
    }

    /**
     * Updates an existing post
     * @param id - The MongoDB _id of the post to update
     * @param updatePostDto - DTO containing fields to update
     * @returns The updated post document if found, error object if not found
     */
    async update(
        id: string,
        updatePostDto: UpdatePostDto,
    ): Promise<ServiceResult<PostDocument>> {
        const post = await this.postModel.findById(id).exec();

        if (!post) {
            return { error: 'NOT_FOUND', message: `Post with ID ${id} not found` };
        }

        // Prepare update data using spread operator
        const updateData: any = {
            ...(updatePostDto.title && { title: updatePostDto.title }),
            ...(updatePostDto.content && { content: updatePostDto.content }),
            ...(updatePostDto.description !== undefined && { description: updatePostDto.description }),
            ...(updatePostDto.published !== undefined && { published: updatePostDto.published }),
            ...(updatePostDto.author && { author: updatePostDto.author }),
        };

        const updatedPost = await this.postModel
            .findByIdAndUpdate(id, updateData, { new: true })
            .populate('author', 'username displayName avatarUrl')
            .exec();

        if (!updatedPost) {
            return { error: 'UPDATE_FAILED', message: `Failed to update post with ID ${id}` };
        }

        return updatedPost;
    }

    /**
     * Removes a post from the database
     * @param id - The MongoDB _id of the post to delete
     * @returns The deleted post document if found, error object if not found
     */
    async remove(id: string): Promise<ServiceResult<PostDocument>> {
        const post = await this.postModel.findById(id).exec();

        if (!post) {
            return { error: 'NOT_FOUND', message: `Post with ID ${id} not found` };
        }

        const deletedPost = await this.postModel.findByIdAndDelete(id).exec();

        if (!deletedPost) {
            return { error: 'DELETE_FAILED', message: `Failed to delete post with ID ${id}` };
        }

        return deletedPost;
    }
}
