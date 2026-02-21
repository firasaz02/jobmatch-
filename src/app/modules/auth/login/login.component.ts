import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="jm-auth-header">
      <h2>Ravi de vous revoir</h2>
      <p>Connectez-vous pour accéder à votre espace personnalisé.</p>
    </div>

    <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="jm-auth-form">
      <div class="jm-form-group">
        <label class="jm-label">Identifiant ou Email</label>
        <div class="jm-input-wrapper">
          <i class="bi bi-person"></i>
          <input type="text" class="jm-input" formControlName="email" placeholder="admin, Sarah, ou votre email">
        </div>
      </div>

      <div class="jm-form-group">
        <div class="jm-label-row">
          <label class="jm-label">Mot de passe</label>
          <a routerLink="/auth/forgot-password" class="jm-forgot">Oublié ?</a>
        </div>
        <div class="jm-input-wrapper">
          <i class="bi bi-shield-lock"></i>
          <input type="password" class="jm-input" formControlName="password" placeholder="••••••••">
        </div>
      </div>

      <div class="jm-role-selection">
        <p class="jm-role-label">Accès Rapide Démo</p>
        <div class="jm-role-buttons">
          <button type="button" class="jm-role-btn student" (click)="quickLogin('student')">
            <div class="role-icon"><i class="bi bi-mortarboard"></i></div>
            <div class="role-info">
              <span class="role-name">Diplômé</span>
              <span class="role-desc">Accès candidat</span>
            </div>
          </button>
          <button type="button" class="jm-role-btn recruiter" (click)="quickLogin('recruiter')">
            <div class="role-icon"><i class="bi bi-building"></i></div>
            <div class="role-info">
              <span class="role-name">Recruteur</span>
              <span class="role-desc">Espace entreprise</span>
            </div>
          </button>
        </div>
      </div>

      <div class="jm-divider"><span>OU</span></div>

      <button type="submit" class="jm-btn jm-btn-primary w-100 py-3" [disabled]="loading">
        <span *ngIf="loading" class="jm-spinner"></span>
        {{ loading ? 'Authentification...' : 'Accès Plateforme' }}
      </button>

      <div class="jm-auth-footer">
        <span>Nouveau sur JobMatch ?</span>
        <a routerLink="/auth/register" class="jm-link">Créer un compte</a>
      </div>
    </form>
  `,
  styles: [`
    .jm-auth-header { margin-bottom: 40px; text-align: center; }
    .jm-auth-header h2 { font-size: 2.25rem; font-weight: 800; margin-bottom: 12px; letter-spacing: -0.04em; }
    .jm-auth-header p { color: var(--text-muted); font-size: 1.05rem; font-weight: 500; }
    
    .jm-form-group { margin-bottom: 28px; }
    .jm-label-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
    .jm-forgot { font-size: 0.85rem; font-weight: 700; color: var(--primary); text-decoration: none; transition: opacity 0.2s; }
    .jm-forgot:hover { opacity: 0.8; }
    
    .jm-input-wrapper { position: relative; }
    .jm-input-wrapper i { position: absolute; left: 18px; top: 50%; transform: translateY(-50%); color: var(--text-muted); font-size: 1.2rem; transition: color 0.3s; z-index: 10; }
    .jm-input:focus + i { color: var(--primary); }
    .jm-input-wrapper .jm-input { padding-left: 52px; }
    
    .jm-role-selection { margin: 36px 0; }
    .jm-role-label { font-size: 0.75rem; font-weight: 800; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 20px; text-align: center; }
    .jm-role-buttons { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .jm-role-btn { 
      display: flex; 
      align-items: center; 
      padding: 16px; 
      border-radius: 20px; 
      border: 2px solid var(--border-color); 
      background: #fcfdfe; 
      cursor: pointer; 
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); 
      gap: 12px;
      text-align: left;
    }
    .role-icon { 
      width: 44px; 
      height: 44px; 
      border-radius: 12px; 
      background: white; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      font-size: 1.25rem; 
      color: var(--text-muted); 
      transition: all 0.3s;
      border: 1px solid var(--border-color);
    }
    .role-info { display: flex; flex-direction: column; }
    .role-name { font-size: 0.95rem; font-weight: 800; color: var(--text-main); }
    .role-desc { font-size: 0.75rem; color: var(--text-muted); font-weight: 500; }
    
    .jm-role-btn:hover { border-color: var(--primary); transform: translateY(-4px); box-shadow: 0 12px 24px -8px rgba(0,0,0,0.1); }
    .jm-role-btn:hover .role-icon { background: var(--primary-light); color: var(--primary); border-color: transparent; }
    .jm-role-btn.recruiter:hover { border-color: var(--secondary); }
    .jm-role-btn.recruiter:hover .role-icon { background: var(--secondary-light); color: var(--secondary); }

    .jm-divider { margin: 36px 0; display: flex; align-items: center; color: var(--text-muted); font-size: 0.75rem; font-weight: 800; opacity: 0.5; }
    .jm-divider::before, .jm-divider::after { content: ''; flex: 1; height: 1px; background: var(--border-color); }
    .jm-divider span { padding: 0 16px; }
    
    .jm-auth-footer { margin-top: 40px; text-align: center; font-size: 1rem; color: var(--text-muted); font-weight: 500; }
    .jm-link { color: var(--primary); font-weight: 800; text-decoration: none; margin-left: 6px; position: relative; }
    .jm-link::after { content: ''; position: absolute; bottom: -2px; left: 0; width: 0; height: 1.5px; background: var(--primary); transition: width 0.3s; }
    .jm-link:hover::after { width: 100%; }

    .w-100 { width: 100%; }
    .py-3 { padding-top: 14px; padding-bottom: 14px; }
    .jm-spinner { display: inline-block; width: 1.2rem; height: 1.2rem; border: 3px solid rgba(255,255,255,0.3); border-radius: 50%; border-top-color: #fff; animation: spin 1s ease-in-out infinite; margin-right: 8px; vertical-align: middle; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class LoginComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  loginForm!: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required]],
      password: ['123456']
    });
  }

  get f() { return this.loginForm.controls; }

  quickLogin(role: 'student' | 'recruiter'): void {
    const email = role === 'student' ? 'Sarah' : 'recruiter';
    this.loginForm.patchValue({ email, password: '123456' });
    this.onSubmit();
  }

  onSubmit(): void {
    if (this.loginForm.invalid) return;
    this.loading = true;
    this.auth.login(this.f['email'].value!, this.f['password'].value!)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          const role = res.user.role;
          this.router.navigateByUrl(`/${role}`);
        },
        error: () => { this.loading = false; }
      });
  }
}
