import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="jm-auth-header">
      <h2>Créer votre compte</h2>
      <p>Rejoignez la communauté JobMatch et boostez votre carrière.</p>
    </div>

    <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="jm-auth-form">
      <div class="jm-form-group">
        <label class="jm-label">Nom complet</label>
        <div class="jm-input-wrapper">
          <i class="bi bi-person"></i>
          <input type="text" class="jm-input" formControlName="name" placeholder="Ex: Ahmed Ben Salah">
        </div>
        <div class="text-danger small mt-2 fw-semibold" *ngIf="f['name'].touched && f['name'].invalid">
          Nom requis
        </div>
      </div>

      <div class="jm-form-group">
        <label class="jm-label">Email Professionnel</label>
        <div class="jm-input-wrapper">
          <i class="bi bi-envelope"></i>
          <input type="email" class="jm-input" formControlName="email" placeholder="votre@email.com">
        </div>
        <div class="text-danger small mt-2 fw-semibold" *ngIf="f['email'].touched && f['email'].invalid">
          Email invalide
        </div>
      </div>

      <div class="jm-form-group">
        <label class="jm-label">Vous êtes ?</label>
        <div class="jm-role-toggle">
          <label class="toggle-option">
            <input type="radio" formControlName="role" value="student">
            <div class="toggle-box">
              <i class="bi bi-mortarboard"></i>
              <span>Diplômé</span>
            </div>
          </label>
          <label class="toggle-option">
            <input type="radio" formControlName="role" value="recruiter">
            <div class="toggle-box">
              <i class="bi bi-building"></i>
              <span>Recruteur</span>
            </div>
          </label>
        </div>
      </div>

      <div class="jm-form-group">
        <label class="jm-label">Mot de passe</label>
        <div class="jm-input-wrapper">
          <i class="bi bi-shield-lock"></i>
          <input type="password" class="jm-input" formControlName="password" placeholder="••••••••">
        </div>
        <div class="text-danger small mt-2 fw-semibold" *ngIf="f['password'].touched && f['password'].invalid">
          Minimum 6 caractères
        </div>
      </div>

      <button type="submit" class="jm-btn jm-btn-primary w-100 py-3 mt-4" [disabled]="registerForm.invalid || loading">
        <span *ngIf="loading" class="jm-spinner"></span>
        {{ loading ? 'Création...' : "S'inscrire gratuitement" }}
      </button>

      <div class="jm-auth-footer">
        <span>Déjà un compte ?</span>
        <a routerLink="/auth/login" class="jm-link">Se connecter</a>
      </div>
    </form>
  `,
  styles: [`
    .jm-auth-header { margin-bottom: 40px; text-align: center; }
    .jm-auth-header h2 { font-size: 2.25rem; font-weight: 800; margin-bottom: 12px; letter-spacing: -0.04em; }
    .jm-auth-header p { color: var(--text-muted); font-size: 1.05rem; font-weight: 500; }
    
    .jm-form-group { margin-bottom: 24px; }
    .jm-label { display: block; margin-bottom: 10px; font-weight: 800; font-size: 0.9rem; color: var(--text-main); }
    
    .jm-input-wrapper { position: relative; }
    .jm-input-wrapper i { position: absolute; left: 18px; top: 50%; transform: translateY(-50%); color: var(--text-muted); font-size: 1.2rem; z-index: 10; transition: color 0.3s; }
    .jm-input:focus + i { color: var(--primary); }
    .jm-input-wrapper .jm-input { padding-left: 52px; }
    
    .jm-role-toggle { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .toggle-option { cursor: pointer; }
    .toggle-option input { display: none; }
    .toggle-box { 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      gap: 12px; 
      padding: 14px; 
      border-radius: 16px; 
      border: 2px solid var(--border-color); 
      background: #fcfdfe;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); 
      font-weight: 800; 
      color: var(--text-muted); 
    }
    .toggle-option input:checked + .toggle-box { 
      border-color: var(--primary); 
      background: var(--primary-light); 
      color: var(--primary); 
      transform: translateY(-2px);
      box-shadow: 0 8px 16px -4px rgba(79, 70, 229, 0.1);
    }
    .toggle-option:hover .toggle-box:not(input:checked + .toggle-box) { border-color: var(--primary); opacity: 0.8; }
    
    .jm-auth-footer { margin-top: 40px; text-align: center; font-size: 1rem; color: var(--text-muted); font-weight: 500; }
    .jm-link { color: var(--primary); font-weight: 800; text-decoration: none; margin-left: 6px; position: relative; }
    .jm-link::after { content: ''; position: absolute; bottom: -2px; left: 0; width: 0; height: 1.5px; background: var(--primary); transition: width 0.3s; }
    .jm-link:hover::after { width: 100%; }

    .w-100 { width: 100%; }
    .mt-4 { margin-top: 32px; }
    .mt-2 { margin-top: 8px; }
    .py-3 { padding-top: 14px; padding-bottom: 14px; }
    .jm-spinner { display: inline-block; width: 1.2rem; height: 1.2rem; border: 3px solid rgba(255,255,255,0.3); border-radius: 50%; border-top-color: #fff; animation: spin 1s ease-in-out infinite; margin-right: 8px; vertical-align: middle; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class RegisterComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  registerForm!: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      role: ['student', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  get f() { return this.registerForm.controls; }

  onSubmit(): void {
    if (this.registerForm.invalid) return;
    this.loading = true;
    this.auth.register(this.registerForm.value)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toastr.success('Compte créé ! Connectez-vous.');
          this.router.navigate(['/auth/login']);
        },
        error: () => { this.loading = false; }
      });
  }
}
