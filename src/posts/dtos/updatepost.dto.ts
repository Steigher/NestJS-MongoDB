import { IsString, IsOptional, IsBoolean, IsMongoId } from "class-validator";

/**
 * UpdatePostDto - Data Transfer Object for updating an existing post
 * All fields are optional for partial updates
 */
export class UpdatePostDto {
    @IsString()
    @IsOptional()
    title?: string;

    @IsString()
    @IsOptional()
    content?: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsBoolean()
    @IsOptional()
    published?: boolean;

    @IsMongoId()
    @IsOptional()
    author?: string; // Optional - allows changing post author
}
