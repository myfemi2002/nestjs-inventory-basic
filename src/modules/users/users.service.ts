import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../../common/enums/role.enum';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async onModuleInit(): Promise<void> {
    const count = await this.usersRepository.count();
    if (count > 0) {
      return;
    }

    await this.usersRepository.save([
      {
        email: 'admin@example.com',
        password: 'admin123',
        name: 'Admin User',
        role: Role.ADMIN,
      },
      {
        email: 'staff@example.com',
        password: 'staff123',
        name: 'Staff User',
        role: Role.STAFF,
      },
    ]);
  }

  findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }
}
