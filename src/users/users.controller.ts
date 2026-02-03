import {    Controller,    Get,    Post,    Body,    Patch,    Param,    Delete,    HttpCode,    HttpStatus,    NotFoundException, Put, ValidationPipe, UsePipes, BadRequestException, ConflictException,} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dtos/createuser.dto';
import { UpdateUserDto } from './dtos/updateuser.dto';
import mongoose, { Types } from 'mongoose';


@Controller('users')
export class UsersController {
    
    constructor(private readonly usersService: UsersService) {}

    @Post()
    @HttpCode(HttpStatus.CREATED) // Returns 201 status code instead of default 200
    async createUser(@Body() createUserDto: CreateUserDto) {
        try {
            // Check if username already exists
            const existingUserResult = await this.usersService.findByUsername(createUserDto.username);
            
            // If username already exists (not an error, means user was found), return a conflict error message
            if (existingUserResult && !('error' in existingUserResult)) {
                throw new ConflictException(`Username '${createUserDto.username}' is already taken. Please choose a different username.`);
            }
            
            // Call the service method to create a new user
            // The DTO is automatically validated by class-validator decorators
            const user = await this.usersService.createUser(createUserDto);
            
            // Transform response to exclude __v
            const { __v, ...userResponse } = user.toObject();
            return userResponse;
        } catch (error: any) {
            // Return clear error message instead of generic 500 error
            if (error instanceof ConflictException) {
                throw error;
            }
            throw new BadRequestException({
                message: 'Failed to create user',
                reason: error.message || 'Unknown error occurred',
            });
        }
    }

    @Get()
    async findAll() {
        try {
            // Call the service method to get all users
            return await this.usersService.findAll();
        } catch (error: any) {
            throw new BadRequestException({
                message: 'Failed to retrieve users',
                reason: error.message || 'Unknown error occurred',
            });
        }
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        try {
            // Validate that the ID is a valid MongoDB ObjectId
            const isValid = mongoose.Types.ObjectId.isValid(id);
            if (!isValid) {
                throw new BadRequestException(`Invalid user ID format: ${id}. MongoDB ObjectId must be 24 hexadecimal characters.`);
            }
            
            const result = await this.usersService.findOne(id);
            
            // Check if service returned an error
            if ('error' in result) {
                throw new NotFoundException(result.message);
            }
            
            // Transform response to exclude __v
            const { __v, ...userResponse } = result.toObject();
            return userResponse;
        } catch (error: any) {
            if (error instanceof NotFoundException || error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException({
                message: 'Failed to retrieve user',
                reason: error.message || 'Unknown error occurred',
            });
        }
    }

    @Put(':id')
    async update(
        @Param('id') id: string,
        @Body() updateUserDto: UpdateUserDto,
    ) {
        try {
            // Validate that the ID is a valid MongoDB ObjectId
            const isValid = mongoose.Types.ObjectId.isValid(id);
            if (!isValid) {
                throw new BadRequestException(`Invalid user ID format: ${id}. MongoDB ObjectId must be 24 hexadecimal characters.`);
            }
            
            const result = await this.usersService.update(id, updateUserDto);
            
            // Check if service returned an error
            if ('error' in result) {
                if (result.error === 'NOT_FOUND') {
                    throw new NotFoundException(result.message);
                }
                throw new BadRequestException(result.message);
            }
            
            // Transform response to exclude __v
            const { __v, ...userResponse } = result.toObject();
            return userResponse;
        } catch (error: any) {
            if (error instanceof NotFoundException || error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException({
                message: 'Failed to update user',
                reason: error.message || 'Unknown error occurred',
            });
        }
    }

    @Delete(':id')
    async remove(@Param('id') id: string) {
        try {
            // Validate that the ID is a valid MongoDB ObjectId
            if (!Types.ObjectId.isValid(id)) {
                throw new BadRequestException(`Invalid user ID format: ${id}. MongoDB ObjectId must be 24 hexadecimal characters.`);
            }
            
            // Call the service method to delete the user
            const result = await this.usersService.remove(id);
            
            // Check if service returned an error
            if ('error' in result) {
                if (result.error === 'NOT_FOUND') {
                    throw new NotFoundException(result.message);
                }
                throw new BadRequestException(result.message);
            }
            
            // Return success message
            return { message: `User with ID ${id} deleted successfully` };
        } catch (error: any) {
            if (error instanceof NotFoundException || error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException({
                message: 'Failed to delete user',
                reason: error.message || 'Unknown error occurred',
            });
        }
    }
}
