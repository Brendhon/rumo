import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: $localize`:@@underConstruction.pageTitle:Rumo — em construção`,
    loadComponent: () =>
      import('./under-construction/under-construction').then((m) => m.UnderConstruction),
  },
  { path: '**', redirectTo: '' },
];
