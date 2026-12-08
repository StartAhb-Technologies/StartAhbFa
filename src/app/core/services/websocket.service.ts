import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { environment } from 'src/environments/environment';
import { TokenService } from './tokenservice/token.service';

@Injectable({ providedIn: 'root' })
export class WebSocketService {
  private stompClient: Client | null = null;
  private connected = false;
  private currentMeetingId = '';
  private subscriptions: StompSubscription[] = [];

  private messageSubject = new Subject<any>();
  private chatSubject = new Subject<any>();
  private participantSubject = new Subject<any>();
  private signalSubject = new Subject<any>();
  private connectedSubject = new BehaviorSubject<boolean>(false);

  connected$ = this.connectedSubject.asObservable();

  constructor(private tokenService: TokenService) {}

  connect(meetingId: string): void {
    const id = String(meetingId || '').trim();

    if (!id) {
      console.error('❌ Cannot connect WebSocket: meetingId is empty');
      return;
    }

    if (
      this.connected &&
      this.stompClient?.connected &&
      this.currentMeetingId === id
    ) {
      console.log('🟢 WebSocket already connected:', id);
      return;
    }

    this.disconnect();
    this.currentMeetingId = id;

    const wsUrl = `${environment.baseUrl}/ws`;
    const token = this.getTokenSafely();

    console.log('🔌 STOMP CONNECTION START', {
      wsUrl,
      meetingId: id,
      tokenExists: !!token
    });

    if (!token) {
      console.error('❌ JWT token not found. WebSocket connection cancelled.');
      return;
    }

    this.stompClient = new Client({
      webSocketFactory: () => new SockJS(wsUrl),
      connectHeaders: {
        Authorization: `Bearer ${token}`
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,

      debug: (message: string) => {
        console.log('STOMP:', message);
      },

      onConnect: () => {
        this.connected = true;
        this.connectedSubject.next(true);
        console.log('🟢 STOMP CONNECTED SUCCESSFULLY:', id);
        this.subscribeToMeeting(id);
      },

      onStompError: (frame) => {
        console.error(
          '❌ STOMP BROKER ERROR:',
          frame.headers['message'],
          frame.body
        );
        this.connected = false;
        this.connectedSubject.next(false);
      },

      onWebSocketError: (error) => {
        console.error('❌ WEBSOCKET ERROR:', error);
        this.connected = false;
        this.connectedSubject.next(false);
      },

      onWebSocketClose: (event) => {
        console.warn('🔴 WEBSOCKET CLOSED:', event);
        this.connected = false;
        this.connectedSubject.next(false);
      }
    });

    try {
      this.stompClient.activate();
    } catch (error) {
      console.error('❌ Failed to activate STOMP client:', error);
      this.connected = false;
      this.connectedSubject.next(false);
    }
  }

  private getTokenSafely(): string | null {
    try {
      const token = this.tokenService.getAccessToken();
      return token || null;
    } catch (error) {
      console.error('❌ Error while getting JWT token:', error);
      return null;
    }
  }

  private subscribeToMeeting(meetingId: string): void {
    if (!this.stompClient?.connected) {
      console.warn('⚠️ Cannot subscribe: STOMP client is not connected.');
      return;
    }

    this.clearSubscriptions();

    this.addSubscription(
      this.stompClient.subscribe(
        `/topic/meeting/${meetingId}/signal`,
        (message: IMessage) => {
          const body = this.parseMessageBody(message);
          console.log('📡 WebRTC signal received:', body);
          this.signalSubject.next(body);
          this.messageSubject.next(body);
        }
      )
    );

    this.addSubscription(
      this.stompClient.subscribe(
        `/topic/meeting/${meetingId}/chat`,
        (message: IMessage) => {
          const body = this.parseMessageBody(message);
          console.log('💬 Chat received:', body);
          this.chatSubject.next(body);
          this.messageSubject.next(body);
        }
      )
    );

    this.addSubscription(
      this.stompClient.subscribe(
        `/topic/meeting/${meetingId}/participants`,
        (message: IMessage) => {
          const body = this.parseMessageBody(message);
          console.log('👥 Participant update:', body);
          this.participantSubject.next(body);
          this.messageSubject.next(body);
        }
      )
    );

    this.addSubscription(
      this.stompClient.subscribe(
        `/topic/meeting/${meetingId}/people`,
        (message: IMessage) => {
          const body = this.parseMessageBody(message);
          console.log('👤 People update:', body);
          this.participantSubject.next(body);
          this.messageSubject.next(body);
        }
      )
    );

    console.log('✅ Meeting subscriptions registered:', meetingId);
  }

  private addSubscription(subscription: StompSubscription): void {
    this.subscriptions.push(subscription);
  }

  private clearSubscriptions(): void {
    for (const subscription of this.subscriptions) {
      try {
        subscription.unsubscribe();
      } catch (error) {
        console.warn('⚠️ Unable to unsubscribe:', error);
      }
    }
    this.subscriptions = [];
  }

  private parseMessageBody(message: IMessage): any {
    if (!message?.body) {
      return null;
    }

    try {
      return JSON.parse(message.body);
    } catch {
      return message.body;
    }
  }

  sendChatMessage(meetingId: string, message: any): void {
    const id = String(meetingId || '').trim();
    if (!id) {
      console.error('❌ Cannot send chat: meetingId is empty');
      return;
    }
    this.sendMessage(`/app/meeting/${id}/chat`, message);
  }

  sendParticipantAction(meetingId: string, action: any): void {
    const id = String(meetingId || '').trim();
    if (!id) {
      console.error('❌ Cannot send participant action: meetingId is empty');
      return;
    }
    this.sendMessage(`/app/meeting/${id}/participant-action`, action);
  }

  sendWebRTCSignal(meetingId: string, signal: any): void {
    const id = String(meetingId || '').trim();

    if (!id) {
      console.error('❌ Cannot send WebRTC signal: meetingId is empty');
      return;
    }

    if (!signal) {
      console.warn('⚠️ WebRTC signal is empty');
      return;
    }

    this.sendMessage(`/app/meeting/${id}/signal`, {
      ...signal,
      meetingId: signal.meetingId || id
    });
  }

  private sendMessage(destination: string, body: any): void {
    if (!this.stompClient?.connected || !this.connected) {
      console.error(
        '❌ Cannot send STOMP message: WebSocket not connected',
        destination
      );
      return;
    }

    try {
      this.stompClient.publish({
        destination,
        body: JSON.stringify(body),
        headers: { 'content-type': 'application/json' }
      });
      console.log('📤 STOMP SENT:', destination, body);
    } catch (error) {
      console.error('❌ STOMP publish failed:', error);
    }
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

  waitUntilConnected(timeoutMs = 30000): Promise<void> {
    if (this.connected && this.stompClient?.connected) {
      return Promise.resolve();
    }

    if (
      this.currentMeetingId &&
      (!this.stompClient || !this.stompClient.active)
    ) {
      this.connect(this.currentMeetingId);
    }

    return new Promise<void>((resolve, reject) => {
      let finished = false;

      const timeoutId = setTimeout(() => {
        if (finished) {
          return;
        }

        finished = true;
        subscription.unsubscribe();
        reject(
          new Error(`WebSocket connection timed out after ${timeoutMs} ms`)
        );
      }, timeoutMs);

      const subscription = this.connected$.subscribe((connected) => {
        if (
          connected &&
          this.stompClient?.connected &&
          !finished
        ) {
          finished = true;
          clearTimeout(timeoutId);
          subscription.unsubscribe();
          resolve();
        }
      });
    });
  }

  isConnected(): boolean {
    return this.connected && !!this.stompClient?.connected;
  }

  disconnect(): void {
    this.clearSubscriptions();

    const client = this.stompClient;

    this.stompClient = null;
    this.connected = false;
    this.connectedSubject.next(false);
    this.currentMeetingId = '';

    if (client) {
      client.deactivate();
    }

    console.log('🔴 STOMP disconnected');
  }
}
