import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { I18nService } from '../../core/i18n';
import { SeenDirective } from '../../shared/motion';
import { QuadraWordmarkComponent } from '../../shared/quadra-wordmark.component';
import { Ring3dComponent } from '../../shared/ring-3d/ring-3d.component';
import { RingFieldComponent } from '../../shared/ring-field.component';
import { ActaSheetComponent } from './acta-sheet.component';
import { CeilingComponent } from './ceiling.component';
import { CircleComponent } from './circle.component';
import { LANDING } from './landing.content';
import { SectorsComponent } from './sectors.component';

@Component({
  selector: 'app-landing',
  imports: [
    NgTemplateOutlet,
    RouterLink,
    ActaSheetComponent,
    CeilingComponent,
    CircleComponent,
    QuadraWordmarkComponent,
    Ring3dComponent,
    RingFieldComponent,
    SectorsComponent,
    SeenDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css',
})
export class LandingComponent {
  protected readonly auth = inject(AuthService);
  private readonly i18n = inject(I18nService);

  protected readonly copy = computed(() => LANDING[this.i18n.lang()]);
  /** El título partido en dos para pintar solo el final. */
  protected readonly headline = computed(() => {
    const { title, accent } = this.copy().hero;
    return title.slice(0, title.length - accent.length);
  });
  protected readonly homeLink = computed(() => (this.auth.isAdmin() ? '/admin' : '/dashboard'));
}
