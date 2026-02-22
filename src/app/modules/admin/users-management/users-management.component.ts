import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../core/services/admin.service';

@Component({
  selector: 'app-users-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users-management.component.html',
  styleUrls: ['./users-management.component.css']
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
