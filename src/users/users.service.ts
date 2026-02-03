import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../schemas/user.schema';
import { UserSettings } from '../schemas/UserSettings.schema';
import { CreateUserDto } from './dtos/createuser.dto';
import { UpdateUserDto } from './dtos/updateuser.dto';
import { UserSettingsDto } from './dtos/usersettings.dto';

// Type for error responses
type ServiceError = { error: string; message: string };
type ServiceResult<T> = T | ServiceError;

@Injectable()
export class UsersService {
   
    constructor(
        @InjectModel(User.name) private userModel: Model<UserDocument>,
        @InjectModel(UserSettings.name) private userSettingsModel: Model<UserSettings>,
    ) { }

    /**
     * Creates a new user with optional settings
     * If settings are provided, creates UserSettings document first and links it to the user
     */
    async createUser(createUserDto: CreateUserDto): Promise<UserDocument> {
        let settingsId: any = undefined;
        
        // If settings are provided, create UserSettings document first
        if (createUserDto.settings) {
            const settings = new this.userSettingsModel(createUserDto.settings);
            const savedSettings = await settings.save();
            settingsId = savedSettings._id;
        }
        
        // Create user with settings reference using spread operator
        // Only include fields that are defined and not empty (exclude undefined/null/empty values)
        const userData: any = {
            username: createUserDto.username,
            ...(createUserDto.displayName && createUserDto.displayName.trim() !== '' && { displayName: createUserDto.displayName }),
            ...(createUserDto.avatarUrl && createUserDto.avatarUrl.trim() !== '' && { avatarUrl: createUserDto.avatarUrl }),
            ...(settingsId && { settings: settingsId }),
        };
        
        const createdUser = new this.userModel(userData);
        return createdUser.save();
    }

    /**
     * Finds all users and populates their settings
     */
    async findAll(): Promise<UserDocument[]> {
        // Query the database to find all users and populate settings
        return this.userModel.find().populate('settings').exec();
    }


    /**
     * Finds a user by ID and populates their settings
     */
    async findOne(id: string): Promise<ServiceResult<UserDocument>> {
        // Find a user by their MongoDB _id and populate settings
        const user = await this.userModel.findById(id).populate('settings').exec();
        
        if (!user) {
            return { error: 'NOT_FOUND', message: `User with ID ${id} not found` };
        }
        
        return user;
    }

    /**
     * Finds a user by username and populates their settings
     */
    async findByUsername(username: string): Promise<ServiceResult<UserDocument>> {
        // Find a user where the username field matches the provided value and populate settings
        const user = await this.userModel.findOne({ username }).populate('settings').exec();
        
        if (!user) {
            return { error: 'NOT_FOUND', message: `User with username '${username}' not found` };
        }
        
        return user;
    }

    /**
     * Updates a user and their settings if provided
     * If settings are provided, updates or creates UserSettings document
     */
    async update(
        id: string,
        updateUserDto: UpdateUserDto,
    ): Promise<ServiceResult<UserDocument>> {
        const user = await this.userModel.findById(id).exec();
        
        if (!user) {
            return { error: 'NOT_FOUND', message: `User with ID ${id} not found` };
        }
        
        // Handle settings update separately if provided
        let settingsId: any = undefined;
        if (updateUserDto.settings) {
            // Get settings ID (could be ObjectId or UserSettings object) using spread and conditional
            const currentSettingsId = user.settings 
                ? (typeof user.settings === 'object' && '_id' in user.settings 
                    ? (user.settings as any)._id 
                    : user.settings)
                : null;
                
            if (currentSettingsId) {
                // Update existing settings
                await this.userSettingsModel.findByIdAndUpdate(
                    currentSettingsId,
                    updateUserDto.settings,
                    { new: true }
                ).exec();
                settingsId = currentSettingsId;
            } else {
                // Create new settings and link to user
                const settings = new this.userSettingsModel(updateUserDto.settings);
                const savedSettings = await settings.save();
                settingsId = savedSettings._id;
            }
        }
        
        // Prepare update data using spread operator (exclude settings from direct update as we handled it above)
        const { settings, ...userUpdateData } = updateUserDto;
        const updateData: any = { 
            ...userUpdateData,
            ...(settingsId && { settings: settingsId }),
        };
        
        // Find the user by ID and update their fields
        // { new: true } option returns the updated document instead of the original
        const updatedUser = await this.userModel
            .findByIdAndUpdate(id, updateData, { new: true })
            .populate('settings')
            .exec();
            
        if (!updatedUser) {
            return { error: 'UPDATE_FAILED', message: `Failed to update user with ID ${id}` };
        }
        
        return updatedUser;
    }
    
    /**
     * Removes a user and their associated settings
     */
    async remove(id: string): Promise<ServiceResult<UserDocument>> {
        const user = await this.userModel.findById(id).exec();
        
        if (!user) {
            return { error: 'NOT_FOUND', message: `User with ID ${id} not found` };
        }
        
        // Delete associated settings if they exist
        if (user.settings) {
            await this.userSettingsModel.findByIdAndDelete(user.settings).exec();
        }
        
        // Find and delete the user by their ID
        const deletedUser = await this.userModel.findByIdAndDelete(id).exec();
        
        if (!deletedUser) {
            return { error: 'DELETE_FAILED', message: `Failed to delete user with ID ${id}` };
        }
        
        return deletedUser;
    }
    
    /**
     * Updates user settings specifically
     * Creates settings if they don't exist, updates if they do
     */
    async updateUserSettings(
        userId: string,
        settingsDto: UserSettingsDto,
    ): Promise<ServiceResult<UserDocument>> {
        const user = await this.userModel.findById(userId).exec();
        
        if (!user) {
            return { error: 'NOT_FOUND', message: `User with ID ${userId} not found` };
        }
        
        if (user.settings) {
            // Update existing settings
            await this.userSettingsModel.findByIdAndUpdate(
                user.settings,
                settingsDto,
                { new: true }
            ).exec();
        } else {
            // Create new settings and link to user using spread operator
            const settings = new this.userSettingsModel(settingsDto);
            const savedSettings = await settings.save();
            await this.userModel.findByIdAndUpdate(
                userId,
                { ...user.toObject(), settings: savedSettings._id },
                { new: true }
            ).exec();
        }
        
        // Return updated user with populated settings
        const updatedUser = await this.userModel.findById(userId).populate('settings').exec();
        
        if (!updatedUser) {
            return { error: 'UPDATE_FAILED', message: `Failed to update settings for user with ID ${userId}` };
        }
        
        return updatedUser;
    }
}
