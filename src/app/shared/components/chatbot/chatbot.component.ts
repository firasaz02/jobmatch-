import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ChatbotService, ChatMessage } from '../../../core/services/chatbot.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;
  @ViewChild('inputField') private inputField!: ElementRef;

  isOpen = false;
  messages: ChatMessage[] = [];
  userInput = '';
  isTyping = false;
  unreadCount = 1;
  showSuggestions = true;
  private shouldScroll = false;

  suggestions = [
    '🔍 Chercher des offres',
    '👤 Mon profil',
    '📨 Mes candidatures',
    '🤖 Matching IA',
    '🏢 Je suis recruteur'
  ];

  constructor(
    private chatbotService: ChatbotService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.messages.push(this.chatbotService.getWelcomeMessage());
  }

  /** Fixed: was calling scrollToBottom on EVERY change-detection cycle (very expensive).
   *  Now only scrolls when a new message has just been added. */
  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  toggleChat(): void {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.unreadCount = 0;
      setTimeout(() => this.inputField?.nativeElement?.focus(), 300);
    }
  }

  sendMessage(): void {
    const text = this.userInput.trim();
    if (!text || this.isTyping) return;

    this.messages.push({ role: 'user', text, timestamp: new Date() });
    this.userInput = '';
    this.showSuggestions = false;
    this.isTyping = true;
    this.shouldScroll = true;

    const delay = 800 + Math.random() * 600;
    setTimeout(() => {
      const response = this.chatbotService.getResponse(text);
      this.messages.push(response);
      this.isTyping = false;
      this.shouldScroll = true;
      if (!this.isOpen) this.unreadCount++;
    }, delay);
  }

  sendSuggestion(suggestion: string): void {
    // Strip emoji from suggestion for cleaner query
    const clean = suggestion.replace(/[\u{1F300}-\u{1FFFF}]/gu, '').trim();
    this.userInput = clean;
    this.sendMessage();
  }

  handleStepClick(step: string): void {
    // If step contains a keyword that maps to a route, navigate
    const stepLower = step.toLowerCase();
    if (stepLower.includes('profil')) this.navigate('/student/profile');
    else if (stepLower.includes('offre') || stepLower.includes('chercher')) this.navigate('/student/jobs');
    else if (stepLower.includes('candidature')) this.navigate('/student/applications');
    else if (stepLower.includes('dashboard')) this.navigate('/student');
  }

  navigate(url: string): void {
    this.router.navigateByUrl(url);
    this.isOpen = false;
  }

  formatText(text: string): string {
    // Convert **bold** to <strong>
    return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
  }

  private scrollToBottom(): void {
    try {
      const el = this.messagesContainer?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    } catch { }
  }
}
