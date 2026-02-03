import { Prop, SchemaFactory } from "@nestjs/mongoose";

export class UserSettings {
    @Prop({ required: false })
    receiveNotifications?: boolean;

    @Prop({ required: false })
    receiveEmailNotifications?: boolean;

    @Prop({ required: false })
    receiveSMS?: boolean;
}

export const UserSettingsSchema = SchemaFactory.createForClass(UserSettings);