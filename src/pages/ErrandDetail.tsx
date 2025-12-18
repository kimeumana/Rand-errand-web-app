import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useUserRole } from '@/hooks/useUserRole';
import { ArrowLeft, Clock, DollarSign } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';

interface Application {
  id: string;
  message: string;
  status: string;
  doer: {
    id: string;
    full_name: string;
  };
}

export default function ErrandDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { currentRole } = useUserRole();
  const [errand, setErrand] = useState<any>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [applicationMessage, setApplicationMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [hasApplied, setHasApplied] = useState(false);

  useEffect(() => {
    if (id) {
      fetchErrandDetails();
    }
  }, [id]);

  const fetchErrandDetails = async () => {
    try {
      const { data: errandData, error: errandError } = await supabase
        .from('errands')
        .select(`
          *,
          tasker:profiles!errands_tasker_id_fkey(full_name),
          assigned_doer:profiles!errands_assigned_doer_id_fkey(full_name)
        `)
        .eq('id', id)
        .single();

      if (errandError) throw errandError;
      setErrand(errandData);

      const { data: appsData, error: appsError } = await supabase
        .from('applications')
        .select(`
          id,
          message,
          status,
          doer:profiles!applications_doer_id_fkey(id, full_name)
        `)
        .eq('errand_id', id);

      if (appsError) throw appsError;
      setApplications(appsData || []);

      const { data: { user } } = await supabase.auth.getUser();
      if (user && appsData) {
        setHasApplied(appsData.some((app: any) => app.doer.id === user.id));
      }
    } catch (error) {
      console.error('Error fetching errand:', error);
      toast({
        title: 'Error',
        description: 'Failed to load errand details',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from('applications')
        .insert({
          errand_id: id,
          doer_id: user.id,
          message: applicationMessage,
        });

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Application submitted successfully',
      });

      setApplicationMessage('');
      fetchErrandDetails();
    } catch (error) {
      console.error('Error applying:', error);
      toast({
        title: 'Error',
        description: 'Failed to submit application',
        variant: 'destructive',
      });
    }
  };

  const handleSelectDoer = async (doerId: string) => {
    try {
      const { error } = await supabase
        .from('errands')
        .update({ 
          assigned_doer_id: doerId,
          status: 'assigned'
        })
        .eq('id', id);

      if (error) throw error;

      // Create chat
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase
        .from('chats')
        .insert({
          errand_id: id,
          tasker_id: user.id,
          doer_id: doerId,
        });

      toast({
        title: 'Success',
        description: 'Doer assigned successfully',
      });

      navigate(`/chat/${id}`);
    } catch (error) {
      console.error('Error selecting doer:', error);
      toast({
        title: 'Error',
        description: 'Failed to assign doer',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return <DashboardLayout><div className="p-8">Loading...</div></DashboardLayout>;
  }

  if (!errand) {
    return <DashboardLayout><div className="p-8">Errand not found</div></DashboardLayout>;
  }

  return (
    <DashboardLayout>
      <div className="p-8 space-y-6 animate-fade-in">
        <Button variant="ghost" onClick={() => navigate('/errands')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Errands
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{errand.title}</CardTitle>
            <div className="flex items-center gap-4 mt-2">
              <div className="flex items-center gap-1 text-primary font-medium">
                <DollarSign className="h-5 w-5" />
                <span>KSh {errand.estimated_pay.toLocaleString()}</span>
              </div>
              {errand.estimated_time && (
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-5 w-5" />
                  <span>{errand.estimated_time}</span>
                </div>
              )}
              <Badge>{errand.status}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground">{errand.description}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                Posted by: {errand.tasker?.full_name}
              </p>
            </div>
          </CardContent>
        </Card>

        {currentRole === 'tasker' && (
          <Card>
            <CardHeader>
              <CardTitle>Applications ({applications.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {applications.length === 0 ? (
                <p className="text-muted-foreground">No applications yet</p>
              ) : (
                applications.map((app) => (
                  <div key={app.id} className="border border-border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>
                            {app.doer.full_name.substring(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold">{app.doer.full_name}</p>
                          <Badge variant="outline">{app.status}</Badge>
                        </div>
                      </div>
                      {app.status === 'pending' && errand.status === 'pending' && (
                        <Button onClick={() => handleSelectDoer(app.doer.id)}>
                          Select Doer
                        </Button>
                      )}
                    </div>
                    {app.message && (
                      <p className="text-sm text-muted-foreground">{app.message}</p>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        )}

        {currentRole === 'doer' && !hasApplied && errand.status === 'pending' && (
          <Card>
            <CardHeader>
              <CardTitle>Apply for this Errand</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Why are you a good fit for this errand?"
                value={applicationMessage}
                onChange={(e) => setApplicationMessage(e.target.value)}
              />
              <Button onClick={handleApply}>Submit Application</Button>
            </CardContent>
          </Card>
        )}

        {currentRole === 'doer' && hasApplied && (
          <Card>
            <CardContent className="py-6">
              <p className="text-center text-muted-foreground">
                You have already applied for this errand
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
