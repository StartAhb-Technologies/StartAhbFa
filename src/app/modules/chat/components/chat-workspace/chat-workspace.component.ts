import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';


interface Chat {
  id: number;
  name: string;
  message: string;
  time: string;
}


interface Message {
  id: number;
  text: string;
  sender: 'me' | 'other';
}

@Component({
  selector: 'app-chat-workspace',
  standalone: true,
  imports: [CommonModule, RouterOutlet, FormsModule],
  templateUrl: './chat-workspace.component.html',
  styleUrl: './chat-workspace.component.scss'
})
export class ChatWorkspaceComponent {

     sidebarCollapsed = false;

  searchVisible = false;

  moreMenuVisible = false;

  favoritesExpanded = true;


  // =====================================================
  // SEARCH
  // =====================================================

  searchText = '';


  // =====================================================
  // FILTER
  // =====================================================

  activeFilter: 'unread' | 'mentions' = 'unread';


  // =====================================================
  // SELECTED CHAT
  // =====================================================

  selectedChat: Chat | null = null;


  // =====================================================
  // MESSAGE INPUT
  // =====================================================

  messageText = '';


  // =====================================================
  // CHAT DATA
  // =====================================================

  chats: Chat[] = [

    {
      id: 1,
      name: 'Anusha M',
      message: 'chat-workspace works!',
      time: '2:20 PM'
    },

    {
      id: 2,
      name: 'Rahul Kumar',
      message: 'Hello, how are you?',
      time: '1:45 PM'
    },

    {
      id: 3,
      name: 'Development Team',
      message: 'New task has been assigned.',
      time: '12:30 PM'
    }

  ];


  // =====================================================
  // MESSAGES
  // =====================================================

  messages: Message[] = [];


  // =====================================================
  // FILTERED CHATS
  // =====================================================

  get filteredChats(): Chat[] {

    const search = this.searchText
      .trim()
      .toLowerCase();


    if (!search) {

      return this.chats;

    }


    return this.chats.filter(
      chat =>
        chat.name.toLowerCase().includes(search) ||
        chat.message.toLowerCase().includes(search)
    );

  }


  // =====================================================
  // SELECT APPLICATION MODULE
  // =====================================================

  selectModule(module: string): void {

    console.log('Selected module:', module);

  }


  // =====================================================
  // SELECT CHAT
  // =====================================================

  selectChat(chat: Chat): void {

    this.selectedChat = chat;

    /*
     * In a real application this is where
     * you would call your ChatService/API
     * and load messages for this conversation.
     */

    console.log('Selected chat:', chat);

  }


  // =====================================================
  // SEARCH TOGGLE
  // =====================================================

  toggleSearch(): void {

    this.searchVisible = !this.searchVisible;

    if (!this.searchVisible) {

      this.searchText = '';

    }

  }


  // =====================================================
  // MORE MENU
  // =====================================================

  toggleMoreMenu(): void {

    this.moreMenuVisible = !this.moreMenuVisible;

  }


  // =====================================================
  // FAVORITES
  // =====================================================

  toggleFavorites(): void {

    this.favoritesExpanded =
      !this.favoritesExpanded;

  }


  // =====================================================
  // FILTER
  // =====================================================

  setFilter(
    filter: 'unread' | 'mentions'
  ): void {

    this.activeFilter = filter;

  }


  // =====================================================
  // SEND MESSAGE
  // =====================================================

  sendMessage(): void {

    const text = this.messageText.trim();


    if (!text) {

      return;

    }


    const newMessage: Message = {

      id: Date.now(),

      text: text,

      sender: 'me'

    };


    this.messages.push(newMessage);


    this.messageText = '';


    /*
     * Later replace this with:
     *
     * this.chatService.sendMessage(...)
     *
     * when backend integration is ready.
     */

  }


  // =====================================================
  // GET USER INITIALS
  // =====================================================

  getInitials(name: string): string {

    const words = name
      .trim()
      .split(' ');


    if (words.length === 1) {

      return words[0]
        .substring(0, 2)
        .toUpperCase();

    }


    return (
      words[0][0] +
      words[words.length - 1][0]
    ).toUpperCase();

  }


}
