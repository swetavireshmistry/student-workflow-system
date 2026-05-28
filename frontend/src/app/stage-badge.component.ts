import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-stage-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="px-2 py-0.5 rounded text-[10px] font-mono" [class]="colorClass">{{ stage }}</span>
  `,
})
export class StageBadgeComponent {
  @Input({ required: true }) stage!: string;

  get colorClass(): string {
    if (this.stage === 'ENROLMENT') return 'bg-green-100 text-green-800';
    if (this.stage === 'APP_REJECTED' || this.stage === 'CLOSED_LOST') return 'bg-red-100 text-red-800';
    return 'bg-slate-200 text-slate-800';
  }
}
