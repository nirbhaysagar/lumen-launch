import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChainsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, name: string, description?: string) {
    return this.prisma.chain.create({
      data: {
        userId,
        name,
        description,
        templateType: 'general',
        status: 'active',
        nodeCount: 0,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.chain.findMany({
      where: { userId, status: { not: 'deleted' } },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const chain = await this.prisma.chain.findFirst({
      where: { id, userId, status: { not: 'deleted' } },
    });
    if (!chain) return null;
    return chain;
  }

  async update(
    id: string,
    userId: string,
    updates: Partial<{ name: string; description: string; status: 'archived' | 'deleted' }>,
  ) {
    const chain = await this.prisma.chain.findFirst({
      where: { id, userId },
    });
    if (!chain) return null;

    return this.prisma.chain.update({
      where: { id },
      data: updates,
    });
  }

  async delete(id: string, userId: string) {
    return this.update(id, userId, { status: 'deleted' });
  }

  async incrementNodeCount(id: string) {
    await this.prisma.chain.update({
      where: { id },
      data: { nodeCount: { increment: 1 } },
    });
  }
}
