import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: number) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      groupId: user.groupId,
    };
  }

  /** Other students in the requesting student's group (for picking teammates). */
  async getClassmates(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user?.groupId) return [];
    const classmates = await this.prisma.user.findMany({
      where: {
        groupId: user.groupId,
        role: 'student',
        isExpelled: false,
        id: { not: userId },
      },
      orderBy: { name: 'asc' },
      select: { id: true, name: true },
    });
    return classmates;
  }
}
