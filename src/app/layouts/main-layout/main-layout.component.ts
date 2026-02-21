import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { ChatbotComponent } from '../../shared/components/chatbot/chatbot.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, SidebarComponent, ChatbotComponent],
  template: `
    <div class="main-wrapper">
      <app-sidebar></app-sidebar>
      <div class="content-area">
        <app-navbar></app-navbar>
        <main class="page-content">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
    <!-- Chatbot widget available on all pages -->
    <app-chatbot></app-chatbot>
  `,
  styles: [`
    .main-wrapper { display: flex; min-height: 100vh; }
    .content-area { 
      flex: 1; 
      display: flex; 
      flex-direction: column; 
      margin-left: var(--sidebar-width); 
      background: var(--bg-main);
    }
    .page-content { padding: 32px; flex: 1; }
  `]
})
export class MainLayoutComponent { }
