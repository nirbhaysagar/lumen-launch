import { Controller, Post, Get, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

interface AuthRequest extends Request {
  user: { sub: string; email: string };
}

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
  constructor(private documentsService: DocumentsService) {}

  @Post('capture')
  async capture(@Request() req: AuthRequest, @Body() body: { content: string; title?: string }) {
    return this.documentsService.create(req.user.sub, body.content, body.title);
  }

  @Get()
  async findAll(@Request() req: AuthRequest) {
    const documents = await this.documentsService.findAll(req.user.sub);
    return { documents };
  }

  @Get(':id')
  async findOne(@Request() req: AuthRequest, @Param('id') id: string) {
    const doc = await this.documentsService.findOne(id, req.user.sub);
    if (!doc) {
      return { error: 'Document not found' };
    }
    return doc;
  }

  @Delete(':id')
  async delete(@Request() req: AuthRequest, @Param('id') id: string) {
    const deleted = await this.documentsService.delete(id, req.user.sub);
    return { success: deleted };
  }
}
