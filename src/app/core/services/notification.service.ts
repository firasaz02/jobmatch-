
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Notification {
    id: number;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'danger';
    read: boolean;
    timestamp: Date;
    link?: string;
}

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    private notificationsSource = new BehaviorSubject<Notification[]>([
        {
            id: 1,
            title: 'Bienvenue !',
            message: 'Bienvenue sur la nouvelle version de JobMatch.',
            type: 'info',
            read: false,
            timestamp: new Date()
        }
    ]);

    notifications$ = this.notificationsSource.asObservable();

    constructor() { }

    get unreadCount(): number {
        return this.notificationsSource.value.filter(n => !n.read).length;
    }

    add(notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) {
        const current = this.notificationsSource.value;
        const newNotif: Notification = {
            ...notification,
            id: Date.now(),
            timestamp: new Date(),
            read: false
        };
        this.notificationsSource.next([newNotif, ...current]);
    }

    markAsRead(id: number) {
        const updated = this.notificationsSource.value.map(n =>
            n.id === id ? { ...n, read: true } : n
        );
        this.notificationsSource.next(updated);
    }

    markAllAsRead() {
        const updated = this.notificationsSource.value.map(n => ({ ...n, read: true }));
        this.notificationsSource.next(updated);
    }

    clearAll() {
        this.notificationsSource.next([]);
    }
}
