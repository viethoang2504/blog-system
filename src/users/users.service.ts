import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  hashPassword = (password: string) => {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);
    return hash;
  };

  async create(createUserDto: CreateUserDto): Promise<User> {
    const { email, password } = createUserDto;
    const hashPassword = this.hashPassword(password);

    const isExist = await this.usersRepository.findOneBy({ email });

    if (isExist) {
      throw new BadRequestException(
        `Email: ${email} đã tồn tại. Vui lòng chọn email khác`,
      );
    }

    const user = this.usersRepository.create({
      ...createUserDto,
      password: hashPassword,
    });

    return await this.usersRepository.save(user);
  }

  async findAll(
    currentPage = 1,
    limit = 10,
    search?: string,
  ): Promise<{
    data: User[];
    meta: {
      currentPage: number;
      pageSize: number;
      totalItems: number;
      totalPages: number;
    };
  }> {
    const query = this.usersRepository.createQueryBuilder('user');

    // Nếu có search thì filter theo name hoặc email
    if (search) {
      query.where('user.name LIKE :search OR user.email LIKE :search', {
        search: `%${search}%`,
      });
    }

    // Tổng số bản ghi
    const totalItems = await query.getCount();

    // Pagination
    const pageSize = limit > 0 ? limit : 10;
    const offset = (currentPage - 1) * pageSize;

    const data = await query
      .skip(offset)
      .take(pageSize)
      .orderBy('user.id', 'DESC') // sắp xếp mới nhất trước
      .getMany();

    return {
      meta: {
        currentPage,
        pageSize,
        totalItems,
        totalPages: Math.ceil(totalItems / pageSize),
      },
      data,
    };
  }

  async findOne(id: number): Promise<User> {
    if (!id || isNaN(id) || id <= 0) {
      throw new BadRequestException(`Id không hợp lệ: ${id}`);
    }

    const user = await this.usersRepository.findOneBy({ id });

    if (!user) {
      throw new NotFoundException(`Không tìm thấy người dùng với id = ${id}`);
    }

    return user;
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    try {
      const result = await this.usersRepository.update(id, updateUserDto);

      if (result.affected === 0) {
        throw new NotFoundException(`Không tìm thấy user với id = ${id}`);
      }

      return await this.findOne(id);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new BadRequestException(error.message);
      }
      throw new BadRequestException('Lỗi khi cập nhật user');
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const result = await this.usersRepository.delete(id);

      if (result.affected === 0) {
        throw new NotFoundException(`Không tìm thấy user với id = ${id}`);
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new BadRequestException(error.message);
      }
      throw new BadRequestException('Lỗi khi xóa user');
    }
  }
}
