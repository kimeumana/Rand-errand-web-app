import { useUserRole } from '@/hooks/useUserRole';
import { Button } from './ui/button';
import { UserCircle2, Briefcase } from 'lucide-react';

export function RoleSwitcher() {
  const { roles, currentRole, switchRole } = useUserRole();

  if (roles.length <= 1) return null;

  return (
    <div className="flex gap-2 p-4 border-b border-border">
      {roles.includes('tasker') && (
        <Button
          variant={currentRole === 'tasker' ? 'default' : 'outline'}
          onClick={() => switchRole('tasker')}
          className="flex-1"
        >
          <Briefcase className="h-4 w-4 mr-2" />
          Tasker
        </Button>
      )}
      {roles.includes('doer') && (
        <Button
          variant={currentRole === 'doer' ? 'default' : 'outline'}
          onClick={() => switchRole('doer')}
          className="flex-1"
        >
          <UserCircle2 className="h-4 w-4 mr-2" />
          Doer
        </Button>
      )}
    </div>
  );
}
