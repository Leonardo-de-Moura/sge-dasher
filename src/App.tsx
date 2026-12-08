import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { ProtectedRoute, RoleRoute } from './features/auth/components/ProtectedRoute';
import { AuthProvider } from './features/auth/context/AuthContext';
import { ToastProvider } from './shared/ui/Toast';
import { VLibrasWidget } from './shared/ui/VLibrasWidget';

// Lazy loading por rota (code splitting)
const SplashPage = lazy(() =>
  import('./features/auth/pages/SplashPage').then((m) => ({ default: m.SplashPage }))
);
const LandingPage = lazy(() =>
  import('./features/auth/pages/LandingPage').then((m) => ({ default: m.LandingPage }))
);
const RoleSelectionPage = lazy(() =>
  import('./features/auth/pages/RoleSelectionPage').then((m) => ({ default: m.RoleSelectionPage }))
);
const LoginPage = lazy(() =>
  import('./features/auth/pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./features/auth/pages/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const ForgotPasswordPage = lazy(() =>
  import('./features/auth/pages/ForgotPasswordPage').then((m) => ({
    default: m.ForgotPasswordPage,
  }))
);
const EmailSentPage = lazy(() =>
  import('./features/auth/pages/EmailSentPage').then((m) => ({ default: m.EmailSentPage }))
);
const ConfirmEmailPage = lazy(() =>
  import('./features/auth/pages/ConfirmEmailPage').then((m) => ({ default: m.ConfirmEmailPage }))
);
const ResetPasswordPage = lazy(() =>
  import('./features/auth/pages/ResetPasswordPage').then((m) => ({ default: m.ResetPasswordPage }))
);
const TermsOfUsePage = lazy(() =>
  import('./features/auth/pages/TermsOfUsePage').then((m) => ({ default: m.TermsOfUsePage }))
);

// Discente (Aluno)
const StudentDashboardPage = lazy(() =>
  import('./features/eventos/pages/StudentDashboardPage').then((m) => ({
    default: m.StudentDashboardPage,
  }))
);
const StudentEventsPage = lazy(() =>
  import('./features/eventos/pages/StudentEventsPage').then((m) => ({
    default: m.StudentEventsPage,
  }))
);
const StudentRegistrationsPage = lazy(() =>
  import('./features/inscricoes/pages/StudentRegistrationsPage').then((m) => ({
    default: m.StudentRegistrationsPage,
  }))
);
const StudentCheckInPage = lazy(() =>
  import('./features/inscricoes/pages/StudentCheckInPage').then((m) => ({
    default: m.StudentCheckInPage,
  }))
);
const StudentCertificatesPage = lazy(() =>
  import('./features/certificados/pages/StudentCertificatesPage').then((m) => ({
    default: m.StudentCertificatesPage,
  }))
);

// Docente (Professor)
const TeacherDashboardPage = lazy(() =>
  import('./features/eventos/pages/TeacherDashboardPage').then((m) => ({
    default: m.TeacherDashboardPage,
  }))
);
const PerformanceDashboardPage = lazy(() =>
  import('./features/eventos/pages/PerformanceDashboardPage').then((m) => ({
    default: m.PerformanceDashboardPage,
  }))
);
const CreateEventPage = lazy(() =>
  import('./features/eventos/pages/CreateEventPage').then((m) => ({ default: m.CreateEventPage }))
);
const TeacherManagePage = lazy(() =>
  import('./features/eventos/pages/TeacherManagePage').then((m) => ({
    default: m.TeacherManagePage,
  }))
);
const AttendancePage = lazy(() =>
  import('./features/inscricoes/pages/AttendancePage').then((m) => ({ default: m.AttendancePage }))
);
const TeacherQrCodePage = lazy(() =>
  import('./features/inscricoes/pages/TeacherQrCodePage').then((m) => ({
    default: m.TeacherQrCodePage,
  }))
);
const CertificatesPage = lazy(() =>
  import('./features/certificados/pages/CertificatesPage').then((m) => ({
    default: m.CertificatesPage,
  }))
);

// Administrador
const AdminDashboardPage = lazy(() =>
  import('./features/admin/pages/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  }))
);
const AdminUsersPage = lazy(() =>
  import('./features/admin/pages/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminEventsPage = lazy(() =>
  import('./features/admin/pages/AdminEventsPage').then((m) => ({ default: m.AdminEventsPage }))
);
const AdminCertificatesPage = lazy(() =>
  import('./features/admin/pages/AdminCertificatesPage').then((m) => ({
    default: m.AdminCertificatesPage,
  }))
);
const AdminAuditPage = lazy(() =>
  import('./features/admin/pages/AdminAuditPage').then((m) => ({ default: m.AdminAuditPage }))
);

// Comuns e Erros
const ProfilePage = lazy(() =>
  import('./features/perfil/pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const HelpPage = lazy(() =>
  import('./features/perfil/pages/HelpPage').then((m) => ({ default: m.HelpPage }))
);
const ForbiddenPage = lazy(() =>
  import('./features/perfil/pages/ForbiddenPage').then((m) => ({ default: m.ForbiddenPage }))
);
const NotFoundPage = lazy(() =>
  import('./features/perfil/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

const RouteFallback: React.FC = () => (
  <div
    className="min-h-screen bg-[#F8F9FA] flex flex-col items-center justify-center gap-3 text-sm text-gray-600"
    role="status"
    aria-label="Carregando página"
  >
    <Loader2 className="w-7 h-7 animate-spin text-[#006A38]" aria-hidden="true" />
    <span>Carregando...</span>
  </div>
);

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans antialiased">
            <VLibrasWidget />
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                {/* Fluxo público / autenticação */}
                <Route path="/" element={<SplashPage />} />
                <Route path="/bem-vindo" element={<LandingPage />} />
                <Route path="/definir-funcao" element={<RoleSelectionPage />} />
                <Route path="/login" element={<Navigate to="/login/aluno" replace />} />
                <Route path="/login/aluno" element={<LoginPage roleVariant="Aluno" />} />
                <Route path="/login/professor" element={<LoginPage roleVariant="Professor" />} />
                <Route path="/login/admin" element={<LoginPage roleVariant="Administrador" />} />
                <Route path="/cadastro/aluno" element={<RegisterPage roleVariant="Aluno" />} />
                <Route
                  path="/cadastro/professor"
                  element={<RegisterPage roleVariant="Professor" />}
                />
                <Route path="/termos-de-uso" element={<TermsOfUsePage />} />
                <Route path="/recuperar-senha" element={<ForgotPasswordPage />} />
                <Route path="/email-enviado" element={<EmailSentPage />} />
                <Route path="/confirmar-email" element={<ConfirmEmailPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />

                {/* Check-in público (trata returnTo para QR Code) */}
                <Route path="/aluno/check-in" element={<StudentCheckInPage />} />

                {/* Módulo Discente (Aluno, Professor e Administrador podem supervisionar) */}
                <Route element={<ProtectedRoute loginRoleHint="Aluno" />}>
                  <Route element={<RoleRoute minRole="Aluno" />}>
                    <Route path="/aluno/inicio" element={<StudentDashboardPage />} />
                    <Route path="/aluno/eventos" element={<StudentEventsPage />} />
                    <Route path="/aluno/inscricoes" element={<StudentRegistrationsPage />} />
                    <Route path="/aluno/certificados" element={<StudentCertificatesPage />} />
                    <Route path="/aluno/perfil" element={<ProfilePage />} />
                    <Route path="/aluno/ajuda" element={<HelpPage />} />
                  </Route>
                </Route>

                {/* Módulo Docente (Professor e Administrador) */}
                <Route element={<ProtectedRoute loginRoleHint="Professor" />}>
                  <Route element={<RoleRoute minRole="Professor" />}>
                    <Route path="/professor/inicio" element={<TeacherDashboardPage />} />
                  <Route path="/professor/eventos-disponiveis" element={<StudentEventsPage />} />
                    <Route path="/professor/desempenho" element={<PerformanceDashboardPage />} />
                    <Route path="/professor/criar-evento" element={<CreateEventPage />} />
                    <Route path="/professor/editar-evento/:id" element={<CreateEventPage />} />
                    <Route path="/professor/presencas" element={<AttendancePage />} />
                    <Route path="/professor/certificados" element={<CertificatesPage />} />
                    <Route path="/professor/qrcode" element={<TeacherQrCodePage />} />
                    <Route path="/professor/eventos" element={<TeacherManagePage />} />
                    <Route path="/professor/gerenciar" element={<TeacherManagePage />} />
                    <Route path="/professor/perfil" element={<ProfilePage />} />
                    <Route path="/professor/ajuda" element={<HelpPage />} />
                  </Route>
                </Route>

                {/* Módulo Administrador (exclusivo) */}
                <Route element={<ProtectedRoute loginRoleHint="Administrador" />}>
                  <Route element={<RoleRoute minRole="Administrador" />}>
                    <Route path="/admin/inicio" element={<AdminDashboardPage />} />
                    <Route path="/admin/desempenho" element={<PerformanceDashboardPage />} />
                    <Route path="/admin/eventos/inscritos" element={<AttendancePage />} />
                    <Route path="/admin/usuarios" element={<AdminUsersPage />} />
                    <Route path="/admin/eventos" element={<AdminEventsPage />} />
                    <Route path="/admin/certificados" element={<AdminCertificatesPage />} />
                    <Route path="/admin/auditoria" element={<AdminAuditPage />} />
                    <Route path="/admin/perfil" element={<ProfilePage />} />
                    <Route path="/admin/ajuda" element={<HelpPage />} />
                  </Route>
                </Route>

                {/* Erros 403 e 404 */}
                <Route path="/403" element={<ForbiddenPage />} />
                <Route path="/404" element={<NotFoundPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
