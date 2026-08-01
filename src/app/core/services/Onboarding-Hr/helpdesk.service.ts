import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Ticket, TicketDetails } from '../../../models/HR_Models/helpdesk-ticket.model';

@Injectable({
  providedIn: 'root',
})
export class HelpdeskService {

  // Base API URL
  private readonly helpdeskBaseUrl =
    `${environment.baseUrl}/api/helpdesk`;

  constructor(private readonly http: HttpClient) {}

  /**
   * Create a new helpdesk ticket.
   */
  createTicket(formData: FormData): Observable<Ticket> {
    return this.http.post<Ticket>(this.helpdeskBaseUrl, formData);
  }

  /**
   * Get logged-in employee tickets.
   * TODO: Add pagination support in Phase 2.
   * Example:
   * GET /api/helpdesk/my-tickets?page=0&size=10
   */
  getMyTickets(): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(`${this.helpdeskBaseUrl}/my-tickets`);
  }

  /**
   * Get ticket details by Ticket ID.
   */
  getTicket(ticketId: string): Observable<TicketDetails> {
    return this.http.get<TicketDetails>(
      `${this.helpdeskBaseUrl}/${encodeURIComponent(ticketId)}`
    );
  }

  /**
   * Get dashboard statistics.
   */
  getStats(): Observable<any> {
    return this.http.get<any>(`${this.helpdeskBaseUrl}/stats`);
  }

  /*
   * Phase 2
   * --------
   * Add Pagination
   *
   * getMyTickets(page: number, size: number) {
   *   return this.http.get(`${this.helpdeskBaseUrl}/my-tickets?page=${page}&size=${size}`);
   * }
   *
   * Add Search
   * Add Filter by Status
   * Add Filter by Priority
   * Add Sorting
   */
}