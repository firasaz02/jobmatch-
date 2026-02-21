
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
    selector: 'app-notification-dropdown',
    standalone: true,
    imports: [CommonModule],
    template: `
    <div class="dropdown-menu-custom">
      <div class="dropdown-header">
        <h6>Notifications</h6>
        <button class="btn-link" (click)="notifService.markAllAsRead()">Tout marquer lu</button>
      </div>
      <div class="dropdown-content">
        <div *ngIf="(notifService.notifications$ | async)?.length === 0" class="empty-state">
          Aucune notification
        </div>
        <div *ngFor="let notif of notifService.notifications$ | async" 
             class="notif-item" 
             [class.unread]="!notif.read"
             (click)="notifService.markAsRead(notif.id)">
          <div class="notif-icon" [ngClass]="notif.type">
            <i class="bi" [ngClass]="getIcon(notif.type)"></i>
          </div>
          <div class="notif-body">
            <div class="notif-title">{{ notif.title }}</div>
            <div class="notif-msg">{{ notif.message }}</div>
            <div class="notif-time">{{ notif.timestamp | date:'shortTime' }}</div>
          </div>
          <div *ngIf="!notif.read" class="notif-dot"></div>
        </div>
      </div>
    </div>
  `,
    styles: [`
    .dropdown-menu-custom {
      position: absolute;
      top: 100%;
      right: 0;
      width: 320px;
      background: var(--bg-card);
      border-radius: 16px;
      box-shadow: var(--shadow-lg);
      border: 1px solid var(--border-color);
      z-index: 1000;
      margin-top: 10px;
      overflow: hidden;
      animation: slideDown 0.2s ease-out;
    }
    @keyframes slideDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
    
    .dropdown-header {
      padding: 16px;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: rgba(0,0,0,0.02);
    }
    .dropdown-header h6 { margin: 0; font-weight: 800; font-size: 0.95rem; }
    .btn-link { background: none; border: none; color: var(--primary); font-size: 0.75rem; font-weight: 700; cursor: pointer; }
    
    .dropdown-content { max-height: 350px; overflow-y: auto; }
    
    .notif-item {
      padding: 16px;
      display: flex;
      gap: 12px;
      border-bottom: 1px solid var(--border-color);
      cursor: pointer;
      transition: background 0.2s;
    }
    .notif-item:hover { background: rgba(0,0,0,0.02); }
    .notif-item.unread { background: rgba(var(--p-h), 100%, 98%, 0.5); }
    
    .notif-icon {
      width: 36px; height: 36px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .notif-icon.info { background: #e0f2fe; color: #0284c7; }
    .notif-icon.success { background: #dcfce7; color: #16a34a; }
    .notif-icon.warning { background: #fef3c7; color: #d97706; }
    
    .notif-body { flex: 1; }
    .notif-title { font-weight: 700; font-size: 0.85rem; margin-bottom: 2px; }
    .notif-msg { font-size: 0.8rem; color: var(--text-muted); line-height: 1.4; }
    .notif-time { font-size: 0.7rem; color: var(--text-muted); margin-top: 4px; opacity: 0.8; }
    
    .notif-dot { width: 8px; height: 8px; background: var(--primary); border-radius: 50%; align-self: center; }
    
    .empty-state { padding: 32px; text-align: center; color: var(--text-muted); font-size: 0.9rem; }
  `]
})
export class NotificationDropdownComponent {
    notifService = inject(NotificationService);

    getIcon(type: string): string {
        switch (type) {
            case 'info': return 'bi-info-circle-fill';
            case 'success': return 'bi-check-circle-fill';
            case 'warning': return 'bi-exclamation-triangle-fill';
            case 'danger': return 'bi-x-circle-fill';
            default: return 'bi-bell-fill';
        }
    }
}
