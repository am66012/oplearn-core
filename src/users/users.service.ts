import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly users: Model<User>) {}

  findById(id: string): Promise<UserDocument | null> {
    return this.users.findById(id).exec();
  }

  /** Includes the password hash — only for credential checks. */
  findByEmailWithPassword(email: string): Promise<UserDocument | null> {
    return this.users.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash').exec();
  }

  async create(name: string, email: string, passwordHash: string): Promise<UserDocument> {
    try {
      return await this.users.create({ name, email, passwordHash });
    } catch (err: unknown) {
      if ((err as { code?: number }).code === 11000) throw new ConflictException('An account with this email already exists');
      throw err;
    }
  }
}
