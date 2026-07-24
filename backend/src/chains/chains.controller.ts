import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ChainsService } from './chains.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

interface AuthRequest extends Request {
  user: { sub: string; email: string };
}

@Controller('chains')
@UseGuards(JwtAuthGuard)
export class ChainsController {
  constructor(private chainsService: ChainsService) {}

  @Post()
  async create(@Request() req: AuthRequest, @Body() body: { name: string; description?: string }) {
    return this.chainsService.create(req.user.sub, body.name, body.description);
  }

  @Get()
  async findAll(@Request() req: AuthRequest) {
    const chains = await this.chainsService.findAll(req.user.sub);
    return { chains };
  }

  @Get(':id')
  async findOne(@Request() req: AuthRequest, @Param('id') id: string) {
    const chain = await this.chainsService.findOne(id, req.user.sub);
    if (!chain) {
      return { error: 'Chain not found' };
    }
    return chain;
  }

  @Put(':id')
  async update(@Request() req: AuthRequest, @Param('id') id: string, @Body() body: { name?: string; description?: string }) {
    const chain = await this.chainsService.update(id, req.user.sub, body);
    if (!chain) {
      return { error: 'Chain not found' };
    }
    return chain;
  }

  @Delete(':id')
  async delete(@Request() req: AuthRequest, @Param('id') id: string) {
    const result = await this.chainsService.delete(id, req.user.sub);
    return { success: !!result };
  }
}
