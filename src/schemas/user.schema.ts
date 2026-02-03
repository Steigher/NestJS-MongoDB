import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserSettings } from './UserSettings.schema';
import mongoose from 'mongoose';

@Schema({ 
    minimize: false, // Don't remove undefined fields, but we'll handle them in service
    versionKey: false // Remove __v field (we're already handling it in controller)
})
export class User {
    @Prop({ required: true, unique: true })
    username: string;

    @Prop({ required: false })
    displayName?: string;

    @Prop({ required: false })
    avatarUrl?: string;
    @Prop ({ type: mongoose.Schema.Types.ObjectId, ref: UserSettings.name })
    settings?: UserSettings;
}

// UserDocument is a TypeScript type that combines User class with Mongoose Document
// This provides type safety when working with user documents from the database
// It's defined after the User class because it references User
export type UserDocument = User & Document;

export const UserSchema = SchemaFactory.createForClass(User);