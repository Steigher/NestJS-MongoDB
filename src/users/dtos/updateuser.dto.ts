import { IsString, IsOptional, IsUrl, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import { UserSettingsDto } from "./usersettings.dto";

export class UpdateUserDto {
    @IsString()
    @IsOptional()
    username?: string;

    @IsString()
    @IsOptional()
    displayName?: string;

    @IsUrl()
    @IsOptional()
    avatarUrl?: string;

    @IsOptional()
    @ValidateNested()
    @Type(() => UserSettingsDto)
    settings?: UserSettingsDto;
}
