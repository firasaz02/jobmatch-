import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <div class="jm-sidebar jm-glass">
      <div class="jm-sidebar-brand">
        <div class="brand-icon"><i class="bi bi-intersect"></i></div>
        <span>Tableau de bord</span>
      </div>

      <div class="jm-menu-list">
        <!-- Dashboard Home -->
        <a [routerLink]="'/' + role" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" class="jm-menu-link">
          <i class="bi bi-grid-1x2-fill"></i>
          <span>Synthèse</span>
        </a>

        <!-- Student Menu -->
        <ng-container *ngIf="role === 'student'">
          <div class="jm-menu-divider">Accès Diplômé</div>
          <a routerLink="/student/profile" routerLinkActive="active" class="jm-menu-link">
            <i class="bi bi-person-circle"></i>Mon Profil & CV
          </a>
          <a routerLink="/student/jobs" routerLinkActive="active" class="jm-menu-link">
            <i class="bi bi-search-heart"></i>Offres IA Match
          </a>
          <a routerLink="/student/applications" routerLinkActive="active" class="jm-menu-link">
            <i class="bi bi-send-check-fill"></i>Mes Candidatures
          </a>
        </ng-container>

        <!-- Recruiter Menu -->
        <ng-container *ngIf="role === 'recruiter'">
          <div class="jm-menu-divider">Entreprise</div>
          <a routerLink="/recruiter/company-profile" routerLinkActive="active" class="jm-menu-link">
            <i class="bi bi-building-fill"></i>Fiche Société
          </a>
          <a routerLink="/recruiter/post-job" routerLinkActive="active" class="jm-menu-link">
            <i class="bi bi-plus-circle-dotted"></i>Publier
          </a>
          <a routerLink="/recruiter/my-jobs" routerLinkActive="active" class="jm-menu-link">
            <i class="bi bi-kanban"></i>Gestion Offres
          </a>
        </ng-container>

        <!-- Admin Menu -->
        <ng-container *ngIf="role === 'admin'">
          <div class="jm-menu-divider">Administration</div>
          <a routerLink="/admin/users" routerLinkActive="active" class="jm-menu-link">
            <i class="bi bi-people-fill"></i>Utilisateurs
          </a>
          <a routerLink="/admin/jobs" routerLinkActive="active" class="jm-menu-link">
            <i class="bi bi-shield-fill-check"></i>Modération
          </a>
          <a routerLink="/admin/stats" routerLinkActive="active" class="jm-menu-link">
            <i class="bi bi-bar-chart-fill"></i>Analytique
          </a>
        </ng-container>
      </div>

      <div class="jm-sidebar-footer">
        <div class="jm-help-card">
          <div class="help-icon"><i class="bi bi-lightning-charge"></i></div>
          <p>Besoin d'aide ?</p>
          <button class="jm-btn-mini">Support Live</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .jm-sidebar {
      width: var(--sidebar-width);
      height: 100vh;
      position: fixed;
      left: 0;
      top: 0;
      display: flex;
      flex-direction: column;
      z-index: 90;
      border-right: 1px solid rgba(255, 255, 255, 0.3);
      padding: 0 16px;
    }
    
    .jm-sidebar-brand {
      height: var(--navbar-height);
      display: flex;
      align-items: center;
      padding: 0 12px;
      gap: 12px;
      font-weight: 800;
      font-size: 1.1rem;
      color: var(--text-main);
      margin-bottom: 24px;
    }
    .brand-icon { width: 32px; height: 32px; border-radius: 8px; background: var(--grad-primary); color: white; display:flex; align-items:center; justify-content:center; font-size: 1.1rem; }
    
    .jm-menu-list { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 4px; }
    
    .jm-menu-divider {
      padding: 16px 12px 8px;
      font-size: 0.65rem;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--text-muted);
      font-weight: 800;
    }
    
    .jm-menu-link {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 16px;
      text-decoration: none;
      color: var(--text-muted);
      font-weight: 700;
      font-size: 0.9rem;
      border-radius: 14px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    
    .jm-menu-link i { font-size: 1.25rem; }
    
    .jm-menu-link:hover {
      background: rgba(0, 0, 0, 0.03);
      color: var(--primary);
      transform: translateX(4px);
    }
    
    .jm-menu-link.active {
      background: var(--grad-primary);
      color: white;
      box-shadow: 0 8px 16px rgba(79, 70, 229, 0.25);
    }
    .jm-menu-link.active i { color: white; }
    
    .jm-sidebar-footer { padding: 32px 0; }
    .jm-help-card {
      background: #0f172a;
      padding: 24px 16px;
      border-radius: 20px;
      text-align: center;
      color: white;
      position: relative;
      overflow: hidden;
    }
    .help-icon { font-size: 1.8rem; color: var(--secondary); margin-bottom: 8px; }
    .jm-help-card p { font-weight: 800; font-size: 0.9rem; margin-bottom: 12px; }
    .jm-btn-mini { background: var(--grad-primary); border: none; color: white; padding: 6px 16px; border-radius: 10px; font-size: 0.75rem; font-weight: 800; cursor: pointer; }
  `]
})
export class SidebarComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  role: string = '';

  constructor(private auth: AuthService) { }

  ngOnInit(): void {
    this.auth.currentUser$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(user => {
        this.role = user?.role || '';
      });
  }
}
