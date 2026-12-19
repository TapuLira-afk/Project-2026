import { RenderMode, type ServerRoute } from '@angular/ssr';

export const serverRoutes = [
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
] satisfies ServerRoute[];
