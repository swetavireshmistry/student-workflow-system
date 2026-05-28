import { Application, type ApplicationDocument, type ApplicationProps } from './application.model.js';
import type { Stage } from '@/shared/types/domain.types.js';

export interface ListFilter {
  ownerAgentId?: string;
  stage?: Stage;
}

export interface Pagination {
  page: number;
  pageSize: number;
}

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export class ApplicationRepository {
  async create(input: Partial<ApplicationProps>): Promise<ApplicationDocument> {
    return Application.create(input);
  }

  async findById(id: string): Promise<ApplicationDocument | null> {
    return Application.findById(id).exec();
  }

  async list(filter: ListFilter, pagination: Pagination): Promise<PagedResult<ApplicationDocument>> {
    const query: Record<string, unknown> = {};
    if (filter.ownerAgentId) query.ownerAgentId = filter.ownerAgentId;
    if (filter.stage) query.stage = filter.stage;

    const skip = (pagination.page - 1) * pagination.pageSize;
    const [items, total] = await Promise.all([
      Application.find(query).sort({ createdAt: -1 }).skip(skip).limit(pagination.pageSize).exec(),
      Application.countDocuments(query).exec(),
    ]);

    return { items, total, page: pagination.page, pageSize: pagination.pageSize };
  }

  async save(doc: ApplicationDocument): Promise<ApplicationDocument> {
    return doc.save();
  }
}
