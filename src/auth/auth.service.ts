import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/users/entities/user.entity';
import { Repository } from 'typeorm';

interface GoogleUser {
  email: string;
  firstName: string;
  lastName: string;
  picture: string;
  accessToken: string;
}

interface RequestWithUser {
  user?: GoogleUser;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async googleLogin(req: RequestWithUser) {
    if (!req.user) {
      return {
        success: false,
        message: 'No user from google',
      };
    }

    // Kiểm tra xem user đã tồn tại chưa
    let user = await this.userRepository.findOne({
      where: { email: req.user.email },
    });

    if (!user) {
      // ✅ Gán thêm name (vì MySQL không cho phép null/default)
      const fullName = `${req.user.firstName} ${req.user.lastName}`.trim();

      user = this.userRepository.create({
        email: req.user.email,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        picture: req.user.picture,
        name: fullName, // <--- dòng này là quan trọng
        provider: 'google', // tùy vào entity của em, nên lưu cả provider
      });

      await this.userRepository.save(user);
    }

    return {
      success: true,
      message: 'User Info from Google',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        picture: user.picture,
      },
    };
  }
}
