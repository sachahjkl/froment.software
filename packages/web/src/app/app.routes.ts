import { inject } from '@angular/core';
import { isSupportedLanguage, type Language } from '@froment/l10n';
import { CanMatchFn, RedirectCommand, ResolveFn, Router, Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { policies } from './pages/policy/policy-documents';
import { I18nService } from './i18n.service';

export const languageCanMatch: CanMatchFn = (_route, segments) =>
  isSupportedLanguage(segments[0]?.path);

export const languageResolver: ResolveFn<Language> = (route) => {
  const language = route.paramMap.get('language');
  if (!isSupportedLanguage(language)) {
    return new RedirectCommand(inject(Router).parseUrl('/en'));
  }

  inject(I18nService).setLanguage(language);
  return language;
};

const notFoundData = {
  titleKey: 'page.not_found' as const,
  descriptionKey: 'page.description.not_found' as const,
  robots: 'noindex, nofollow',
};

const localizedChildren: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: HomeComponent,
    data: {
      shell: 'landing',
      titleKey: 'page.home',
      descriptionKey: 'page.description.home',
    },
  },
  {
    path: 'services/creation',
    loadComponent: () =>
      import('./pages/service-detail/service-detail').then((module) => module.ServiceDetail),
    data: {
      offer: 'creation',
      titleKey: 'page.service.creation',
      descriptionKey: 'page.description.service.creation',
    },
  },
  {
    path: 'services/renovation',
    loadComponent: () =>
      import('./pages/service-detail/service-detail').then((module) => module.ServiceDetail),
    data: {
      offer: 'renovation',
      titleKey: 'page.service.renovation',
      descriptionKey: 'page.description.service.renovation',
    },
  },
  {
    path: 'tools',
    loadComponent: () =>
      import('./pages/tools/tools.component').then((module) => module.ToolsComponent),
    data: { titleKey: 'page.products', descriptionKey: 'page.description.products' },
  },
  {
    path: 'who',
    loadComponent: () => import('./pages/who/who').then((module) => module.Who),
    data: { titleKey: 'page.who', descriptionKey: 'page.description.who' },
  },
  {
    path: 'notes',
    loadComponent: () => import('./pages/notes/notes').then((module) => module.Notes),
    data: { titleKey: 'page.notes', descriptionKey: 'page.description.notes' },
  },
  {
    path: 'notes/:slug',
    loadComponent: () => import('./pages/note/note').then((module) => module.Note),
  },
  {
    path: 'changelog',
    loadComponent: () => import('./pages/changelog/changelog').then((module) => module.Changelog),
    data: { titleKey: 'page.changelog', descriptionKey: 'page.description.changelog' },
  },
  {
    path: 'legal',
    loadComponent: () => import('./pages/policy/policy-page').then((module) => module.PolicyPage),
    data: {
      policy: policies.legal,
      titleKey: 'page.legal',
      descriptionKey: 'page.description.legal',
    },
  },
  {
    path: 'privacy',
    loadComponent: () => import('./pages/policy/policy-page').then((module) => module.PolicyPage),
    data: {
      policy: policies.privacy,
      titleKey: 'page.privacy',
      descriptionKey: 'page.description.privacy',
    },
  },
  {
    path: 'cookies',
    loadComponent: () => import('./pages/policy/policy-page').then((module) => module.PolicyPage),
    data: {
      policy: policies.cookies,
      titleKey: 'page.cookies',
      descriptionKey: 'page.description.cookies',
    },
  },
  {
    path: 'version',
    loadComponent: () => import('./pages/version/version').then((module) => module.Version),
    data: {
      shell: 'standalone',
      titleKey: 'page.version',
      descriptionKey: 'page.description.version',
    },
  },
  {
    path: '404',
    loadComponent: () =>
      import('./pages/not-found/not-found.component').then((module) => module.NotFoundComponent),
    data: notFoundData,
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found/not-found.component').then((module) => module.NotFoundComponent),
    data: notFoundData,
  },
];

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'en',
    pathMatch: 'full',
  },
  {
    path: ':language',
    canMatch: [languageCanMatch],
    resolve: { language: languageResolver },
    children: localizedChildren,
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found/not-found.component').then((module) => module.NotFoundComponent),
    data: notFoundData,
  },
];
