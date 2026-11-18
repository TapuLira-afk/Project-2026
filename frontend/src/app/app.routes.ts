import { Routes } from '@angular/router';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./components/pages/tab/tab').then(m => m.Tab),
    },
    {
        path: 'charts',
        loadComponent: () => import('./components/pages/page-charts/page-charts').then(m => m.PageCharts),
        providers: [
            provideCharts(withDefaultRegisterables()),
        ],
    },
    {
        path: 'history',
        loadComponent: () => import('./components/pages/page-history/page-history').then(m => m.PageHistory),
        providers: [
            provideCharts(withDefaultRegisterables()),
        ],
    },
];