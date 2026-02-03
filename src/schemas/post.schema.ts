import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { User } from './user.schema';
import mongoose from 'mongoose';

/**
 * Post Schema - Represents a blog post or content post
 * Many posts belong to one user (Many-to-One relationship)
 */
@Schema({ 
    timestamps: true, // Automatically adds createdAt and updatedAt fields
    versionKey: false // Remove __v field
})
export class Post {
    @Prop({ required: true })
    title: string;

    @Prop({ required: true })
    content: string;

    @Prop({ required: false })
    description?: string;

    @Prop({ required: false, default: false })
    published?: boolean;

    // Many-to-One relationship: Many posts belong to one user
    // References the User collection by ObjectId
    @Prop({ type: mongoose.Schema.Types.ObjectId, ref: User.name, required: true })
    author: User;
}

// PostDocument is a TypeScript type that combines Post class with Mongoose Document
// This provides type safety when working with post documents from the database
export type PostDocument = Post & Document;

export const PostSchema = SchemaFactory.createForClass(Post);
