import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  effect,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from './api.service';
import { PersonaService } from './persona.service';
import { StageBadgeComponent } from './stage-badge.component';
import type {
  ApplicationDTO,
  AvailableAction,
  AvailableTransition,
  DocumentType,
  NoteKind,
} from './types';

const DOC_TYPES: DocumentType[] = [
  'PASSPORT',
  'TRANSCRIPT',
  'IELTS',
  'STATEMENT_OF_PURPOSE',
  'RECOMMENDATION_LETTER',
  'FINANCIAL_PROOF',
];

@Component({
  selector: 'app-application-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, StageBadgeComponent],
  template: `
    @if (app(); as a) {
      <div class="space-y-4">
        <div class="rounded border bg-white p-4">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-lg font-semibold">{{ a.studentName }}</h2>
              <p class="text-sm text-slate-500">{{ a.course.name }} · {{ a.course.university }}</p>
            </div>
            <app-stage-badge [stage]="a.stage" />
          </div>
          @if (err()) {
            <div class="mt-3 rounded border border-red-300 bg-red-50 text-red-800 px-3 py-2 text-xs">
              {{ err() }}
            </div>
          }
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div class="rounded border bg-white p-4">
            <div class="flex items-center justify-between mb-3">
              <h3 class="font-semibold text-sm">Available transitions</h3>
            </div>
            @if (!available()?.transitions?.length) {
              <p class="text-sm text-slate-500">Terminal stage — no transitions.</p>
            }
            <ul class="space-y-2">
              @for (t of available()?.transitions ?? []; track t.to) {
                <li>
                  <button
                    (click)="doTransition(t.to)"
                    [disabled]="!t.allowed"
                    [title]="blockedTitle(t.blockedBy)"
                    class="w-full text-left rounded border px-3 py-2 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    <div class="flex items-center justify-between">
                      <span>→ {{ t.to }}</span>
                      @if (!t.allowed) {
                        <span class="text-xs text-red-700">blocked</span>
                      }
                    </div>
                    @if (!t.allowed && t.blockedBy[0]) {
                      <div class="text-[11px] text-red-700 mt-1">{{ t.blockedBy[0].message }}</div>
                    }
                  </button>
                </li>
              }
            </ul>
          </div>

          <div class="rounded border bg-white p-4">
            <div class="flex items-center justify-between mb-3">
              <h3 class="font-semibold text-sm">Contextual actions</h3>
            </div>
            <ul class="space-y-2">
              @for (act of available()?.actions ?? []; track act.type) {
                <li>
                  <button
                    (click)="doAction(act.type)"
                    [disabled]="!act.allowed"
                    [title]="blockedActionTitle(act.blockedBy)"
                    class="w-full text-left rounded border px-3 py-2 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    <div class="flex items-center justify-between">
                      <span>{{ act.type }}</span>
                      @if (!act.allowed) {
                        <span class="text-xs text-slate-400">unavailable</span>
                      }
                    </div>
                    <div class="text-[11px] text-slate-500">{{ act.description }}</div>
                  </button>
                </li>
              }
            </ul>
          </div>
        </div>

        <div class="rounded border bg-white p-4">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-semibold text-sm">Documents</h3>
          </div>
          <div class="flex flex-wrap gap-2 mb-3">
            @for (t of docTypes; track t) {
              <button (click)="doUpload(t)" class="text-xs rounded border px-2 py-1 hover:bg-slate-50">
                + {{ t }}
              </button>
            }
          </div>
          <ul class="space-y-1 text-sm">
            @if (a.documents.length === 0) {
              <li class="text-slate-500">None uploaded.</li>
            }
            @for (d of a.documents; track $index) {
              <li class="font-mono text-xs">{{ d.type }} — {{ d.filename }}</li>
            }
          </ul>
        </div>

        <div class="rounded border bg-white p-4">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-semibold text-sm">Notes</h3>
          </div>
          <form (submit)="doNote($event)" class="flex gap-2">
            <select [(ngModel)]="noteKind" name="kind" class="rounded border px-2 py-1 text-sm">
              <option value="GENERAL">GENERAL</option>
              <option value="REVIEW">REVIEW</option>
              <option value="INTERNAL">INTERNAL</option>
            </select>
            <input
              [(ngModel)]="noteBody"
              name="body"
              placeholder="Add a note…"
              class="flex-1 rounded border px-2 py-1 text-sm"
            />
            <button type="submit" class="rounded bg-slate-900 text-white px-3 py-1 text-sm">Add</button>
          </form>
          <ul class="space-y-2 mt-3">
            @for (n of a.notes; track $index) {
              <li class="text-sm border-l-2 pl-3 border-slate-300">
                <div class="text-xs text-slate-500">
                  <span class="font-mono">{{ n.kind }}</span> · {{ n.authorRole }} · {{ formatDate(n.createdAt) }}
                </div>
                <div>{{ n.body }}</div>
              </li>
            }
          </ul>
        </div>

        <div class="rounded border bg-white p-4">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-semibold text-sm">AI assessment</h3>
            <button (click)="doAssess()" class="text-xs rounded bg-slate-900 text-white px-2 py-1">
              Run assessment
            </button>
          </div>
          @if (a.aiAssessments.length === 0) {
            <p class="text-sm text-slate-500">No assessments yet.</p>
          }
          @for (assessment of latestAssessment(); track $index) {
            <div class="text-sm space-y-2">
              <div>
                <span class="text-xs text-slate-500">Recommendation: </span>
                <span class="font-mono">{{ assessment.recommendation }}</span>
                <span class="text-xs text-slate-400 ml-2">via {{ assessment.provider }}</span>
              </div>
              <div class="text-slate-700">{{ assessment.summary }}</div>
              @if (assessment.missingDocuments.length > 0) {
                <div class="text-xs">
                  <span class="font-medium">Missing:</span> {{ assessment.missingDocuments.join(', ') }}
                </div>
              }
              @if (assessment.risks.length > 0) {
                <ul class="text-xs space-y-1">
                  @for (r of assessment.risks; track $index) {
                    <li><span class="font-mono uppercase">{{ r.level }}</span> — {{ r.reason }}</li>
                  }
                </ul>
              }
            </div>
          }
        </div>

        <div class="rounded border bg-white p-4">
          <div class="flex items-center justify-between mb-3">
            <h3 class="font-semibold text-sm">History</h3>
          </div>
          <ul class="space-y-1 text-xs font-mono">
            @for (h of a.history; track $index) {
              <li>
                {{ formatDate(h.at) }} · {{ h.kind }} ·
                @if (h.kind === 'TRANSITION') {
                  {{ h.fromStage ?? '—' }} → {{ h.toStage }}
                } @else {
                  {{ h.actionType }}@if (h.toStage) { → {{ h.toStage }} }
                }
                · by {{ h.actorRole }}
              </li>
            }
          </ul>
        </div>
      </div>
    } @else {
      <div class="rounded border bg-white p-8 text-slate-500">Loading…</div>
    }
  `,
})
export class ApplicationDetailComponent implements OnChanges {
  @Input({ required: true }) applicationId!: string;
  @Output() changed = new EventEmitter<void>();

  private readonly api = inject(ApiService);
  private readonly personaService = inject(PersonaService);

  readonly app = signal<ApplicationDTO | null>(null);
  readonly available = signal<{ transitions: AvailableTransition[]; actions: AvailableAction[] } | null>(null);
  readonly err = signal<string | null>(null);
  noteKind: NoteKind = 'GENERAL';
  noteBody = '';
  readonly docTypes = DOC_TYPES;

  constructor() {
    let first = true;
    effect(
      () => {
        this.personaService.current();
        if (first) {
          first = false;
          return;
        }
        if (this.applicationId) {
          this.available.set(null);
          void this.load();
        }
      },
      { allowSignalWrites: true },
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['applicationId']) {
      this.app.set(null);
      this.available.set(null);
      void this.load();
    }
  }

  latestAssessment() {
    const a = this.app();
    return a ? a.aiAssessments.slice(-1) : [];
  }

  blockedTitle(blockedBy: { message: string }[]): string {
    return blockedBy.map((b) => b.message).join('\n');
  }

  blockedActionTitle(blockedBy: { message: string }[]): string {
    return blockedBy.map((b) => b.message).join('\n');
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleString();
  }

  async load(): Promise<void> {
    const id = this.applicationId;
    try {
      this.err.set(null);
      const [a, av] = await Promise.all([
        this.api.getApplication(id),
        this.api.available(id),
      ]);
      if (id !== this.applicationId) return;
      this.app.set(a);
      this.available.set(av);
    } catch (e) {
      if (id !== this.applicationId) return;
      this.err.set(extractMessage(e));
    }
  }

  async doTransition(to: string): Promise<void> {
    try {
      await this.api.transition(this.applicationId, { toStage: to });
      await this.load();
      this.changed.emit();
    } catch (e) {
      this.err.set(extractMessage(e));
    }
  }

  async doAction(type: string): Promise<void> {
    try {
      await this.api.applyAction(this.applicationId, { type });
      await this.load();
      this.changed.emit();
    } catch (e) {
      this.err.set(extractMessage(e));
    }
  }

  async doNote(e: Event): Promise<void> {
    e.preventDefault();
    if (!this.noteBody.trim()) return;
    try {
      await this.api.addNote(this.applicationId, { kind: this.noteKind, body: this.noteBody });
      this.noteBody = '';
      await this.load();
    } catch (e) {
      this.err.set(extractMessage(e));
    }
  }

  async doUpload(type: DocumentType): Promise<void> {
    try {
      await this.api.uploadDocument(this.applicationId, {
        type,
        filename: `${type.toLowerCase()}.pdf`,
      });
      await this.load();
    } catch (e) {
      this.err.set(extractMessage(e));
    }
  }

  async doAssess(): Promise<void> {
    try {
      await this.api.assess(this.applicationId);
      await this.load();
    } catch (e) {
      this.err.set(extractMessage(e));
    }
  }
}

function extractMessage(e: unknown): string {
  if (e && typeof e === 'object' && 'error' in e) {
    const errObj = (e as { error?: { error?: { message?: string } } }).error?.error;
    if (errObj?.message) return errObj.message;
  }
  return e instanceof Error ? e.message : 'Request failed';
}
