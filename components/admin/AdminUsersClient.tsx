'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import { formatDateShort } from '@/lib/utils';

interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export function AdminUsersClient({ initialUsers }: { initialUsers: AdminUserRow[] }) {
  const { toast } = useToast();
  const [users, setUsers] = React.useState(initialUsers);

  const changeRole = async (userId: string, role: 'USER' | 'ADMIN') => {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error || 'Failed to update role', 'error');
      return;
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: data.user.role } : u))
    );
    toast(`Role updated to ${role}`, 'success');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Users ({users.length})</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase text-muted-foreground">
            <tr>
              <th className="py-3 pr-4">Name</th>
              <th className="py-3 pr-4">Email</th>
              <th className="py-3 pr-4">Joined</th>
              <th className="py-3 pr-4">Role</th>
              <th className="py-3">Change Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="py-3 pr-4 font-medium">{u.name}</td>
                <td className="py-3 pr-4 text-xs text-muted-foreground">{u.email}</td>
                <td className="py-3 pr-4 text-xs text-muted-foreground">
                  {formatDateShort(u.createdAt, 'en')}
                </td>
                <td className="py-3 pr-4">
                  <Badge variant={u.role === 'ADMIN' ? 'default' : 'slate'}>{u.role}</Badge>
                </td>
                <td className="py-3">
                  <Select
                    aria-label={`Role for ${u.email}`}
                    value={u.role}
                    onChange={(e) => changeRole(u.id, e.target.value as 'USER' | 'ADMIN')}
                    className="w-32"
                  >
                    <option value="USER">USER</option>
                    <option value="ADMIN">ADMIN</option>
                  </Select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
