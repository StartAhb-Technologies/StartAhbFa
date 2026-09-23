import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class WebSocketService {

  private stompClient: Client | null = null;

  private connected = false;
  private currentMeetingId = '';

  private messageSubject = new Subject<any>();
  private chatSubject = new Subject<any>();
  private participantSubject = new Subject<any>();
  private signalSubject = new Subject<any>();

  private connectedSubject = new BehaviorSubject<boolean>(false);

  connected$ = this.connectedSubject.asObservable();

  connect(meetingId: string): void {

    if (this.connected && this.currentMeetingId === meetingId) {
      return;
    }

    this.disconnect();

    this.currentMeetingId = meetingId;

    const wsUrl = `${environment.baseUrl}/ws`;

    // CHANGE THIS KEY IF YOUR APPLICATION USES ANOTHER KEY
    const token = localStorage.getItem('token');

    console.log('WebSocket URL:', wsUrl);
    console.log('JWT token exists:', !!token);

    if (!token) {
      console.error('❌ JWT token not found in localStorage');
      return;
    }

    this.stompClient = new Client({

      webSocketFactory: () => new SockJS(wsUrl),

      connectHeaders: {
        Authorization: `Bearer ${token}`
      },

      reconnectDelay: 5000,

      debug: (message: string) => {
        console.log('STOMP:', message);
      },

      onConnect: () => {

        this.connected = true;
        this.connectedSubject.next(true);

        console.log('🟢 STOMP connected:', meetingId);

        // -----------------------------
        // WEBRTC SIGNAL
        // -----------------------------
        this.stompClient?.subscribe(
          `/topic/meeting/${meetingId}/signal`,
          (message: IMessage) => {

            let body: any = message.body;

            try {
              body = JSON.parse(message.body);
            } catch {}

            console.log('📡 WebRTC signal received:', body);

            this.signalSubject.next(body);
            this.messageSubject.next(body);
          }
        );

        // -----------------------------
        // CHAT
        // -----------------------------
        this.stompClient?.subscribe(
          `/topic/meeting/${meetingId}/chat`,
          (message: IMessage) => {

            let body: any = message.body;

            try {
              body = JSON.parse(message.body);
            } catch {}

            console.log('💬 Chat received:', body);

            this.chatSubject.next(body);
            this.messageSubject.next(body);
          }
        );

        // -----------------------------
        // PARTICIPANTS
        // -----------------------------
        this.stompClient?.subscribe(
          `/topic/meeting/${meetingId}/participants`,
          (message: IMessage) => {

            let body: any = message.body;

            try {
              body = JSON.parse(message.body);
            } catch {}

            console.log('👥 Participant update:', body);

            this.participantSubject.next(body);
            this.messageSubject.next(body);
          }
        );

        // -----------------------------
        // PEOPLE
        // -----------------------------
        this.stompClient?.subscribe(
          `/topic/meeting/${meetingId}/people`,
          (message: IMessage) => {

            let body: any = message.body;

            try {
              body = JSON.parse(message.body);
            } catch {}

            this.participantSubject.next(body);
            this.messageSubject.next(body);
          }
        );
      },

      onStompError: (frame) => {

        console.error(
          '❌ STOMP broker error:',
          frame.headers['message']
        );

        console.error(
          'Details:',
          frame.body
        );

        this.connected = false;
        this.connectedSubject.next(false);
      },

      onWebSocketError: (error) => {

        console.error('❌ WebSocket error:', error);

        this.connected = false;
        this.connectedSubject.next(false);
      },

      onWebSocketClose: () => {

        this.connected = false;
        this.connectedSubject.next(false);

        console.log('🔴 WebSocket disconnected');
      }
    });

    this.stompClient.activate();
  }

  // -----------------------------
  // CHAT
  // -----------------------------
  sendChatMessage(
    meetingId: string,
    message: any
  ): void {

    this.sendMessage(
      `/app/meeting/${meetingId}/chat`,
      message
    );
  }

  // -----------------------------
  // PARTICIPANT ACTION
  // -----------------------------
  sendParticipantAction(
    meetingId: string,
    action: any
  ): void {

    this.sendMessage(
      `/app/meeting/${meetingId}/participant-action`,
      action
    );
  }

  // -----------------------------
  // WEBRTC
  // -----------------------------
  sendWebRTCSignal(
    meetingId: string,
    signal: any
  ): void {

    this.sendMessage(
      `/app/meeting/${meetingId}/signal`,
      signal
    );
  }

  private sendMessage(
    destination: string,
    body: any
  ): void {

    if (!this.stompClient || !this.connected) {

      console.error(
        '❌ Cannot send. WebSocket not connected.'
      );

      return;
    }

    this.stompClient.publish({
      destination: destination,
      body: JSON.stringify(body)
    });

    console.log(
      '📤 STOMP sent:',
      destination,
      body
    );
  }

  onChatMessage(): Observable<any> {
    return this.chatSubject.asObservable();
  }

  onParticipantUpdate(): Observable<any> {
    return this.participantSubject.asObservable();
  }

  onSignal(): Observable<any> {
    return this.signalSubject.asObservable();
  }

  onMessage(): Observable<any> {
    return this.messageSubject.asObservable();
  }

 waitUntilConnected(timeoutMs: number = 10000): Promise<void> {

  if (this.connected) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {

    let timeoutId: ReturnType<typeof setTimeout>;

    const subscription =
      this.connected$.subscribe(connected => {

        if (connected) {

          clearTimeout(timeoutId);
          subscription.unsubscribe();

          resolve();
        }

      });

    timeoutId = setTimeout(() => {

      subscription.unsubscribe();

      reject(
        new Error(
          'WebSocket connection timed out after 10 seconds.'
        )
      );

    }, timeoutMs);

  });
}

  disconnect(): void {

    if (this.stompClient) {

      this.stompClient.deactivate();

      this.stompClient = null;
    }

    this.connected = false;
    this.connectedSubject.next(false);
    this.currentMeetingId = '';

    console.log('🔴 STOMP disconnected');
  }

  isConnected(): boolean {
    return this.connected;
  }
}