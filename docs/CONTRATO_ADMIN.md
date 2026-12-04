# Contrato de API — Perfil Administrador e Endpoints Consolidados (SGE-IFCE)

Este documento descreve o contrato esperado pelo frontend para integração com o backend REST em `.NET` (JWT + RBAC), bem como os novos endpoints do perfil **Administrador**. Enquanto o backend não estiver disponível, o frontend suporta o modo `VITE_USE_MOCK=true` ou o servidor local Express (`server.ts`) com o mesmo envelope e payloads.

---

## Padrão de Envelope e Autenticação

- **Base URL**: `/api` (configurável via `VITE_API_BASE_URL`)
- **Autenticação**: Header `Authorization: Bearer <accessToken>`
- **Refresh de Sessão**: Cookie `HttpOnly; Secure; SameSite=None; Partitioned` (`sge_refresh`) consumido por `POST /api/auth/refresh`
- **Envelope padrão**:
```json
{
  "success": true,
  "message": null,
  "data": {},
  "errors": null
}
```
- **Erros HTTP esperados**:
  - `401 Unauthorized`: Token ausente/expirado (aciona tentativa automática de refresh antes do logout).
  - `403 Forbidden`: Usuário autenticado sem permissão suficiente (ex.: Aluno/Professor acessando `/api/admin/*`). Exibido de forma amigável na UI.
  - `409 Conflict`: Conflito de negócio (ex.: e-mail duplicado, remoção do próprio acesso admin).

---

## 1. Autenticação & Sessão (`/api/auth`)

| Método | Rota | Payload | Resposta (`data`) |
|---|---|---|---|
| `POST` | `/api/auth/login` | `{ email, password }` | `{ token, expiresAt, user }` |
| `POST` | `/api/auth/refresh` | *(cookie `sge_refresh`)* | `{ token, expiresAt, user }` |
| `POST` | `/api/auth/logout` | `-` | `null` |
| `POST` | `/api/auth/register/student` | `{ name, email, matricula, password, confirmPassword }` | `UserProfile` |
| `POST` | `/api/auth/register/teacher` | `{ name, email, siape, password, confirmPassword }` | `UserProfile` |
| `GET` | `/api/auth/profile` | `-` | `UserProfile` (`role`: `"Aluno" \| "Professor" \| "Administrador"`) |
| `POST` | `/api/auth/forgot-password` | `{ email }` | `null` |
| `POST` | `/api/auth/reset-password` | `{ token, newPassword, confirmPassword }` | `null` |
| `GET` | `/api/auth/admin-bootstrap-status` | `-` | `{ requiresSetup: boolean }` |
| `POST` | `/api/auth/admin-bootstrap` | `{ name, email, password, confirmPassword }` | `{ token, expiresAt, user }` |

---

## 2. Área Administrativa (`/api/admin/*`) — Somente `Administrador`

> Todas as rotas abaixo exigem role `"Administrador"` validada no backend. Qualquer outro papel deve receber `403 Forbidden`.

### 2.1 Métricas do Dashboard
- **`GET /api/admin/metricas`**
  - **Resposta (`data`)**:
  ```json
  {
    "totalUsers": 142,
    "usersByRole": {
      "Aluno": 120,
      "Professor": 20,
      "Administrador": 2
    },
    "activeUsers": 138,
    "inactiveUsers": 4,
    "totalEvents": 12,
    "activeEvents": 8,
    "totalRegistrations": 410,
    "issuedCertificates": 195,
    "revokedCertificates": 2
  }
  ```

### 2.2 Gestão de Usuários
- **`GET /api/admin/usuarios`**
  - **Query params**: `?search=&role=Todos|Aluno|Professor|Administrador&status=Todos|Ativo|Inativo&page=1&pageSize=10`
  - **Resposta (`data`)**:
  ```json
  {
    "items": [
      {
        "id": "usr-1",
        "name": "Maria Clara Oliveira",
        "email": "maria.clara@aluno.ifce.edu.br",
        "role": "Aluno",
        "matricula": "202410450012",
        "siape": null,
        "isActive": true,
        "emailConfirmed": true,
        "createdAt": "2026-08-10T12:00:00.000Z"
      }
    ],
    "total": 1,
    "page": 1,
    "pageSize": 10
  }
  ```

- **`GET /api/admin/usuarios/{id}`**
  - **Resposta (`data`)**: Objeto completo do usuário (`AdminUserSummary`) + contadores (`registrationsCount`, `certificatesCount`).

- **`PATCH /api/admin/usuarios/{id}/papel`**
  - **Payload**: `{ "role": "Aluno" | "Professor" | "Administrador" }`
  - **Regra de segurança**: O backend deve retornar `409 Conflict` se o administrador tentar alterar o próprio papel para um nível inferior ou remover o último administrador ativo.
  - **Resposta (`data`)**: `AdminUserSummary` atualizado.

- **`PATCH /api/admin/usuarios/{id}/status`**
  - **Payload**: `{ "isActive": boolean }`
  - **Regra de segurança**: O backend deve impedir que o administrador desative a própria conta (`409 Conflict`).
  - **Resposta (`data`)**: `AdminUserSummary` atualizado.

- **`POST /api/admin/usuarios/{id}/reenviar-confirmacao`**
  - **Payload**: `{}`
  - **Resposta (`data`)**: `{ "sentTo": "email@ifce.edu.br", "sentAt": "ISO-8601" }`.

### 2.3 Gestão Global de Eventos (Moderação)
- **`GET /api/admin/eventos`**
  - **Query params**: `?search=&status=Todos|Aberto|Esgotado|Encerrado|Cancelado`
  - **Resposta (`data`)**: Lista de todos os eventos da plataforma (`AdminEventItem[]`), incluindo `organizerName` e `organizerEmail`.

- **`PUT /api/admin/eventos/{id}`**
  - **Payload**: `{ title, description, category, modality, startDate, endDate, workload, location, totalSlots, status }`
  - **Resposta (`data`)**: Evento atualizado.

- **`PATCH /api/admin/eventos/{id}/cancelar`**
  - **Payload**: `{ "reason"?: string }`
  - **Resposta (`data`)**: Evento com `status: "Cancelado"`.

- **`DELETE /api/admin/eventos/{id}`**
  - **Resposta (`data`)**: `null`.

### 2.4 Supervisão de Certificados
- **`GET /api/admin/certificados`**
  - **Query params**: `?search=&status=Todos|Valido|Revogado` (busca por código verificador, nome do participante ou evento).
  - **Resposta (`data`)**: `AdminCertificateItem[]` (`id`, `eventId`, `eventTitle`, `participantName`, `participantEmail`, `issueDate`, `workload`, `validationCode`, `status`: `"Valido" | "Revogado"`).

- **`PATCH /api/admin/certificados/{id}/revogar`**
  - **Payload**: `{ "reason"?: string }`
  - **Resposta (`data`)**: Certificado atualizado com `status: "Revogado"`.

- **`POST /api/admin/certificados/{id}/reemitir`**
  - **Payload**: `{}`
  - **Resposta (`data`)**: Certificado reativado com novo `validationCode` e `status: "Valido"`.

### 2.5 Log de Auditoria (Somente Leitura)
- **`GET /api/admin/auditoria`**
  - **Query params**: `?limit=50`
  - **Resposta (`data`)**:
  ```json
  [
    {
      "id": "aud-1",
      "actorName": "Administrador SGE",
      "actorEmail": "admin@ifce.edu.br",
      "action": "ALTERAR_PAPEL",
      "targetType": "Usuario",
      "targetLabel": "Maria Clara Oliveira (Aluno -> Professor)",
      "createdAt": "2026-12-03T18:00:00.000Z"
    }
  ]
  ```
