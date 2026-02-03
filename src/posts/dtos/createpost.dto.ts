import { IsNotEmpty, IsOptional, IsString, IsBoolean, IsMongoId } from "class-validator";

/**
 * CreatePostDto - Data Transfer Object for creating a new post
 * Validates incoming data when creating a post
 */
export class CreatePostDto {
    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsNotEmpty()
    content: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsBoolean()
    @IsOptional()
    published?: boolean;

    // Author ID - must be a valid MongoDB ObjectId
    @IsMongoId()
    @IsNotEmpty()
    author: string; // This will be the user's _id
}
