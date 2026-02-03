import { Module, OnModuleInit } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { User, UserSchema } from '../schemas/user.schema';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { UserSettings, UserSettingsSchema } from 'src/schemas/UserSettings.schema';

@Module({
imports: [
    MongooseModule.forFeature([{ 
        name: User.name, 
        schema: UserSchema 
    }, {
        name: UserSettings.name,
        schema: UserSettingsSchema
    }])
],
controllers: [UsersController],
providers: [UsersService],

})
export class UsersModule implements OnModuleInit {
    constructor(@InjectConnection() private connection: Connection) {}

    async onModuleInit() {
        // Drop the old displayName unique index if it exists
        try {
            const db = this.connection?.db;
            if (!db) {
                return;
            }
            
            const collection = db.collection('users');
            const indexes = await collection.indexes();
            const displayNameIndex = indexes.find(idx => idx.name === 'displayName_1');
            
            if (displayNameIndex) {
                await collection.dropIndex('displayName_1');
                console.log('✅ Dropped old displayName_1 unique index');
            }
        } catch (error: any) {
            // Ignore if index doesn't exist or other non-critical errors
            if (error.code !== 27 && error.codeName !== 'IndexNotFound') {
                console.warn('⚠️  Could not drop displayName index:', error.message);
            }
        }
    }
}
