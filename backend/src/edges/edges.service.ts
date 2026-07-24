import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EdgesService {
  constructor(private prisma: PrismaService) {}

  async create(params: {
    source_node_id: string;
    target_node_id: string;
    relationship: string;
    confidence?: number;
  }) {
    // Prevent duplicate edges
    const existing = await this.prisma.edge.findFirst({
      where: {
        sourceNodeId: params.source_node_id,
        targetNodeId: params.target_node_id,
        relationship: params.relationship as any,
      },
    });

    if (existing) return existing;

    return this.prisma.edge.create({
      data: {
        sourceNodeId: params.source_node_id,
        targetNodeId: params.target_node_id,
        relationship: params.relationship as any,
        confidence: params.confidence || 0.5,
        weight: 1.0,
        metadata: {},
      },
    });
  }

  async findByNode(nodeId: string) {
    return this.prisma.edge.findMany({
      where: {
        OR: [{ sourceNodeId: nodeId }, { targetNodeId: nodeId }],
      },
    });
  }

  async findByNodes(nodeIds: string[]) {
    return this.prisma.edge.findMany({
      where: {
        OR: [
          { sourceNodeId: { in: nodeIds } },
          { targetNodeId: { in: nodeIds } },
        ],
      },
    });
  }

  async findBetween(sourceId: string, targetId: string) {
    return this.prisma.edge.findMany({
      where: {
        OR: [
          { sourceNodeId: sourceId, targetNodeId: targetId },
          { sourceNodeId: targetId, targetNodeId: sourceId },
        ],
      },
    });
  }

  async delete(id: string) {
    try {
      await this.prisma.edge.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  }

  async deleteByNode(nodeId: string) {
    await this.prisma.edge.deleteMany({
      where: {
        OR: [{ sourceNodeId: nodeId }, { targetNodeId: nodeId }],
      },
    });
  }

  // Auto-detect edges between nodes based on entity and word overlap
  async autoDetectEdges(
    userId: string,
    newNodeId: string,
    existingNodes: { id: string; raw_summary: string; entities: string[] }[],
  ) {
    const newNode = existingNodes.find(n => n.id === newNodeId);
    if (!newNode) return [];

    const newEdges: any[] = [];

    for (const existingNode of existingNodes) {
      if (existingNode.id === newNodeId) continue;

      // Check for shared entities
      const sharedEntities = newNode.entities.filter(e =>
        existingNode.entities.includes(e),
      );

      // Check for text similarity (simple word overlap)
      const newWords = new Set(newNode.raw_summary.toLowerCase().split(/\s+/));
      const existingWords = new Set(existingNode.raw_summary.toLowerCase().split(/\s+/));
      const sharedWords = Array.from(newWords).filter(
        w => existingWords.has(w) && w.length > 3,
      );

      const similarity =
        sharedWords.length / Math.min(newWords.size, existingWords.size);

      // Create edge if there's a connection
      if (sharedEntities.length > 0 || similarity > 0.2) {
        const relationship = sharedEntities.length > 0
          ? `shares_entities: ${sharedEntities.join(', ')}`
          : `content_overlap: ${sharedWords.slice(0, 3).join(', ')}`;

        const confidence = Math.min(
          0.9,
          0.3 + sharedEntities.length * 0.1 + similarity,
        );

        const edge = await this.create({
          source_node_id: newNodeId,
          target_node_id: existingNode.id,
          relationship,
          confidence,
        });

        newEdges.push(edge);
      }
    }

    return newEdges;
  }
}
