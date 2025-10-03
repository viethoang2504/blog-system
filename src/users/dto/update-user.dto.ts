import { OmitType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';
import { IsNotEmpty } from 'class-validator';

// Chỉ sửa update DTO trong module User, các module khác giữ nguyên
export class UpdateUserDto extends OmitType(CreateUserDto, [
  'password',
  'email',
] as const) {
  @IsNotEmpty({ message: 'id is required' })
  id: number;
}
