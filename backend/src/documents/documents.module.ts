import { Module } from '@nestjs/common';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { NodesModule } from '../nodes/nodes.module';
import { EdgesModule } from '../edges/edges.module';

@Module({
  imports: [NodesModule, EdgesModule],
  controllers: [DocumentsController],
  providers: [DocumentsService],
  exports: [DocumentsService],
})
export class DocumentsModule {}
