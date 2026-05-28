import { ApplicationRepository, type PagedResult } from './application.repository.js';
import type { ApplicationDocument } from './application.model.js';
import type {
  CreateApplicationInput,
  TransitionInput,
  ActionInput,
  AddNoteInput,
  UploadDocumentInput,
} from './application.validators.js';
import { WorkflowEngine } from '@/modules/workflow/workflow.engine.js';
import { ActionEngine } from '@/modules/action/action.engine.js';
import { ACTIONS_CONFIG } from '@/config/actions.config.js';
import { AI_TRIGGER_STAGES } from '@/config/workflow.config.js';
import { AIService } from '@/modules/ai/ai.service.js';
import type { AvailableTransition } from '@/modules/workflow/workflow.types.js';
import type { AvailableAction } from '@/modules/action/action.types.js';
import type { Principal } from '@/modules/auth/auth.types.js';
import { ForbiddenError, NotFoundError } from '@/shared/errors/app-error.js';
import { logger } from '@/shared/logger/logger.js';

export class ApplicationService {
  constructor(
    private readonly repo: ApplicationRepository = new ApplicationRepository(),
    private readonly workflow: WorkflowEngine = new WorkflowEngine(),
    private readonly actions: ActionEngine = new ActionEngine(),
    private readonly ai: AIService = new AIService(),
  ) {}

  async create(input: CreateApplicationInput, principal: Principal): Promise<ApplicationDocument> {
    return this.repo.create({
      ...input,
      stage: 'NEW_APP',
      ownerAgentId: principal.id,
      history: [
        {
          kind: 'TRANSITION',
          toStage: 'NEW_APP',
          actorId: principal.id,
          actorRole: principal.role,
          at: new Date(),
        },
      ],
    });
  }

  async list(
    principal: Principal,
    opts: { stage?: ApplicationDocument['stage']; page: number; pageSize: number },
  ): Promise<PagedResult<ApplicationDocument>> {
    const ownerAgentId = principal.role === 'AGENT' ? principal.id : undefined;
    return this.repo.list({ ownerAgentId, stage: opts.stage }, { page: opts.page, pageSize: opts.pageSize });
  }

  async getById(id: string, principal: Principal): Promise<ApplicationDocument> {
    const app = await this.repo.findById(id);
    if (!app) throw new NotFoundError('Application', id);
    this.assertReadable(app, principal);
    return app;
  }

  async transition(id: string, input: TransitionInput, principal: Principal): Promise<ApplicationDocument> {
    const app = await this.repo.findById(id);
    if (!app) throw new NotFoundError('Application', id);

    await this.workflow.validateTransition(app, input.toStage, principal);

    const fromStage = app.stage;
    app.stage = input.toStage;
    app.history.push({
      kind: 'TRANSITION',
      fromStage,
      toStage: input.toStage,
      actorId: principal.id,
      actorRole: principal.role,
      reason: input.reason,
      at: new Date(),
    });

    await this.repo.save(app);

    if (AI_TRIGGER_STAGES.includes(input.toStage)) {
      void this.runAIAssessment(app.id).catch((err) =>
        logger.error({ err, appId: app.id }, 'Async AI assessment failed'),
      );
    }

    return app;
  }

  async applyAction(id: string, input: ActionInput, principal: Principal): Promise<ApplicationDocument> {
    const app = await this.repo.findById(id);
    if (!app) throw new NotFoundError('Application', id);

    await this.actions.validateAction(app, input.type, principal);

    const cfg = ACTIONS_CONFIG[input.type];
    const fromStage = app.stage;

    if (cfg.resultingStage) {
      app.stage = cfg.resultingStage;
    }

    app.history.push({
      kind: 'ACTION',
      fromStage,
      toStage: cfg.resultingStage,
      actionType: input.type,
      actorId: principal.id,
      actorRole: principal.role,
      reason: input.reason,
      at: new Date(),
    });

    return this.repo.save(app);
  }

  async getAvailable(
    id: string,
    principal: Principal,
  ): Promise<{ transitions: AvailableTransition[]; actions: AvailableAction[] }> {
    const app = await this.repo.findById(id);
    if (!app) throw new NotFoundError('Application', id);
    this.assertReadable(app, principal);

    const [transitions, actions] = await Promise.all([
      this.workflow.getAvailableTransitions(app, principal),
      this.actions.getAvailableActions(app, principal),
    ]);
    return { transitions, actions };
  }

  async addNote(id: string, input: AddNoteInput, principal: Principal): Promise<ApplicationDocument> {
    const app = await this.repo.findById(id);
    if (!app) throw new NotFoundError('Application', id);
    this.assertReadable(app, principal);

    if (input.kind === 'REVIEW' && principal.role !== 'ADMISSION_OFFICER') {
      throw new ForbiddenError('Only ADMISSION_OFFICER can add REVIEW notes');
    }

    app.notes.push({
      authorId: principal.id,
      authorRole: principal.role,
      kind: input.kind,
      body: input.body,
      createdAt: new Date(),
    });
    return this.repo.save(app);
  }

  async addDocument(
    id: string,
    input: UploadDocumentInput,
    principal: Principal,
  ): Promise<ApplicationDocument> {
    const app = await this.repo.findById(id);
    if (!app) throw new NotFoundError('Application', id);
    this.assertReadable(app, principal);

    app.documents.push({
      type: input.type,
      filename: input.filename,
      uploadedBy: principal.id,
      uploadedAt: new Date(),
    });
    return this.repo.save(app);
  }

  async runAIAssessment(id: string): Promise<ApplicationDocument> {
    const app = await this.repo.findById(id);
    if (!app) throw new NotFoundError('Application', id);

    const result = await this.ai.assess({
      applicationId: app.id,
      stage: app.stage,
      student: {
        fullName: app.studentName,
        nationality: app.nationality,
        ieltsScore: app.ieltsScore,
        gpa: app.gpa,
      },
      course: app.course,
      documents: app.documents.map((d) => ({ type: d.type, uploadedAt: d.uploadedAt })),
    });

    app.aiAssessments.push({
      stage: app.stage,
      provider: result.provider,
      recommendation: result.recommendation,
      summary: result.summary,
      missingDocuments: [...result.missingDocuments],
      risks: result.risks.map((r) => ({ level: r.level, reason: r.reason })),
      assessedAt: new Date(result.assessedAt),
    });

    return this.repo.save(app);
  }

  private assertReadable(app: ApplicationDocument, principal: Principal): void {
    if (principal.role === 'AGENT' && app.ownerAgentId !== principal.id) {
      throw new ForbiddenError('Agents may only access their own applications');
    }
  }
}
