import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { apiError } from '../../core/api-error';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService, TranslatePipe } from '../../core/i18n';
import { Sector } from '../../core/models';
import { AuthLayoutComponent } from './auth-layout.component';

const LEGAL_TYPES = [
  'SRL',
  'LTDA',
  'SA',
  'SCA',
  'SCS',
  'UNIPERSONAL',
  'SOC. COLECTIVA',
  'ASOC. ACCIDENTAL',
  'SUCURSAL',
  'OTRO',
];

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AuthLayoutComponent,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    TranslatePipe,
  ],
  templateUrl: './register.component.html',
  styleUrl: './auth-form.css',
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  private readonly router = inject(Router);

  readonly legalTypes = LEGAL_TYPES;
  readonly sectors = signal<Sector[]>([]);
  protected readonly points = ['auth.reg.li1', 'auth.reg.li2', 'auth.reg.li3'];
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly hidePassword = signal(true);

  readonly form = this.fb.nonNullable.group({
    company_name: ['', [Validators.required, Validators.minLength(2)]],
    nit: ['', [Validators.required, Validators.minLength(4)]],
    legal_type: ['SRL', Validators.required],
    sector_id: [0, [Validators.required, Validators.min(1)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  constructor() {
    this.api.getSectors().subscribe((s) => this.sectors.set(s));
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    const { email, password } = this.form.getRawValue();
    const enter = this.auth.login(email, password).pipe(
      switchMap(() => this.auth.loadCurrentUser()),
      map(() => '/dashboard'),
      // La cuenta ya existe: si la entrada automática falla, se ingresa a mano.
      catchError(() => of('/login')),
    );
    this.auth.register(this.form.getRawValue()).pipe(switchMap(() => enter)).subscribe({
      next: (path) => this.router.navigate([path]),
      error: (err) => {
        this.loading.set(false);
        this.error.set(apiError(err, this.i18n.t('reg.error')));
      },
    });
  }
}
