import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';
import { NotificationService } from '../../../core/services/notification.service';
import { User } from '../../../core/models/user.model';
import { NotificationDropdownComponent } from '../../components/notification-dropdown/notification-dropdown.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, NotificationDropdownComponent],
  template: `
    <nav class="jm-navbar jm-glass">
      <div class="jm-navbar-content">
        <a class="jm-logo" routerLink="/">
          <i class="bi bi-intersect"></i>
          <span>JobMatch <span class="highlight">AI</span></span>
        </a>

        <div class="jm-navbar-actions">
          <!-- Theme Toggle -->
          <button class="jm-icon-btn" (click)="themeService.toggleTheme()">
            <i class="bi" [class.bi-moon-fill]="themeService.darkMode()" [class.bi-sun-fill]="!themeService.darkMode()"></i>
          </button>

          <!-- Notification Bell -->
          <div class="jm-action-item position-relative" (click)="toggleNotif($event)">
            <div class="jm-icon-btn" [class.active]="showNotif">
              <i class="bi bi-bell"></i>
              <span *ngIf="notifService.unreadCount > 0" class="jm-badge-dot"></span>
            </div>
            <app-notification-dropdown *ngIf="showNotif" (click)="$event.stopPropagation()"></app-notification-dropdown>
          </div>

          <!-- User Profile -->
          <div class="jm-user-profile">
            <div class="jm-avatar-wrapper">
              <img [src]="user?.avatar || 'https://i.pravatar.cc/150?u=user'" 
                   class="jm-avatar" alt="Avatar">
              <div class="jm-status-indicator"></div>
            </div>
            <div class="jm-user-info">
              <span class="jm-user-name">{{ user?.name }}</span>
              <span class="jm-user-role badge-role">{{ user?.role === 'student' ? 'Diplômé' : user?.role | titlecase }}</span>
            </div>
            <button class="jm-logout-btn" (click)="logout()" title="Déconnexion">
              <i class="bi bi-power"></i>
            </button>
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .jm-navbar {
      height: var(--navbar-height);
      position: sticky;
      top: 0;
      z-index: 100;
      width: 100%;
      border-bottom: 1px solid rgba(255, 255, 255, 0.3);
      padding: 0 32px;
    }
    .jm-navbar-content {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .jm-logo {
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--text-main);
      letter-spacing: -0.02em;
    }
    .jm-logo i { background: var(--grad-primary); -webkit-background-clip: text; -webkit-text-fill-color: transparent; font-size: 1.8rem; }
    .jm-logo .highlight { color: var(--primary); }
    
    .jm-navbar-actions { display: flex; align-items: center; gap: 16px; }
    
    .jm-icon-btn {
      width: 44px;
      height: 44px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 14px;
      background: var(--bg-card); /* Changed to use var */
      color: var(--text-muted);
      cursor: pointer;
      border: 1px solid var(--border-color);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .jm-icon-btn:hover, .jm-icon-btn.active { border-color: var(--primary); color: var(--primary); transform: translateY(-2px); box-shadow: var(--shadow-sm); }
    
    .jm-badge-dot {
      position: absolute;
      top: 10px;
      right: 10px;
      width: 10px;
      height: 10px;
      background: var(--accent);
      border-radius: 50%;
      border: 2px solid var(--bg-card);
    }
    
    .jm-user-profile {
      display: flex;
      align-items: center;
      gap: 16px;
      padding-left: 24px;
      border-left: 1px solid var(--border-color);
      margin-left: 8px;
    }
    .jm-avatar-wrapper { position: relative; }
    .jm-avatar { width: 42px; height: 42px; border-radius: 12px; object-fit: cover; border: 2px solid var(--bg-card); box-shadow: var(--shadow-sm); }
    .jm-status-indicator { position: absolute; bottom: -2px; right: -2px; width: 12px; height: 12px; background: var(--secondary); border: 2px solid var(--bg-card); border-radius: 50%; }
    
    .jm-user-info { display: flex; flex-direction: column; gap: 2px; }
    .jm-user-name { font-weight: 800; font-size: 0.95rem; color: var(--text-main); }
    .badge-role { font-size: 0.7rem; font-weight: 800; text-transform: uppercase; color: var(--primary); background: var(--primary-light); padding: 2px 8px; border-radius: 20px; width: fit-content; }
    
    .jm-logout-btn { color: var(--text-muted); background: none; border: none; font-size: 1.4rem; cursor: pointer; transition: color 0.2s; display: flex; align-items: center; margin-left: 8px; }
    .jm-logout-btn:hover { color: var(--danger); }
    
    .position-relative { position: relative; }
  `]
})
export class NavbarComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  user: User | null = null;

  themeService = inject(ThemeService);
  notifService = inject(NotificationService);

  showNotif = false;

  constructor(private auth: AuthService) { }

  ngOnInit(): void {
    this.auth.currentUser$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(user => this.user = user);

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.jm-action-item')) {
        this.showNotif = false;
      }
    });
  }

  toggleNotif(event: Event) {
    event.stopPropagation();
    this.showNotif = !this.showNotif;
  }

  logout(): void {
    this.auth.logout();
  }
}
