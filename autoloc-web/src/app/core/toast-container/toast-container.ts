import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../toast.service';
@Component({
  selector: 'app-toast-container',
  template: `
    <div class="fixed bottom-4 right-4 z-[100] flex w-80 flex-col gap-2" aria-live="polite">
      @for (t of service.toasts(); track t.id) {
        <div role="status" class="flex items-start justify-between rounded-lg px-4 py-3 text-white shadow-lg" [class]="t.type === 'succes' ? 'bg-green-600' : 'bg-red-600'">
          <span>{{ t.texte }}</span>
          <button type="button" class="ml-3 font-bold" (click)="service.fermer(t.id)">×</button>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastContainer { protected readonly service = inject(ToastService); }