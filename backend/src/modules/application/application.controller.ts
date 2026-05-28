import type { Request, Response } from 'express';
import { ApplicationService } from './application.service.js';
import { toApplicationDTO } from './application.dto.js';
import { UnauthorizedError } from '@/shared/errors/app-error.js';
import type { Principal } from '@/modules/auth/auth.types.js';
import type {
  CreateApplicationInput,
  ListApplicationsQuery,
  TransitionInput,
  ActionInput,
  AddNoteInput,
  UploadDocumentInput,
} from './application.validators.js';

export class ApplicationController {
  constructor(private readonly service: ApplicationService = new ApplicationService()) {}

  private principal(req: Request): Principal {
    if (!req.principal) throw new UnauthorizedError();
    return req.principal;
  }

  create = async (req: Request, res: Response): Promise<void> => {
    const app = await this.service.create(req.body as CreateApplicationInput, this.principal(req));
    res.status(201).json({ data: toApplicationDTO(app) });
  };

  list = async (req: Request, res: Response): Promise<void> => {
    const query = req.query as unknown as ListApplicationsQuery;
    const result = await this.service.list(this.principal(req), {
      stage: query.stage,
      page: query.page,
      pageSize: query.pageSize,
    });
    res.json({
      data: result.items.map(toApplicationDTO),
      pagination: {
        total: result.total,
        page: result.page,
        pageSize: result.pageSize,
        totalPages: Math.ceil(result.total / result.pageSize) || 1,
      },
    });
  };

  getById = async (req: Request, res: Response): Promise<void> => {
    const app = await this.service.getById(req.params.id!, this.principal(req));
    res.json({ data: toApplicationDTO(app) });
  };

  transition = async (req: Request, res: Response): Promise<void> => {
    const app = await this.service.transition(
      req.params.id!,
      req.body as TransitionInput,
      this.principal(req),
    );
    res.json({ data: toApplicationDTO(app) });
  };

  applyAction = async (req: Request, res: Response): Promise<void> => {
    const app = await this.service.applyAction(
      req.params.id!,
      req.body as ActionInput,
      this.principal(req),
    );
    res.json({ data: toApplicationDTO(app) });
  };

  addNote = async (req: Request, res: Response): Promise<void> => {
    const app = await this.service.addNote(
      req.params.id!,
      req.body as AddNoteInput,
      this.principal(req),
    );
    res.status(201).json({ data: toApplicationDTO(app) });
  };

  addDocument = async (req: Request, res: Response): Promise<void> => {
    const app = await this.service.addDocument(
      req.params.id!,
      req.body as UploadDocumentInput,
      this.principal(req),
    );
    res.status(201).json({ data: toApplicationDTO(app) });
  };

  available = async (req: Request, res: Response): Promise<void> => {
    const data = await this.service.getAvailable(req.params.id!, this.principal(req));
    res.json({ data });
  };

  runAssessment = async (req: Request, res: Response): Promise<void> => {
    const app = await this.service.runAIAssessment(req.params.id!);
    res.json({ data: toApplicationDTO(app) });
  };
}
