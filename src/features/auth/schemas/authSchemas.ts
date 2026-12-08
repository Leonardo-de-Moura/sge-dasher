import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Informe um e-mail válido.'),
  password: z.string().min(1, 'Informe sua senha.'),
});

export const registerStudentSchema = z
  .object({
    name: z.string().trim().min(3, 'Informe seu nome completo.'),
    email: z.string().trim().email('Informe um e-mail válido.'),
    matricula: z.string().trim().optional().or(z.literal('')).refine((value) => !value || value.length >= 4 && value.length <= 40, 'A matrícula deve ter entre 4 e 40 caracteres.'),
    password: z
      .string()
      .min(8, 'A senha deve ter pelo menos 8 caracteres.')
      .regex(/[A-Za-z]/, 'A senha deve conter letras.')
      .regex(/\d/, 'A senha deve conter números.'),
    confirmPassword: z.string().min(1, 'Confirme sua senha.'),
    acceptedTerms: z.literal(true, {
      error: 'É necessário concordar com os Termos de Uso.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem.',
    path: ['confirmPassword'],
  });

export const registerTeacherSchema = z
  .object({
    name: z.string().trim().min(3, 'Informe seu nome completo.'),
    email: z.string().trim().email('Informe um e-mail institucional válido.'),
    siape: z.string().trim().min(4, 'Informe seu número SIAPE.'),
    password: z
      .string()
      .min(8, 'A senha deve ter pelo menos 8 caracteres.')
      .regex(/[A-Za-z]/, 'A senha deve conter letras.')
      .regex(/\d/, 'A senha deve conter números.'),
    confirmPassword: z.string().min(1, 'Confirme sua senha.'),
    acceptedTerms: z.literal(true, {
      error: 'É necessário concordar com os Termos de Uso.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem.',
    path: ['confirmPassword'],
  });

export const adminBootstrapSchema = z
  .object({
    name: z.string().trim().min(3, 'Informe o nome do administrador.'),
    email: z.string().trim().email('Informe um e-mail institucional válido.'),
    password: z
      .string()
      .min(8, 'A senha deve ter pelo menos 8 caracteres.')
      .regex(/[A-Za-z]/, 'A senha deve conter letras.')
      .regex(/\d/, 'A senha deve conter números.'),
    confirmPassword: z.string().min(1, 'Confirme sua senha.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem.',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Informe um e-mail válido.'),
});

export const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'A senha deve ter pelo menos 8 caracteres.')
      .regex(/[A-Za-z]/, 'A senha deve conter letras.')
      .regex(/\d/, 'A senha deve conter números.'),
    confirmPassword: z.string().min(1, 'Confirme sua nova senha.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'As senhas digitadas não coincidem.',
    path: ['confirmPassword'],
  });
