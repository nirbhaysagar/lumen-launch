import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NodesService {
  constructor(private prisma: PrismaService) {}

  async create(params: {
    chain_id: string;
    document_id?: string;
    user_id: string;
    raw_summary: string;
    template_type?: string;
  }) {
    const node = await this.prisma.node.create({
      data: {
        chainId: params.chain_id,
        documentId: params.document_id,
        userId: params.user_id,
        rawSummary: params.raw_summary,
        templateType: params.template_type || 'general',
        enhancementLevel: 'LEVEL_0',
        confidenceScore: 0.5,
        entities: [],
        people: [],
        projects: [],
        tokenCount: this.estimateTokens(params.raw_summary),
        metadata: {},
      },
    });

    // Auto-classify (updates the node after creation)
    await this.classifyAndUpdate(node.id, node.rawSummary);

    // Return the updated node with classification
    return this.prisma.node.findUniqueOrThrow({ where: { id: node.id } });
  }

  async findAll(userId: string, chainId?: string) {
    const where: any = { userId };
    if (chainId) where.chainId = chainId;

    return this.prisma.node.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    return this.prisma.node.findUnique({ where: { id } });
  }

  async findByChain(chainId: string) {
    return this.prisma.node.findMany({
      where: { chainId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(
    id: string,
    updates: Partial<{
      enhanced_summary: string;
      enhancement_level: 0 | 1 | 2;
      intent: string;
      sentiment: string;
      urgency: string;
      entities: string[];
      people: string[];
      projects: string[];
    }>,
  ) {
    const node = await this.prisma.node.findUnique({ where: { id } });
    if (!node) return null;

    const data: any = { ...updates };

    // Map field names from service convention to Prisma schema
    if (updates.enhanced_summary !== undefined) {
      data.enhancedSummary = updates.enhanced_summary;
      delete data.enhanced_summary;
      // Bump enhancement level when user adds enhanced summary
      if (node.enhancementLevel === 'LEVEL_0') {
        data.enhancementLevel = 'LEVEL_1';
      }
    }
    if (updates.enhancement_level !== undefined) {
      const map = { 0: 'LEVEL_0', 1: 'LEVEL_1', 2: 'LEVEL_2' } as const;
      data.enhancementLevel = map[updates.enhancement_level];
      delete data.enhancement_level;
    }

    return this.prisma.node.update({ where: { id }, data });
  }

  async search(userId: string, query: string, limit = 5) {
    const queryLower = query.toLowerCase();

    // For now, use basic ILIKE search across text fields
    // Phase 2: Replace with pgvector semantic search
    // Prisma doesn't support ILIKE directly, so we use `contains` (case-insensitive in PostgreSQL)
    return this.prisma.node.findMany({
      where: {
        userId,
        OR: [
          { rawSummary: { contains: query, mode: 'insensitive' } },
          { enhancedSummary: { contains: query, mode: 'insensitive' } },
          { entities: { hasSome: [query] } },
          { people: { hasSome: [query] } },
        ],
      },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
  }

  async delete(id: string) {
    try {
      await this.prisma.node.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  async countByChain(chainId: string) {
    return this.prisma.node.count({ where: { chainId } });
  }

  // =============================================
  // CLASSIFICATION (same keyword logic, now persisted)
  // =============================================

  private async classifyAndUpdate(nodeId: string, text: string) {
    const lower = text.toLowerCase();

    // Intent detection
    let intent: string | undefined;
    if (lower.includes('decided') || lower.includes('decision') || lower.includes('agreed')) {
      intent = 'decision';
    } else if (lower.includes('todo') || lower.includes('task') || lower.includes('must') || lower.includes('need to')) {
      intent = 'task';
    } else if (lower.includes('idea') || lower.includes('what if') || lower.includes('suggest')) {
      intent = 'idea';
    } else if (lower.includes('warning') || lower.includes('caution') || lower.includes('risk')) {
      intent = 'warning';
    } else if (lower.includes('?')) {
      intent = 'question';
    } else if (lower.includes('goal') || lower.includes('objective') || lower.includes('aim')) {
      intent = 'goal';
    } else if (lower.includes('learned') || lower.includes('insight')) {
      intent = 'learning';
    } else {
      intent = 'reference';
    }

    // Sentiment
    const positiveWords = ['good', 'great', 'excellent', 'success', 'win', 'positive'];
    const negativeWords = ['bad', 'fail', 'problem', 'issue', 'negative', 'risk'];
    const positiveCount = positiveWords.filter(w => lower.includes(w)).length;
    const negativeCount = negativeWords.filter(w => lower.includes(w)).length;
    let sentiment: string;
    if (positiveCount > negativeCount) sentiment = 'positive';
    else if (negativeCount > positiveCount) sentiment = 'negative';
    else sentiment = 'neutral';

    // Simple entity extraction (capitalized words)
    const words = text.split(/\s+/);
    const potentialEntities = words
      .filter(w => w.length > 1 && w[0] === w[0]?.toUpperCase() && !['The', 'This', 'That', 'What', 'How', 'Why', 'And', 'But', 'For', 'With'].includes(w))
      .slice(0, 5);
    const entities = [...new Set(potentialEntities)];

    await this.prisma.node.update({
      where: { id: nodeId },
      data: {
        intent: intent as any,
        sentiment: sentiment as any,
        entities,
      },
    });
  }

  private estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }
}
