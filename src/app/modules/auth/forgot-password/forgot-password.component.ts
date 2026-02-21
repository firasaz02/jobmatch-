import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="jm-auth-header">
      <h2>Récupération</h2>
      <p>Entrez votre email pour recevoir un lien de réinitialisation.</p>
    </div>

    <form [formGroup]="form" (ngSubmit)="$event.preventDefault(); onSubmit()" class="jm-auth-form">
      <div class="jm-form-group">
        <label class="jm-label">Email de récupération</label>
        <div class="jm-input-wrapper">
          <i class="bi bi-envelope"></i>
          <input type="email" class="jm-input" formControlName="email" placeholder="votre@email.com">
        </div>
        <div class="text-danger small mt-2 fw-semibold" *ngIf="form.get('email')?.touched && form.get('email')?.invalid">
          Email invalide
        </div>
      </div>

      <button type="submit" class="jm-btn jm-btn-primary w-100 py-3 mt-4" [disabled]="form.invalid || loading">
        <span *ngIf="loading" class="jm-spinner"></span>
        {{ loading ? 'Envoi...' : 'Envoyer le lien de secours' }}
      </button>

      <div class="jm-auth-footer">
        <a routerLink="/auth/login" class="jm-link">
          <i class="bi bi-arrow-left"></i> Retour à la connexion
        </a>
      </div>
    </form>
  `,
  styles: [`
    .jm-auth-header { margin-bottom: 40px; text-align: center; }
    .jm-auth-header h2 { font-size: 2.25rem; font-weight: 800; margin-bottom: 12px; letter-spacing: -0.04em; }
    .jm-auth-header p { color: var(--text-muted); font-size: 1.05rem; font-weight: 500; }
    
    .jm-form-group { margin-bottom: 28px; }
    .jm-label { display: block; margin-bottom: 10px; font-weight: 800; font-size: 0.9rem; color: var(--text-main); }
    
    .jm-input-wrapper { position: relative; }
    .jm-input-wrapper i { position: absolute; left: 18px; top: 50%; transform: translateY(-50%); color: var(--text-muted); font-size: 1.2rem; z-index: 10; transition: color 0.3s; }
    .jm-input:focus + i { color: var(--primary); }
    .jm-input-wrapper .jm-input { padding-left: 52px; }
    
    .jm-auth-footer { margin-top: 40px; text-align: center; font-size: 1rem; }
    .jm-link { color: var(--primary); font-weight: 800; text-decoration: none; display: flex; align-items: center; justify-content: center; gap: 8px; transition: all 0.3s; position: relative; width: fit-content; margin: 0 auto; }
    .jm-link:hover { transform: translateX(-4px); }

    .w-100 { width: 100%; }
    .mt-4 { margin-top: 32px; }
    .mt-2 { margin-top: 8px; }
    .py-3 { padding-top: 14px; padding-bottom: 14px; }
    .jm-spinner { display: inline-block; width: 1.2rem; height: 1.2rem; border: 3px solid rgba(255,255,255,0.3); border-radius: 50%; border-top-color: #fff; animation: spin 1s ease-in-out infinite; margin-right: 8px; vertical-align: middle; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class ForgotPasswordComponent implements OnInit {
  form!: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    setTimeout(() => {
      this.toastr.info('Lien de réinitialisation envoyé si le compte existe.');
      this.loading = false;
    }, 1000);
  }
}
