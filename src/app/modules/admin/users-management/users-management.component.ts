import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../core/services/admin.service';

@Component({
  selector: 'app-users-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="jm-page-header">
      <div class="jm-header-info">
        <h1>Gestion des Utilisateurs</h1>
        <p>Pilotez les accès et modérez la communauté JobMatch ({{ filteredUsers.length }} actifs).</p>
      </div>
      <div class="jm-header-actions">
        <div class="jm-search-bar">
          <i class="bi bi-search"></i>
          <input type="text" class="jm-input" [(ngModel)]="searchTerm" (ngModelChange)="applyFilter()" placeholder="Nom, email, lieu...">
        </div>
        <button class="jm-btn jm-btn-outline" (click)="exportUsers()">
          <i class="bi bi-download"></i> Exporter
        </button>
      </div>
    </div>

    <div class="jm-card jm-table-card">
      <div class="jm-table-wrapper">
        <table class="jm-table">
          <thead>
            <tr>
              <th>Utilisateur</th>
              <th>Rôle</th>
              <th>Localisation</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let user of filteredUsers">
              <td>
                <div class="jm-td-user">
                  <div class="jm-user-avatar">{{ user.name.charAt(0) }}</div>
                  <div class="jm-user-details">
                    <div class="jm-user-name">{{ user.name }}</div>
                    <div class="jm-user-email">{{ user.email }}</div>
                  </div>
                </div>
              </td>
              <td>
                <span class="jm-badge" [ngClass]="'jm-badge-' + user.role">
                  {{ user.role === 'student' ? 'Diplômé' : user.role === 'recruiter' ? 'Recruteur' : 'Admin' }}
                </span>
              </td>
              <td>
                <div class="jm-td-location">
                  <i class="bi bi-geo-alt"></i>
                  <span>{{ user.gouvernorat || 'Tunis' }}</span>
                </div>
              </td>
              <td>
                <span class="jm-status-pill" [ngClass]="user.status === 'active' ? 'active' : 'suspended'">
                  {{ user.status === 'active' ? 'Actif' : 'Suspendu' }}
                </span>
              </td>
              <td>
                <div class="jm-table-actions">
                  <button class="jm-btn-icon" title="Voir"><i class="bi bi-eye"></i></button>
                  <button class="jm-btn-icon warning" title="Suspendre" (click)="banUser(user.id)">
                    <i class="bi bi-slash-circle"></i>
                  </button>
                  <button class="jm-btn-icon danger" title="Supprimer"><i class="bi bi-trash"></i></button>
                </div>
              </td>
            </tr>
            <tr *ngIf="filteredUsers.length === 0">
              <td colspan="5" class="jm-table-empty">
                <i class="bi bi-people"></i>
                <p>Aucun utilisateur correspondant à votre recherche.</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .jm-page-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 32px; }
    .jm-header-info h1 { font-size: 2rem; margin-bottom: 4px; }
    .jm-header-info p { color: var(--text-muted); }
    .jm-header-actions { display: flex; gap: 16px; align-items: center; }
    
    .jm-search-bar { position: relative; width: 300px; }
    .jm-search-bar i { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--text-muted); }
    .jm-search-bar .jm-input { padding-left: 40px; }
    
    .jm-table-card { padding: 0; overflow: hidden; }
    .jm-table-wrapper { overflow-x: auto; }
    .jm-table { width: 100%; border-collapse: collapse; text-align: left; }
    .jm-table th { padding: 16px 24px; background: var(--bg-main); color: var(--text-muted); font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid var(--border-color); }
    .jm-table td { padding: 16px 24px; border-bottom: 1px solid var(--border-color); vertical-align: middle; }
    .jm-table tr:last-child td { border-bottom: none; }
    .jm-table tr:hover td { background: var(--bg-main); }
    
    .jm-td-user { display: flex; align-items: center; gap: 12px; }
    .jm-user-avatar { width: 40px; height: 40px; border-radius: 10px; background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.1rem; }
    .jm-user-name { font-weight: 700; color: var(--text-main); font-size: 0.95rem; }
    .jm-user-email { font-size: 0.85rem; color: var(--text-muted); }
    
    .jm-td-location { display: flex; align-items: center; gap: 6px; color: var(--text-muted); font-size: 0.9rem; }
    
    .jm-badge { padding: 4px 10px; border-radius: 6px; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; }
    .jm-badge-student { background: var(--secondary-light); color: var(--secondary); }
    .jm-badge-recruiter { background: var(--primary-light); color: var(--primary); }
    .jm-badge-admin { background: #fee2e2; color: #ef4444; }
    
    .jm-status-pill { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 20px; font-size: 0.85rem; font-weight: 700; }
    .jm-status-pill.active { background: #ecfdf5; color: #10b981; }
    .jm-status-pill.active::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: #10b981; }
    .jm-status-pill.suspended { background: #fef2f2; color: #ef4444; }
    .jm-status-pill.suspended::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: #ef4444; }
    
    .jm-table-actions { display: flex; gap: 8px; }
    .jm-btn-icon { width: 32px; height: 32px; border-radius: 8px; border: 1px solid var(--border-color); background: white; color: var(--text-muted); cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
    .jm-btn-icon:hover { color: var(--primary); border-color: var(--primary); background: var(--primary-light); }
    .jm-btn-icon.warning:hover { color: var(--warning); border-color: var(--warning); background: var(--warning-light); }
    .jm-btn-icon.danger:hover { color: #ef4444; border-color: #ef4444; background: #fee2e2; }
    
    .jm-table-empty { text-align: center; padding: 60px 0; color: var(--text-muted); }
    .jm-table-empty i { font-size: 3rem; opacity: 0.3; margin-bottom: 12px; display: block; }
  `]
})
export class UsersManagementComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  users: any[] = [];
  /** Fixed: was a getter called every change-detection cycle. Now a stored array, recomputed only on filter change. */
  filteredUsers: any[] = [];
  searchTerm = '';

  constructor(private adminService: AdminService) { }

  ngOnInit(): void {
    this.loadUsers();
  }

  /** Fixed: was hardcoded mock data. Now calls real API. */
  loadUsers(): void {
    this.adminService.getUsers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (users) => {
          this.users = users;
          this.applyFilter();
        },
        error: () => { }
      });
  }

  applyFilter(): void {
    if (!this.searchTerm) {
      this.filteredUsers = this.users;
      return;
    }
    const term = this.searchTerm.toLowerCase();
    this.filteredUsers = this.users.filter(u =>
      u.name.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term)
    );
  }

  banUser(userId: number): void {
    this.adminService.banUser(userId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.users = this.users.filter(u => u.id !== userId);
        this.applyFilter();
      });
  }

  exportUsers(): void {
    // TODO: Export CSV
    console.log('Export users');
  }
}
