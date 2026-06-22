import { Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { Role } from 'src/app/role/role.enum';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class TokenService {

  private readonly accessTokenKey = 'accessToken';
  private readonly refreshTokenKey = 'refreshToken';

  constructor(private cookieService: CookieService, private router: Router) {}

  /**
   * Stores the access and refresh tokens in cookies.
   * ✅ Fixed: removed secure:true — doesn't work on http://localhost
   */
  storeTokens(accessToken: string, refreshToken: string): void {
    if (!accessToken || !refreshToken) {
      console.error('Cannot store tokens: One or both tokens are undefined');
      return;
    }
    const expirationDate = new Date();
    expirationDate.setDate(expirationDate.getDate() + 1);

    // ✅ secure: false for localhost (http), SameSite: Lax for compatibility
    this.cookieService.set(this.accessTokenKey, accessToken, expirationDate, '/', undefined, false, 'Lax');
    this.cookieService.set(this.refreshTokenKey, refreshToken, expirationDate, '/', undefined, false, 'Lax');
  }

  /**
   * Checks if a valid (non-expired) token exists.
   */
  hasValidToken(): boolean {
    const token = this.getAccessToken();
    if (!token) return false;

    try {
      const decoded: any = this.decodeToken(token);

      // ✅ If token has no expiration field, treat as valid
      if (!decoded?.exp) return true;

      const currentTime = Math.floor(Date.now() / 1000);
      return currentTime < decoded.exp;

    } catch (error) {
      return false;
    }
  }

  /**
   * Gets the username from the token (sub or username field).
   */
  getUsername(): string | null {
    const token = this.getAccessToken();
    if (!token) return null;

    try {
      const decoded: any = this.decodeToken(token);
      return decoded?.sub || decoded?.username || null;
    } catch {
      return null;
    }
  }

  /** Sets access token in cookie */
setAccessToken(token: string): void {

  // ✅ COOKIE
  this.cookieService.set(
    this.accessTokenKey,
    token,
    undefined,
    '/',
    undefined,
    false,
    'Lax'
  );

  // ✅ BACKUP (CRITICAL FIX)
  localStorage.setItem(this.accessTokenKey, token);
}

  /** Sets refresh token in cookie */
  setRefreshToken(refreshToken: string): void {
    // ✅ secure: false for localhost
    this.cookieService.set(this.refreshTokenKey, refreshToken, undefined, '/', undefined, false, 'Lax');
  }

  /**
   * Retrieves the stored access token.
   */
getAccessToken(): string | null {
  return this.cookieService.get(this.accessTokenKey)
      || localStorage.getItem(this.accessTokenKey)
      || null;
}

  /**
   * Retrieves the stored refresh token.
   */
  getRefreshToken(): string | null {
    const token = this.cookieService.get(this.refreshTokenKey);
    return token ? token : null;
  }

  /**
   * Clears all stored tokens from cookies and localStorage.
   * ✅ Fixed: delete with all possible path/domain combos to ensure removal
   */
  clearTokens(): void {
    // Delete with path
    this.cookieService.delete(this.accessTokenKey, '/');
    this.cookieService.delete(this.refreshTokenKey, '/');

    // Delete without path (fallback)
    this.cookieService.delete(this.accessTokenKey);
    this.cookieService.delete(this.refreshTokenKey);

    // ✅ Also clear from localStorage in case anything was stored there
    localStorage.removeItem(this.accessTokenKey);
    localStorage.removeItem(this.refreshTokenKey);
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
  }

  /**
   * Decodes a JWT token and returns the payload.
   */
  decodeToken(token: string): any {
    try {
      const payload = token.split('.')[1];
      return JSON.parse(atob(payload));
    } catch {
      return null;
    }
  }

  /**
   * Gets the user role from localStorage (preferred) or decoded token.
   */
  getUserRole(): Role | null {
    // Prefer the saved role from localStorage
    const storedRole = localStorage.getItem('role');
    if (storedRole) return storedRole as Role;

    // Fallback to token decode
    const token = this.getAccessToken();
    if (!token) return null;

    const decoded = this.decodeToken(token);
    const roles = decoded?.roles || [decoded?.role];
    if (roles?.length) return this.mapServerRoleToClientRole(roles[0]);
    return null;
  }

  /**
   * Checks if the access token has expired.
   */
  isAccessTokenExpired(): boolean {
    const token = this.getAccessToken();
    if (!token) return true;

    try {
      const decodedToken = this.decodeToken(token);
      const expirationTime = decodedToken?.exp;
      if (!expirationTime) return true;

      const currentTime = Math.floor(Date.now() / 1000);
      return currentTime >= expirationTime;
    } catch (error) {
      console.error('Error decoding token for expiration check', error);
      return true;
    }
  }

  /**
   * Clears tokens if expired.
   */
  clearExpiredTokens(): void {
    if (this.isAccessTokenExpired()) {
      console.log('Access token expired, clearing tokens');
      this.clearTokens();
    }
  }

  isAdmin(): boolean {
    return this.getUserRole() === Role.Admin;
  }

  isManager(): boolean {
    return this.getUserRole() === Role.Manager;
  }

  isEmployee(): boolean {
    return this.getUserRole() === Role.User;
  }

  isorganizer(): boolean {
    return this.getUserRole() === Role.Organizer;
  }

  getRoles(): string[] {
    const token = this.getAccessToken();
    if (!token) return [];
    const decoded = this.decodeToken(token);
    return decoded?.roles || [decoded?.role] || [];
  }

  /**
   * Maps server role strings to client Role enum.
   */
  public mapServerRoleToClientRole(serverRole: string): Role | null {
    switch (serverRole) {
      case 'ROLE_ADMIN':
        return Role.Admin;
      case 'ROLE_INSTRUCTOR':
        return Role.Instructor;
      case 'ROLE_USER':
        return Role.User;
      case 'ROLE_MGR':
        return Role.Manager;
      case 'ROLE_ORG':
        return Role.Organizer;
      default:
        return null;
    }
  }
}