import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

export interface OneIdUserInfo {
  sub: string;
  first_name?: string;
  last_name?: string;
  middle_name?: string;
  pinfl?: string;
  birth_date?: string;
  gender?: string;
  phone?: string;
  email?: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
  ) {}

  async findById(id: string): Promise<User | null> {
    return this.usersRepo.findOne({ where: { id } });
  }

  async findByOneIdSub(sub: string): Promise<User | null> {
    return this.usersRepo.findOne({ where: { oneIdSub: sub } });
  }

  async upsertFromOneId(info: OneIdUserInfo): Promise<User> {
    let user = await this.findByOneIdSub(info.sub);

    if (!user) {
      user = this.usersRepo.create({ oneIdSub: info.sub });
    }

    user.firstName = info.first_name ?? user.firstName;
    user.lastName = info.last_name ?? user.lastName;
    user.middleName = info.middle_name ?? user.middleName;
    user.pinfl = info.pinfl ?? user.pinfl;
    user.birthDate = info.birth_date ?? user.birthDate;
    user.gender = info.gender ?? user.gender;
    user.phone = info.phone ?? user.phone;
    user.email = info.email ?? user.email;

    return this.usersRepo.save(user);
  }
}
