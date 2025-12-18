import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type UserRole = 'tasker' | 'doer' | 'admin';

export function useUserRole() {
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentRole, setCurrentRole] = useState<UserRole | null>(null);

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);

      if (error) throw error;

      const userRoles = data?.map(r => r.role as UserRole) || [];
      setRoles(userRoles);
      
      // Set current role from localStorage or default to first role
      const savedRole = localStorage.getItem('currentRole') as UserRole;
      if (savedRole && userRoles.includes(savedRole)) {
        setCurrentRole(savedRole);
      } else if (userRoles.length > 0) {
        setCurrentRole(userRoles[0]);
      }
    } catch (error) {
      console.error('Error fetching roles:', error);
    } finally {
      setLoading(false);
    }
  };

  const switchRole = (role: UserRole) => {
    if (roles.includes(role)) {
      setCurrentRole(role);
      localStorage.setItem('currentRole', role);
    }
  };

  const hasRole = (role: UserRole) => roles.includes(role);

  return { roles, currentRole, loading, switchRole, hasRole };
}
