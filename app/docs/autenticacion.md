# Autenticación

## ¿Qué hace esta sección?

El sistema de autenticación gestiona el registro, inicio de sesión, verificación de email y recuperación de contraseñas de los usuarios de Eventia.

## Funcionalidades Principales

- ✅ **Registro de usuarios** - Crear cuenta nueva
- ✅ **Inicio de sesión** - Login con email/password
- ✅ **Verificación de email** - Confirmar email al registrarse
- ✅ **Recuperación de contraseña** - Reset de contraseña por email
- ✅ **Redirección post-login** - Flujo personalizado después del login
- ✅ **Sesiones persistentes** - Mantener sesión activa

## Modelos de Base de Datos

Wasp gestiona la autenticación internamente usando modelos de Prisma que no están en nuestro schema:

- `Auth` - Gestión de autenticación
- `AuthProvider` - Proveedores de autenticación
- `AuthProviderData` - Datos de proveedores

Nuestro modelo `User` se vincula con estos:

```prisma
model User {
  id                        String          @id @default(uuid())
  email                     String?         @unique
  username                  String?         @unique
  isAdmin                   Boolean         @default(false)
  // ... otros campos
}
```

## Operaciones Principales

Wasp proporciona las operaciones de autenticación automáticamente:

- `login` - Iniciar sesión
- `signup` - Registrarse
- `logout` - Cerrar sesión
- `requestPasswordReset` - Solicitar reset
- `resetPassword` - Resetear contraseña
- `sendVerificationEmail` - Reenviar verificación

## Estructura de Archivos

```
src/auth/
├── LoginPage.tsx                    # Página de login
├── SignupPage.tsx                   # Página de registro
├── PostAuthRedirectPage.tsx         # Redirección post-login
├── components/
│   └── CustomLoginForm.tsx          # Formulario personalizado
├── email-and-pass/
│   ├── EmailVerificationPage.tsx   # Verificar email
│   ├── PasswordResetPage.tsx        # Reset contraseña
│   ├── RequestPasswordResetPage.tsx # Solicitar reset
│   └── emails.ts                    # Templates de email
├── hooks/
│   ├── useOnboarding.tsx           # Estado de onboarding
│   └── usePostAuthRedirect.tsx     # Lógica de redirección
└── userSignupFields.ts              # Campos adicionales en signup
```

## Flujo de Uso

### 1. Registro

1. Usuario accede a `/signup`
2. Completa formulario:
   - Email
   - Password
   - Confirmar password
3. Click en "Registrarse"
4. Wasp crea el usuario
5. Se envía email de verificación
6. Usuario es redirigido a `/auth-redirect`

### 2. Verificación de Email

1. Usuario recibe email con link de verificación
2. Click en el link
3. Redirige a `/email-verification`
4. Se verifica el email
5. Redirige a dashboard

### 3. Login

1. Usuario accede a `/login`
2. Ingresa email y password
3. Click en "Iniciar Sesión"
4. Wasp valida credenciales
5. Redirige a `/auth-redirect`
6. `PostAuthRedirectPage` decide:
   - Si email no verificado → `/email-verification`
   - Si verificado → `/dashboard`

### 4. Recuperación de Contraseña

1. Usuario accede a `/request-password-reset`
2. Ingresa email
3. Recibe email con link de reset
4. Click en link
5. Ingresa nueva contraseña
6. Contraseña actualizada

## Ejemplo de Código

### Hook de Autenticación

```typescript
import { useAuth } from 'wasp/client/auth';

function MyComponent() {
  const { data: user, isLoading, error } = useAuth();
  
  if (isLoading) return <div>Cargando...</div>;
  if (error || !user) return <div>No autenticado</div>;
  
  return <div>Bienvenido {getEmail(user)}</div>;
}
```

### Login Personalizado

```typescript
import { login } from 'wasp/client/auth';

async function handleLogin(email: string, password: string) {
  try {
    await login({ email, password });
    // Redirección automática según configuración
  } catch (error) {
    console.error('Error de login:', error);
  }
}
```

### Verificar Email

```typescript
import { sendVerificationEmail } from 'wasp/client/auth';

async function resendVerification() {
  await sendVerificationEmail();
  toast.success('Email de verificación enviado');
}
```

### Post-Auth Redirect

```typescript
// En PostAuthRedirectPage.tsx
export default function PostAuthRedirectPage() {
  const { data: user, isLoading } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (!isLoading && user) {
      const redirectTo = usePostAuthRedirect();
      navigate(redirectTo, { replace: true });
    }
  }, [user, isLoading, navigate]);
  
  return <LoadingSpinner />;
}
```

## Configuración en main.wasp

```wasp
app eventia {
  auth: {
    userEntity: User,
    methods: {
      email: {
        fromField: {
          name: "Eventia",
          email: "noreply@eventia.com"
        },
        emailVerification: {
          clientRoute: EmailVerificationRoute
        },
        passwordReset: {
          clientRoute: PasswordResetRoute
        }
      }
    },
    onAuthFailedRedirectTo: "/login",
    onAuthSucceededRedirectTo: "/auth-redirect"
  }
}

route EmailVerificationRoute { path: "/email-verification", to: EmailVerificationPage }
route PasswordResetRoute { path: "/password-reset", to: PasswordResetPage }
route PostAuthRedirectRoute { path: "/auth-redirect", to: PostAuthRedirectPage }
```

## Cómo Modificar

### Agregar Campos al Registro

1. Actualizar `userSignupFields.ts`:
```typescript
import { defineUserSignupFields } from 'wasp/auth/providers/types';
import { z } from 'zod';

const userDataSchema = z.object({
  email: z.string().email(),
  username: z.string().optional()
});

export const getEmailUserFields = defineUserSignupFields({
  email: (data) => {
    const userData = userDataSchema.parse(data);
    return userData.email;
  },
  username: (data) => {
    const userData = userDataSchema.parse(data);
    return userData.username;
  }
});
```

2. Actualizar `main.wasp`:
```wasp
auth: {
  methods: {
    email: {
      userSignupFields: import { getEmailUserFields } from "@src/auth/userSignupFields"
    }
  }
}
```

3. Actualizar schema si es necesario:
```prisma
model User {
  username String? @unique
}
```

### Cambiar Redirección Post-Login

Editar `usePostAuthRedirect.tsx`:

```typescript
export function usePostAuthRedirect(): string {
  const { data: user } = useAuth();
  const { isOnboardingComplete } = useOnboarding();
  
  if (!isOnboardingComplete) {
    return '/onboarding'; // Nueva ruta
  }
  
  return '/dashboard';
}
```

### Personalizar Templates de Email

Editar `email-and-pass/emails.ts`:

```typescript
export const getVerificationEmailContent: GetVerificationEmailContentFn = ({ 
  verificationLink 
}) => ({
  subject: 'Verifica tu cuenta de Eventia',
  text: `Verifica tu email: ${verificationLink}`,
  html: `
    <h1>Bienvenido a Eventia</h1>
    <p>Verifica tu email:</p>
    <a href="${verificationLink}">Verificar</a>
  `
});
```

## Validaciones

- Email debe ser único
- Password debe cumplir requisitos de seguridad
- Email debe ser válido
- Username debe ser único (si se usa)

## Estados de Usuario

- **No verificado** - Registrado pero email no verificado
- **Verificado** - Email confirmado, acceso completo
- **Admin** - Usuario con permisos administrativos

## Seguridad

- Passwords se hashean con bcrypt
- Tokens JWT para sesiones
- CSRF protection automático
- Rate limiting en endpoints de auth
- Emails de verificación expiran

## Integración con Eventia

El sistema de autenticación se integra con:

- **Eventos**: `organizerId` vincula eventos con usuarios
- **Tickets**: `ownerId` vincula tickets con usuarios
- **Colaboradores**: `userId` en `EventCollaborator`
- **Check-ins**: `staffId` en `CheckIn`

