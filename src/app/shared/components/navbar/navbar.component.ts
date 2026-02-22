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
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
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
