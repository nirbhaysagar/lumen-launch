import { Injectable } from '@nestjs/common';
import { DocumentsService } from '../documents/documents.service';

@Injectable()
export class ChatService {
  constructor(
    private documentsService: DocumentsService,
  ) {}

  async chat(userId: string, message: string) {
    // Search for relevant chunks
    const relevantChunks = await this.documentsService.searchChunks(message, userId, 5);

    if (relevantChunks.length === 0) {
      return {
        answer: "I don't have any captured content to answer that question. Try capturing some text first!",
        sources: [],
      };
    }

    // Build context from chunks
    const context = relevantChunks
      .map((chunk, i) => `[Source ${i + 1}: ${chunk.document_title}]\n${chunk.text_content}`)
      .join('\n\n---\n\n');

    // STUB — will be replaced with Groq/OpenAI call in AI service layer
    const answer = this.generateAnswer(message, context);

    const sources = relevantChunks.map(chunk => ({
      title: chunk.document_title,
      chunk_id: chunk.id,
      text_preview: (chunk.text_content as string).substring(0, 100) + '...',
    }));

    return { answer, sources };
  }

  private generateAnswer(question: string, context: string): string {
    // STUB — Full RAG with Groq/OpenAI will be implemented in the AI service layer
    return `Based on your captured content, here's what I found:\n\nThe relevant information relates to: ${question}\n\nContext from your documents:\n${context.substring(0, 500)}...\n\n[Note: Full AI-powered answers coming in the AI service integration phase.]`;
  }
}
