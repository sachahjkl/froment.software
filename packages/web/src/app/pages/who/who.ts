import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { I18nService } from '@app/i18n.service';
import { AnchorLink } from '@shared/anchor-link/anchor-link';
import { contactMailto } from '@shared/contact-actions/contact-mailto';

type WhoLink = {
  href: string;
  label: string;
  detail: string;
  rel: string | null;
};

@Component({
  host: { class: 'page-container' },
  selector: 'app-who',
  standalone: true,
  imports: [AnchorLink],
  templateUrl: './who.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './who.scss',
})
export class Who {
  protected readonly i18n = inject(I18nService);

  // rel="me" says that these sites belong to the same person as this page.
  protected readonly links = computed<WhoLink[]>(() => [
    {
      href: 'https://sacha.house',
      label: 'sacha.house',
      detail: this.i18n.t('who.site'),
      rel: 'me',
    },
    { href: 'https://github.com/sachahjkl', label: 'github.com/sachahjkl', detail: '', rel: 'me' },
    {
      href: 'https://www.linkedin.com/in/sachafroment/',
      label: 'linkedin.com/in/sachafroment',
      detail: '',
      rel: 'me',
    },
    { href: contactMailto('', ''), label: 'contact@froment.software', detail: '', rel: null },
  ]);
}
