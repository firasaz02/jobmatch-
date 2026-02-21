import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ChatbotService, ChatMessage } from '../../../core/services/chatbot.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Floating Button -->
    <button class="chat-fab" (click)="toggleChat()" [class.active]="isOpen" title="JobMatch Assistant">
      <span class="fab-icon" *ngIf="!isOpen">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          <path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.832-1.438A9.96 9.96 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2z" fill="white"/>
          <path d="M8 10.5h8M8 13.5h5" stroke="#4F46E5" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </span>
      <span class="fab-icon" *ngIf="isOpen">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M18 6L6 18M6 6l12 12" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
      </span>
      <span class="fab-badge" *ngIf="!isOpen && unreadCount > 0">{{ unreadCount }}</span>
    </button>

    <!-- Chat Window -->
    <div class="chat-window" [class.open]="isOpen">
      <!-- Header -->
      <div class="chat-header">
        <div class="chat-header-info">
          <div class="bot-avatar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" fill="rgba(255,255,255,0.2)"/>
              <path d="M9 9h.01M15 9h.01M9 15s1 2 3 2 3-2 3-2" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </div>
          <div>
            <div class="bot-name">JobMatch Assistant</div>
            <div class="bot-status">
              <span class="status-dot"></span> En ligne · IA
            </div>
          </div>
        </div>
        <button class="close-btn" (click)="toggleChat()">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M18 6L6 18M6 6l12 12" stroke="white" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
      </div>

      <!-- Messages -->
      <div class="chat-messages" #messagesContainer>
        <div *ngFor="let msg of messages" class="message-wrapper" [class.user-wrapper]="msg.role === 'user'">
          <!-- Bot avatar -->
          <div class="msg-avatar" *ngIf="msg.role === 'bot'">🤖</div>

          <div class="message" [class.user-msg]="msg.role === 'user'" [class.bot-msg]="msg.role === 'bot'">
            <!-- Text with markdown-like bold -->
            <div class="msg-text" [innerHTML]="formatText(msg.text)"></div>

            <!-- Steps -->
            <ol class="msg-steps" *ngIf="msg.steps && msg.steps.length">
              <li *ngFor="let step of msg.steps" (click)="handleStepClick(step)">
                {{ step }}
              </li>
            </ol>

            <!-- Links -->
            <div class="msg-links" *ngIf="msg.links && msg.links.length">
              <button *ngFor="let link of msg.links"
                      class="msg-link-btn"
                      (click)="navigate(link.url)">
                {{ link.label }}
              </button>
            </div>

            <div class="msg-time">{{ msg.timestamp | date:'HH:mm' }}</div>
          </div>
        </div>

        <!-- Typing indicator -->
        <div class="message-wrapper" *ngIf="isTyping">
          <div class="msg-avatar">🤖</div>
          <div class="bot-msg message typing-indicator">
            <span></span><span></span><span></span>
          </div>
        </div>
      </div>

      <!-- Quick suggestions -->
      <div class="quick-suggestions" *ngIf="showSuggestions">
        <button *ngFor="let s of suggestions" class="suggestion-chip" (click)="sendSuggestion(s)">
          {{ s }}
        </button>
      </div>

      <!-- Input -->
      <div class="chat-input-area">
        <input
          #inputField
          type="text"
          class="chat-input"
          [(ngModel)]="userInput"
          (keyup.enter)="sendMessage()"
          placeholder="Posez votre question..."
          [disabled]="isTyping"
        />
        <button class="send-btn" (click)="sendMessage()" [disabled]="!userInput.trim() || isTyping">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
  `,
  styles: [`
    /* ── FAB Button ─────────────────────────────────────────────── */
    .chat-fab {
      position: fixed;
      bottom: 28px;
      right: 28px;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%);
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 25px rgba(79,70,229,0.45);
      z-index: 9999;
      transition: all 0.3s cubic-bezier(0.34,1.56,0.64,1);
    }
    .chat-fab:hover { transform: scale(1.1); box-shadow: 0 12px 35px rgba(79,70,229,0.55); }
    .chat-fab.active { background: linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%); }
    .fab-icon { display: flex; align-items: center; justify-content: center; }
    .fab-badge {
      position: absolute;
      top: -4px; right: -4px;
      background: #EF4444;
      color: white;
      font-size: 11px;
      font-weight: 700;
      width: 20px; height: 20px;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      border: 2px solid white;
    }

    /* ── Chat Window ─────────────────────────────────────────────── */
    .chat-window {
      position: fixed;
      bottom: 100px;
      right: 28px;
      width: 380px;
      height: 560px;
      background: #fff;
      border-radius: 20px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.18), 0 0 0 1px rgba(79,70,229,0.1);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      z-index: 9998;
      opacity: 0;
      transform: translateY(20px) scale(0.95);
      pointer-events: none;
      transition: all 0.3s cubic-bezier(0.34,1.56,0.64,1);
    }
    .chat-window.open {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: all;
    }

    /* ── Header ──────────────────────────────────────────────────── */
    .chat-header {
      background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%);
      padding: 16px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
    }
    .chat-header-info { display: flex; align-items: center; gap: 12px; }
    .bot-avatar {
      width: 40px; height: 40px;
      background: rgba(255,255,255,0.2);
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      border: 2px solid rgba(255,255,255,0.3);
    }
    .bot-name { color: white; font-weight: 700; font-size: 15px; }
    .bot-status { color: rgba(255,255,255,0.8); font-size: 12px; display: flex; align-items: center; gap: 5px; }
    .status-dot {
      width: 7px; height: 7px;
      background: #4ADE80;
      border-radius: 50%;
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }
    .close-btn {
      background: rgba(255,255,255,0.15);
      border: none;
      border-radius: 8px;
      padding: 6px;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: background 0.2s;
    }
    .close-btn:hover { background: rgba(255,255,255,0.25); }

    /* ── Messages ────────────────────────────────────────────────── */
    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      background: #F8F9FF;
      scroll-behavior: smooth;
    }
    .chat-messages::-webkit-scrollbar { width: 4px; }
    .chat-messages::-webkit-scrollbar-track { background: transparent; }
    .chat-messages::-webkit-scrollbar-thumb { background: #D1D5DB; border-radius: 4px; }

    .message-wrapper {
      display: flex;
      align-items: flex-end;
      gap: 8px;
    }
    .user-wrapper { flex-direction: row-reverse; }

    .msg-avatar {
      font-size: 22px;
      flex-shrink: 0;
      margin-bottom: 4px;
    }

    .message {
      max-width: 82%;
      padding: 12px 14px;
      border-radius: 18px;
      font-size: 13.5px;
      line-height: 1.5;
      position: relative;
    }
    .bot-msg {
      background: white;
      color: #1F2937;
      border-bottom-left-radius: 4px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.07);
    }
    .user-msg {
      background: linear-gradient(135deg, #4F46E5, #7C3AED);
      color: white;
      border-bottom-right-radius: 4px;
      box-shadow: 0 2px 8px rgba(79,70,229,0.3);
    }

    .msg-text { margin-bottom: 4px; }
    .msg-text strong { font-weight: 700; color: #4F46E5; }
    .user-msg .msg-text strong { color: #C4B5FD; }

    .msg-steps {
      margin: 8px 0 4px 0;
      padding-left: 18px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .msg-steps li {
      font-size: 12.5px;
      color: #374151;
      cursor: pointer;
      padding: 3px 0;
      transition: color 0.2s;
    }
    .msg-steps li:hover { color: #4F46E5; }

    .msg-links {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }
    .msg-link-btn {
      background: linear-gradient(135deg, #EEF2FF, #F5F3FF);
      color: #4F46E5;
      border: 1px solid #C7D2FE;
      border-radius: 20px;
      padding: 5px 12px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
    }
    .msg-link-btn:hover {
      background: linear-gradient(135deg, #4F46E5, #7C3AED);
      color: white;
      border-color: transparent;
    }

    .msg-time {
      font-size: 10px;
      color: #9CA3AF;
      margin-top: 4px;
      text-align: right;
    }
    .user-msg .msg-time { color: rgba(255,255,255,0.6); }

    /* ── Typing indicator ────────────────────────────────────────── */
    .typing-indicator {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 14px 18px;
    }
    .typing-indicator span {
      width: 7px; height: 7px;
      background: #9CA3AF;
      border-radius: 50%;
      animation: bounce 1.2s infinite;
    }
    .typing-indicator span:nth-child(2) { animation-delay: 0.2s; }
    .typing-indicator span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes bounce {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-6px); }
    }

    /* ── Quick suggestions ───────────────────────────────────────── */
    .quick-suggestions {
      padding: 8px 12px;
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      background: white;
      border-top: 1px solid #F3F4F6;
      flex-shrink: 0;
    }
    .suggestion-chip {
      background: #F3F4F6;
      color: #374151;
      border: none;
      border-radius: 16px;
      padding: 5px 12px;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }
    .suggestion-chip:hover {
      background: #EEF2FF;
      color: #4F46E5;
    }

    /* ── Input area ──────────────────────────────────────────────── */
    .chat-input-area {
      padding: 12px 14px;
      display: flex;
      gap: 8px;
      align-items: center;
      background: white;
      border-top: 1px solid #E5E7EB;
      flex-shrink: 0;
    }
    .chat-input {
      flex: 1;
      border: 1.5px solid #E5E7EB;
      border-radius: 24px;
      padding: 10px 16px;
      font-size: 13.5px;
      outline: none;
      transition: border-color 0.2s;
      background: #F9FAFB;
      color: #1F2937;
    }
    .chat-input:focus { border-color: #4F46E5; background: white; }
    .chat-input::placeholder { color: #9CA3AF; }
    .send-btn {
      width: 40px; height: 40px;
      background: linear-gradient(135deg, #4F46E5, #7C3AED);
      border: none;
      border-radius: 50%;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      transition: all 0.2s;
      box-shadow: 0 4px 12px rgba(79,70,229,0.35);
    }
    .send-btn:hover:not(:disabled) { transform: scale(1.08); box-shadow: 0 6px 16px rgba(79,70,229,0.45); }
    .send-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

    /* ── Responsive ──────────────────────────────────────────────── */
    @media (max-width: 480px) {
      .chat-window { width: calc(100vw - 24px); right: 12px; bottom: 90px; }
      .chat-fab { right: 16px; bottom: 16px; }
    }
  `]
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
