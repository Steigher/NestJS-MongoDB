import { IsNotEmpty, IsOptional, IsString, IsUrl, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { UserSettingsDto } from "./usersettings.dto";

export class CreateUserDto {

    @IsString()
    @IsNotEmpty()
    username: string;

    @IsOptional()
    @IsString()
    displayName?: string;
    
    @IsOptional()
    @IsUrl()
    avatarUrl?: string;

    @IsOptional()
    @ValidateNested()
    @Type(() => UserSettingsDto)
    settings?: UserSettingsDto;
}



