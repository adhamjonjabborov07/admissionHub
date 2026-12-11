import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { getServerSession } from 'next-auth';
import { cache } from 'react';
import bcrypt from 'bcryptjs';
import { prisma } from './db';
import { loginSchema } from './validations';
import { authSecret } from './auth-secret';

export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/auth/login',
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          select: {
            id: true,
            email: true,
            name: true,
            passwordHash: true,
            role: true,
          },
        });
        if (!user) return null;
        if (process.env.NODE_ENV === 'production' && (
          (user.role === 'ADMIN' && parsed.data.password === 'AdminPassword2025!') ||
          (user.email === 'student@unipath.uz' && parsed.data.password === 'Student123!')
        )) return null;

        const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? 'USER';
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string; role?: string }).id = token.id as string;
        (session.user as { id?: string; role?: string }).role = (token.role as string) ?? 'USER';
      }
      return session;
    },
  },
  secret: authSecret,
};

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
}

export const getAppSession = cache(() => getServerSession(authOptions));

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getAppSession();
  if (!session?.user) return null;
  const u = session.user as { id?: string; email?: string | null; name?: string | null; role?: string };
  if (!u.id || !u.email) return null;
  return {
    id: u.id,
    email: u.email,
    name: u.name ?? '',
    role: u.role === 'ADMIN' ? 'ADMIN' : 'USER',
  };
}

export async function requireAdmin(): Promise<SessionUser | null> {
  const user = await getCurrentUser();
  if (!user || user.role !== 'ADMIN') return null;
  return user;
}
