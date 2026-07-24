import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NodesService } from '../nodes/nodes.service';
import { EdgesService } from '../edges/edges.service';

@Injectable()
export class DocumentsService {
  constructor(
    private prisma: PrismaService,
    private nodesService: NodesService,
    private edgesService: EdgesService,
  ) {}

  async create(userId: string, content: string, title?: string, chainId?: string) {
    const docTitle = title || content.substring(0, 50).replace(/\n/g, ' ') + '...';

    // Step 1: Chunk the content
    const textChunks = this.chunkText(content);

    // Step 2: Create the document
    const document = await this.prisma.document.create({
      data: {
        userId,
        chainId,
        title: docTitle,
        content,
        sourceType: 'text',
        chunkCount: textChunks.length,
        metadata: {},
      },
    });

    // Step 3: Create node from the document content
    const targetChainId = chainId || await this.getDefaultChainId(userId);
    const node = await this.nodesService.create({
      chain_id: targetChainId || 'default',
      document_id: document.id,
      user_id: userId,
      raw_summary: content,
    });

    // Step 4: Auto-detect edges with existing nodes
    const allNodes = await this.nodesService.findAll(userId, targetChainId);
    const edges = await this.edgesService.autoDetectEdges(
      userId,
      node.id,
      allNodes.map(n => ({
        id: n.id,
        raw_summary: n.rawSummary,
        entities: n.entities,
      })),
    );

    return {
      document,
      chunks: textChunks.map((text, index) => ({
        id: `${document.id}-chunk-${index}`,
        document_id: document.id,
        chunk_index: index,
        text_content: text,
        created_at: document.createdAt,
      })),
      node,
      edges,
    };
  }

  async findAll(userId: string) {
    return this.prisma.document.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const doc = await this.prisma.document.findFirst({
      where: { id, userId },
    });
    return doc || null;
  }

  async delete(id: string, userId: string) {
    const doc = await this.prisma.document.findFirst({
      where: { id, userId },
    });
    if (!doc) return false;

    await this.prisma.document.delete({ where: { id } });
    return true;
  }

  async getChunks(documentId: string) {
    // Chunks are not stored in a separate table in this design —
    // they're derived from the document content on the fly.
    const doc = await this.prisma.document.findUnique({ where: { id: documentId } });
    if (!doc) return [];

    const textChunks = this.chunkText(doc.content || '');
    return textChunks.map((text, index) => ({
      id: `${documentId}-chunk-${index}`,
      document_id: documentId,
      chunk_index: index,
      text_content: text,
      created_at: doc.createdAt,
    }));
  }

  async searchChunks(query: string, userId: string, limit = 5) {
    // Search documents with matching content
    const matchingDocs = await this.prisma.document.findMany({
      where: {
        userId,
        content: { contains: query, mode: 'insensitive' },
      },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    // Derive chunks from matching documents
    const results: any[] = [];
    for (const doc of matchingDocs) {
      const docChunks = this.chunkText(doc.content || '');
      const matchingChunks = docChunks.filter(chunk =>
        chunk.toLowerCase().includes(query.toLowerCase()),
      );

      for (const chunk of matchingChunks.slice(0, 3)) {
        const chunkIndex = docChunks.indexOf(chunk);
        results.push({
          id: `${doc.id}-chunk-${chunkIndex}`,
          document_id: doc.id,
          chunk_index: chunkIndex >= 0 ? chunkIndex : 0,
          text_content: chunk,
          document_title: doc.title,
          created_at: doc.createdAt,
        });
      }
    }

    return results.slice(0, limit);
  }

  // =============================================
  // TEXT CHUNKING
  // =============================================

  private chunkText(text: string, maxChars = 1000, overlap = 200): string[] {
    if (text.length <= maxChars) {
      return [text];
    }

    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
      let end = start + maxChars;

      if (end < text.length) {
        // Try to break at natural boundaries
        const lastNewline = text.lastIndexOf('\n\n', end);
        const lastPeriod = text.lastIndexOf('. ', end);

        if (lastNewline > start + maxChars / 2) {
          end = lastNewline + 2;
        } else if (lastPeriod > start + maxChars / 2) {
          end = lastPeriod + 2;
        }
      }

      chunks.push(text.slice(start, Math.min(end, text.length)).trim());
      start = end - overlap;
    }

    return chunks.filter(c => c.length > 0);
  }

  private async getDefaultChainId(userId: string): Promise<string | undefined> {
    return undefined;
  }
}
