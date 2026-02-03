import { IsBoolean, IsOptional } from "class-validator";

/**
 * UserSettingsDto - Data Transfer Object for user settings
 * All fields are optional as they have default values or can be set later
 */
export class UserSettingsDto {
    @IsBoolean()
    @IsOptional()
    receiveNotifications?: boolean;

    @IsBoolean()
    @IsOptional()
    receiveEmailNotifications?: boolean;

    @IsBoolean()
    @IsOptional()
    receiveSMS?: boolean;
}
