// src/app/interceptors/retry.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { retry, throwError, timer } from 'rxjs';

export const retryInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    retry({
      count: 2,
      delay: (err) => {
        // Solo reintenta en errores de red/5xx (cold start)
        return err.status === 0 || err.status >= 500 ? timer(5000) : throwError(() => err);
      }
    })
  );