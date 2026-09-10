// import { Injectable } from '@angular/core';
// import SockJS from 'sockjs-client/dist/sockjs';
// import { AuthService } from 'src/app/core/services/authservice/auth.service';
// import { Client, Message } from 'stompjs';
// import { Observable } from 'rxjs';

// @Injectable({
//   providedIn: 'root'
// })
// export class ChatService {
//   // private stompClient: Client;

//   constructor(private authService: AuthService) {  
//     const socket = new SockJS('http://localhost:8888/ws'); 
//     // this.stompClient = over(socket);
//   }

//   connect(onConnected: () => void): void {
//     const token = this.authService.getAccessToken(); 
//   /*  this.stompClient.connect(
//       { Authorization:`Bearer ${token}`}, 
//       () => {
//         console.log('WebSocket connected');
//         onConnected();  
//       },
//       (error) => {
//         console.log('WebSocket connection failed. Retrying...');
//         setTimeout(() => this.connect(onConnected), 2000); 
//       }
//     );*/
//   }

//   sendMessage(senderId: string, receiverId: string, content: string): void {
//     const message = {
//       // senderId,
//       senderUsername: senderId,
//       receiverId,
//       content
//     };
//     // this.stompClient.send('/app/chat.send', {}, JSON.stringify(message));
//   }

//   subscribeToMessages(receiverId: string): Observable<any> {
//     return new Observable(observer => {
//     /*  this.stompClient.subscribe(`/user/${receiverId}/queue/messages`, (message) => {
//       const received = JSON.parse(message.body);
//       console.log('📥 Incoming message:', received);
//       observer.next(received);
//       });*/
//     });
//   }
// }
import { Injectable } from '@angular/core';
import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
import { Observable, Subject } from 'rxjs';

import { AuthService } from 'src/app/core/services/authservice/auth.service';

@Injectable({
  providedIn: 'root'
})
export class ChatService {

  // ============================================================
  // EXISTING / OLD CHAT SUPPORT
  // ============================================================

  constructor(private authService: AuthService) {}

  /**
   * Existing method used by user-details.component.ts.
   *
   * Kept with the same signature so existing code does not break.
   *
   * The old implementation was already commented out, so we are
   * not changing the existing application's chat behavior here.
   */
  connect(onConnected: () => void): void {
    console.log('Existing ChatService connect() called.');

    if (onConnected) {
      onConnected();
    }
  }

  /**
   * Existing method signature used elsewhere in the application.
   *
   * Kept unchanged for backward compatibility.
   */
  sendMessage(
    senderId: string,
    receiverId: string,
    content: string
  ): void {

    console.log('Existing ChatService sendMessage() called.', {
      senderId,
      receiverId,
      content
    });
  }

  /**
   * Existing method signature used elsewhere in the application.
   *
   * Kept unchanged for backward compatibility.
   */
  subscribeToMessages(receiverId: string): Observable<any> {

    console.log(
      'Existing ChatService subscribeToMessages() called for:',
      receiverId
    );

    return new Observable<any>();
  }


  // ============================================================
  // MEETING CHAT - WEBSOCKET
  // ============================================================

  private meetingStompClient: Client | null = null;

  private meetingChatSubscription: StompSubscription | null = null;

  private meetingMessageSubject = new Subject<any>();

  private currentMeetingId: string | null = null;


  /**
   * Connects to the Spring Boot WebSocket specifically for
   * meeting chat.
   *
   * Backend WebSocket endpoint:
   * /ws
   *
   * JWT is sent in the STOMP CONNECT headers.
   */
  connectToMeeting(meetingId: string): void {

    if (!meetingId) {
      console.error(
        '❌ Cannot connect to meeting chat: meetingId is missing.'
      );
      return;
    }

    // If already connected to this meeting, don't create
    // another WebSocket connection.
    if (
      this.meetingStompClient &&
      this.meetingStompClient.active &&
      this.currentMeetingId === meetingId
    ) {
      console.log(
        'ℹ️ Already connected to meeting chat:',
        meetingId
      );
      return;
    }

    const token = this.authService.getAccessToken();

    if (!token) {
      console.error(
        '❌ Cannot connect to meeting chat: JWT token not found.'
      );
      return;
    }

    this.currentMeetingId = meetingId;

    this.meetingStompClient = new Client({

      /**
       * Spring Boot:
       *
       * registry.addEndpoint("/ws")
       */
      brokerURL: this.getMeetingWebSocketUrl(),

      /**
       * Spring Boot WebSocketAuthInterceptor expects:
       *
       * Authorization: Bearer <JWT>
       */
      connectHeaders: {
        Authorization: `Bearer ${token}`
      },

      /**
       * Automatically try to reconnect if the
       * WebSocket connection is lost.
       */
      reconnectDelay: 5000,

      /**
       * Useful while we are testing the connection.
       */
      debug: (message: string) => {
        console.log('[Meeting STOMP]', message);
      },

      /**
       * WebSocket/STOMP connection succeeded.
       */
      onConnect: () => {

        console.log(
          '✅ Meeting Chat WebSocket connected:',
          meetingId
        );

        this.subscribeToMeetingChat(meetingId);
      },

      /**
       * STOMP-level error from Spring Boot.
       */
      onStompError: (frame) => {

        console.error(
          '❌ Meeting Chat STOMP error:',
          frame.headers['message'],
          frame.body
        );
      },

      /**
       * WebSocket-level error.
       */
      onWebSocketError: (error) => {

        console.error(
          '❌ Meeting Chat WebSocket error:',
          error
        );
      },

      /**
       * Connection closed.
       */
      onWebSocketClose: () => {

        console.log(
          '🔌 Meeting Chat WebSocket connection closed.'
        );
      }
    });

    this.meetingStompClient.activate();
  }


  /**
   * Subscribes to the chat topic for a particular meeting.
   *
   * Backend:
   *
   * @SendTo("/topic/meeting/{meetingId}/chat")
   */
  private subscribeToMeetingChat(meetingId: string): void {

    if (
      !this.meetingStompClient ||
      !this.meetingStompClient.connected
    ) {
      console.error(
        '❌ Cannot subscribe to meeting chat: WebSocket is not connected.'
      );
      return;
    }

    /**
     * Remove an old subscription before creating
     * a new one.
     */
    if (this.meetingChatSubscription) {

      this.meetingChatSubscription.unsubscribe();

      this.meetingChatSubscription = null;
    }

    const destination =
      `/topic/meeting/${meetingId}/chat`;

    this.meetingChatSubscription =
      this.meetingStompClient.subscribe(
        destination,
        (message: IMessage) => {

          try {

            const receivedMessage =
              JSON.parse(message.body);

            console.log(
              '📥 Incoming meeting chat message:',
              receivedMessage
            );

            /**
             * Send the received message to
             * JoinMeetingComponent.
             */
            this.meetingMessageSubject.next(
              receivedMessage
            );

          } catch (error) {

            console.error(
              '❌ Failed to parse meeting chat message:',
              error
            );
          }
        }
      );

    console.log(
      '📡 Subscribed to meeting chat:',
      destination
    );
  }


  /**
   * Sends a TEXT message to a particular meeting.
   *
   * Backend:
   *
   * @MessageMapping("/meeting/{meetingId}/chat")
   */
  sendMeetingMessage(
    meetingId: string,
    message: string
  ): void {

    if (!this.meetingStompClient) {

      console.error(
        '❌ Cannot send meeting message: WebSocket client does not exist.'
      );

      return;
    }

    if (!this.meetingStompClient.connected) {

      console.error(
        '❌ Cannot send meeting message: WebSocket is not connected.'
      );

      return;
    }

    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      return;
    }

    const destination =
      `/app/meeting/${meetingId}/chat`;

    /**
     * This matches your backend ChatMessageDto:
     *
     * private String message;
     */
    const chatMessage = {
      message: trimmedMessage
    };

    this.meetingStompClient.publish({

      destination: destination,

      body: JSON.stringify(chatMessage)

    });

    console.log(
      '📤 Meeting chat message sent:',
      chatMessage
    );
  }


  /**
   * Allows JoinMeetingComponent to receive
   * real-time meeting chat messages.
   */
  subscribeToMeetingMessages(): Observable<any> {

    return this.meetingMessageSubject.asObservable();
  }


  /**
   * Disconnects only the meeting chat WebSocket.
   *
   * This will be called when the user leaves
   * the active meeting room.
   */
  disconnectMeeting(): void {

    if (this.meetingChatSubscription) {

      this.meetingChatSubscription.unsubscribe();

      this.meetingChatSubscription = null;
    }

    if (this.meetingStompClient) {

      this.meetingStompClient.deactivate();

      this.meetingStompClient = null;
    }

    this.currentMeetingId = null;

    console.log(
      '🔌 Meeting Chat WebSocket disconnected.'
    );
  }


  /**
   * Returns the WebSocket URL used by the
   * Spring Boot backend.
   *
   * Backend:
   * registry.addEndpoint("/ws")
   */
  private getMeetingWebSocketUrl(): string {

    return 'ws://localhost:8083/ws';
  }
}