import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { NodesService } from './nodes.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

interface AuthRequest extends Request {
  user: { sub: string; email: string };
}

@Controller('nodes')
@UseGuards(JwtAuthGuard)
export class NodesController {
  constructor(private nodesService: NodesService) {}

  @Post()
  async create(@Request() req: AuthRequest, @Body() body: {
    chain_id: string;
    document_id?: string;
    raw_summary: string;
    template_type?: string;
  }) {
    return this.nodesService.create({
      ...body,
      user_id: req.user.sub,
    });
  }

  @Get()
  async findAll(@Request() req: AuthRequest, @Query('chain_id') chainId?: string) {
    const nodes = await this.nodesService.findAll(req.user.sub, chainId);
    return { nodes };
  }

  @Get('search')
  async search(@Request() req: AuthRequest, @Query('q') query: string, @Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit, 10) : 5;
    const results = await this.nodesService.search(req.user.sub, query, isNaN(limitNum) ? 5 : limitNum);
    return { results };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const node = await this.nodesService.findOne(id);
    if (!node) {
      return { error: 'Node not found' };
    }
    return node;
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: {
    enhanced_summary?: string;
    intent?: string;
    sentiment?: string;
    urgency?: string;
    entities?: string[];
    people?: string[];
    projects?: string[];
  }) {
    const node = await this.nodesService.update(id, body as any);
    if (!node) {
      return { error: 'Node not found' };
    }
    return node;
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    const deleted = await this.nodesService.delete(id);
    return { success: deleted };
  }
}
