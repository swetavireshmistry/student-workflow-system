import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { StageBadgeComponent } from './stage-badge.component';
import type { ApplicationDTO } from './types';

@Component({
  selector: 'app-application-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StageBadgeComponent],
  template: `
    <div class="rounded border bg-white">
      <div class="px-4 py-2 border-b flex items-center justify-between">
        <h2 class="font-semibold">Applications</h2>
        <button (click)="refresh.emit()" class="text-xs text-slate-500 hover:text-slate-900">refresh</button>
      </div>
      <ul class="divide-y max-h-[60vh] overflow-auto">
        @if (apps.length === 0) {
          <li class="px-4 py-6 text-sm text-slate-500">No applications.</li>
        }
        @for (a of apps; track a.id) {
          <li
            (click)="select.emit(a.id)"
            class="px-4 py-3 cursor-pointer hover:bg-slate-50"
            [class.bg-slate-100]="selectedId === a.id"
          >
            <div class="flex items-center justify-between">
              <div class="text-sm font-medium">{{ a.studentName }}</div>
              <app-stage-badge [stage]="a.stage" />
            </div>
            <div class="text-xs text-slate-500">{{ a.course.name }} · {{ a.course.university }}</div>
          </li>
        }
      </ul>
    </div>
  `,
})
export class ApplicationListComponent {
  @Input() apps: ApplicationDTO[] = [];
  @Input() selectedId: string | null = null;
  @Output() select = new EventEmitter<string>();
  @Output() refresh = new EventEmitter<void>();
}
