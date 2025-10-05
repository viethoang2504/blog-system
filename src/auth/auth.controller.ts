import { Controller, Get, Req, UseGuards, Res } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { type Response } from 'express';

interface GoogleUser {
  email: string;
  firstName: string;
  lastName: string;
  picture: string;
  accessToken: string;
}

interface RequestWithUser extends Request {
  user: GoogleUser;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Route để bắt đầu quá trình đăng nhập
  @Get('google')
  @UseGuards(AuthGuard('google'))
  async googleAuth() {
    // Guard sẽ tự động redirect đến Google
  }

  // Route callback sau khi Google xác thực xong
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Req() req: RequestWithUser, @Res() res: Response) {
    const result = await this.authService.googleLogin(req);

    // Redirect về frontend với thông tin user
    // Hoặc trả về JSON nếu đây là API
    return res.json(result);
  }
}
