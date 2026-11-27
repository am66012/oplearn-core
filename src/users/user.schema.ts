import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ timestamps: true, collection: 'users' })
export class User {
  @Prop({ required: true, trim: true, maxlength: 80 })
  name!: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true, maxlength: 254 })
  email!: string;

  // bcrypt hash — never selected by default, never returned by the API
  @Prop({ required: true, select: false })
  passwordHash!: string;
}

export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);

/** Shape returned to clients. */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
}

export const toPublicUser = (u: UserDocument): PublicUser => ({ id: u.id, name: u.name, email: u.email });
