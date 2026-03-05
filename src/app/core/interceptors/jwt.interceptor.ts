import {
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { catchError, switchMap, filter, take } from 'rxjs/operators';
import { inject } from '@angular/core';
import { AuthService } from '../services/authservice/auth.service';
import { TokenService } from '../services/tokenservice/token.service';

// ✅ move these OUTSIDE
let isRefreshing = false;
const refreshTokenSubject = new BehaviorSubject<string | null>(null);

export const jwtInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
): Observable<HttpEvent<any>> => {

  const authService = inject(AuthService);
  const tokenService = inject(TokenService);

  const accessToken = tokenService.getAccessToken();

  if (accessToken) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {

      if (error.status === 401 && authService.hasRefreshToken()) {

        if (!isRefreshing) {
          isRefreshing = true;
          refreshTokenSubject.next(null);

          return authService.refreshAccessToken().pipe(
            switchMap((response: any) => {
              isRefreshing = false;

              const newToken = response?.accessToken;
              if (!newToken) {
                authService.logout();
                return throwError(() => error);
              }

              tokenService.storeTokens(
                newToken,
                tokenService.getRefreshToken()!
              );

              refreshTokenSubject.next(newToken);

              return next(
                req.clone({
                  setHeaders: {
                    Authorization: `Bearer ${newToken}`,
                  },
                })
              );
            }),
            catchError(() => {
              isRefreshing = false;
              authService.logout();
              return throwError(() => error);
            })
          );

        } else {
          return refreshTokenSubject.pipe(
            filter(token => token !== null),
            take(1),
            switchMap(token =>
              next(
                req.clone({
                  setHeaders: {
                    Authorization: `Bearer ${token}`,
                  },
                })
              )
            )
          );
        }
      }

      return throwError(() => error);
    })
  );
};