import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../core/api.service';
import { apiError } from '../../core/api-error';
import { I18nService, TranslatePipe } from '../../core/i18n';
import { ImportResult } from '../../core/models';

@Component({
  selector: 'app-import-dialog',
  imports: [MatDialogModule, MatButtonModule, MatIconModule, TranslatePipe],
  template: `
    <h2 mat-dialog-title>{{ 'imp.title' | t }}</h2>
    <mat-dialog-content>
      <p class="intro">
        {{ 'imp.intro' | t }}
      </p>

      <div class="format">
        <strong>{{ 'imp.fmt' | t }}</strong>
        <code>tipo,nit_contraparte,monto,fecha_emision,fecha_vencimiento,nro_factura</code>
        <code>cobrar,3365120015,15000,2026-09-18,2026-11-18,0815</code>
        <code>pagar,2874510019,8900,2026-09-15,2026-10-15,4621</code>
        <small>
          {{ 'imp.fmtNote' | t }}
        </small>
      </div>

      @if (!result()) {
        <button mat-stroked-button class="file-btn" (click)="fileInput.click()" [disabled]="uploading()">
          <mat-icon>{{ uploading() ? 'hourglass_empty' : 'upload_file' }}</mat-icon>
          {{ (uploading() ? 'imp.uploading' : 'imp.choose') | t }}
        </button>
        <input #fileInput type="file" accept=".csv" hidden (change)="upload($event)" />
      } @else {
        <div class="result">
          <div class="result-ok">
            <mat-icon>check_circle</mat-icon>
            <strong>{{ 'imp.imported' | t: { n: result()!.created } }}</strong>
          </div>
          @if (result()!.skipped.length > 0) {
            <p class="skipped-title">{{ 'imp.skipped' | t: { n: result()!.skipped.length } }}</p>
            <ul class="skipped">
              @for (s of result()!.skipped; track s.row) {
                <li>{{ 'imp.row' | t: { n: s.row } }}: {{ s.reason }}</li>
              }
            </ul>
          }
        </div>
      }

      @if (error()) {
        <p class="error" role="alert">{{ error() }}</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      @if (result()) {
        <button mat-flat-button (click)="close(true)">{{ 'imp.done' | t }}</button>
      } @else {
        <button mat-button (click)="close(false)">{{ 'imp.cancel' | t }}</button>
      }
    </mat-dialog-actions>
  `,
  styles: `
    .intro {
      margin: 0;
      color: var(--q-muted);
      line-height: 1.5;
    }
    .format {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 6px;
      margin: 20px 0;
      padding: 16px;
      border-radius: 10px;
      background: var(--q-mist);
      color: var(--q-text);
    }
    .format strong {
      font-weight: 560;
    }
    .format code {
      overflow-x: auto;
      font-size: 0.8125rem;
      white-space: pre;
    }
    .format small {
      margin-top: 4px;
      color: var(--q-muted);
      font-size: 0.875rem;
      line-height: 1.45;
    }
    .file-btn {
      width: 100%;
      height: 52px;
    }
    .result-ok {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--q-positive);
    }
    .skipped-title {
      margin: 16px 0 4px;
      color: var(--q-text);
    }
    .skipped {
      max-height: 160px;
      margin: 0;
      padding-left: 18px;
      overflow: auto;
      color: var(--q-danger);
      font-size: 0.875rem;
    }
    .error {
      margin: 12px 0 0;
      color: var(--q-danger);
    }
  `,
})
export class ImportDialogComponent {
  private readonly api = inject(ApiService);
  private readonly ref = inject(MatDialogRef<ImportDialogComponent>);
  private readonly i18n = inject(I18nService);

  readonly uploading = signal(false);
  readonly result = signal<ImportResult | null>(null);
  readonly error = signal<string | null>(null);

  upload(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.uploading.set(true);
    this.error.set(null);
    this.api.importObligationsCsv(file).subscribe({
      next: (r) => {
        this.uploading.set(false);
        this.result.set(r);
      },
      error: (err) => {
        this.uploading.set(false);
        this.error.set(apiError(err, this.i18n.t('imp.error')));
      },
    });
  }

  close(imported: boolean): void {
    this.ref.close(imported && (this.result()?.created ?? 0) > 0);
  }
}
