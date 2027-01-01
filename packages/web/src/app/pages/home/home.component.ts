import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '@app/i18n.service';
import { releases } from '@app/releases';
import { Icon } from '@shared/icon/icon';
import { LocalizedDatePipe } from '@shared/localized-date/localized-date-pipe';
import { NewLabel } from '@shared/new-label/new-label';

const contactAddress = 'contact@froment.software';

const newsVersions = 3;
const newsLeads = 3;

// The bold summary that starts each entry, as plain text.
const summary = (entry: string): string => /^\*\*(.+?)\*\*/.exec(entry)?.[1] ?? entry;

// The latest versions, each with the summaries of its first entries.
const news = releases.slice(0, newsVersions).map((release) => {
  const entries = release.sections.flatMap((section) => section.entries);
  return {
    version: release.version,
    date: release.date,
    leads: entries.slice(0, newsLeads).map(summary),
    more: Math.max(0, entries.length - newsLeads),
  };
});

type Project = {
  name: string;
  description: string;
  cta: string;
  href: string;
  image: string;
};

@Component({
  selector: 'app-home',
  imports: [Icon, LocalizedDatePipe, NewLabel, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly news = news;
  protected readonly contactAddress = contactAddress;
  protected readonly contactHref = `mailto:${contactAddress}`;

  protected moreLabel(count: number): string {
    return this.i18n.tf('home.news.more', { count });
  }

  // Atelier lists the same apps on Mac, where users install them manually.
  protected readonly suite = computed<readonly Project[]>(() => [
    {
      name: 'Atelier',
      description: this.i18n.t('home.projects.atelier.desc'),
      cta: this.i18n.t('home.projects.atelier.cta'),
      href: 'https://froment.software/atelier/',
      image: '/projects/atelier.png',
    },
    {
      name: this.i18n.t('home.projects.tower.name'),
      description: this.i18n.t('home.projects.tower.desc'),
      cta: this.i18n.t('home.projects.tower.cta'),
      href: 'https://froment.software/tower/',
      image: '/projects/tower.png',
    },
    {
      name: 'Papier',
      description: this.i18n.t('home.projects.papier.desc'),
      cta: this.i18n.t('home.projects.papier.cta'),
      href: 'https://froment.software/papier/',
      image: '/projects/papier.png',
    },
    {
      name: 'Classeur',
      description: this.i18n.t('home.projects.classeur.desc'),
      cta: this.i18n.t('home.projects.classeur.cta'),
      href: 'https://froment.software/classeur/',
      image: '/projects/classeur.png',
    },
    {
      name: 'Inspecteur',
      description: this.i18n.t('home.projects.inspecteur.desc'),
      cta: this.i18n.t('home.projects.inspecteur.cta'),
      href: 'https://froment.software/inspecteur/',
      image: '/projects/inspecteur.png',
    },
    {
      name: 'Cliche',
      description: this.i18n.t('home.projects.cliche.desc'),
      cta: this.i18n.t('home.projects.cliche.cta'),
      href: 'https://froment.software/cliche/',
      image: '/projects/cliche.png',
    },
    {
      name: 'Feuille',
      description: this.i18n.t('home.projects.feuille.desc'),
      cta: this.i18n.t('home.projects.feuille.cta'),
      href: 'https://froment.software/feuille/',
      image: '/projects/feuille.png',
    },
    {
      name: 'Plume',
      description: this.i18n.t('home.projects.plume.desc'),
      cta: this.i18n.t('home.projects.plume.cta'),
      href: 'https://froment.software/plume/',
      image: '/projects/plume.png',
    },
    {
      name: 'Galerie',
      description: this.i18n.t('home.projects.galerie.desc'),
      cta: this.i18n.t('home.projects.galerie.cta'),
      href: 'https://froment.software/galerie/',
      image: '/projects/galerie.png',
    },
    {
      name: 'Ardoise',
      description: this.i18n.t('home.projects.ardoise.desc'),
      cta: this.i18n.t('home.projects.ardoise.cta'),
      href: 'https://froment.software/ardoise/',
      image: '/projects/ardoise.png',
    },
  ]);
}
