import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Lightbulb, Award, TrendingUp, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function Dashboard() {
  const { user } = useAuth();

  const { data: profile } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: myIdeas } = useQuery({
    queryKey: ['my-ideas', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data } = await supabase
        .from('ideas')
        .select('*')
        .eq('created_by', user.id)
        .order('created_at', { ascending: false });
      return data || [];
    },
    enabled: !!user?.id,
  });

  const { data: badges } = useQuery({
    queryKey: ['badges', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data } = await supabase
        .from('badges')
        .select('*')
        .eq('user_id', user.id)
        .order('date_earned', { ascending: false });
      return data || [];
    },
    enabled: !!user?.id,
  });

  const { data: validationCount } = useQuery({
    queryKey: ['validation-count', user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;
      const { count } = await supabase
        .from('idea_validations')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);
      return count || 0;
    },
    enabled: !!user?.id,
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-destructive';
  };

  const totalAiScore = myIdeas?.reduce((sum, idea) => sum + (idea.ai_overall_score || 0), 0) || 0;
  const avgAiScore = myIdeas?.length ? (totalAiScore / myIdeas.length).toFixed(0) : 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold">
                Welcome back, <span className="text-gradient">{profile?.name}</span>
              </h1>
              <p className="text-muted-foreground mt-2">
                {profile?.role} • {user?.email}
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            <Card className="card-hover">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <Lightbulb className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <div className="text-3xl font-bold">{myIdeas?.length || 0}</div>
                    <p className="text-sm text-muted-foreground">Ideas Submitted</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="card-hover">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10">
                    <Users className="h-6 w-6 text-accent" />
                  </div>
                  <div>
                    <div className="text-3xl font-bold">{validationCount}</div>
                    <p className="text-sm text-muted-foreground">Validations Done</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="card-hover">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-success/10">
                    <TrendingUp className="h-6 w-6 text-success" />
                  </div>
                  <div>
                    <div className={`text-3xl font-bold ${getScoreColor(Number(avgAiScore))}`}>
                      {avgAiScore}
                    </div>
                    <p className="text-sm text-muted-foreground">Avg AI Score</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="card-hover">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-warning/10">
                    <Award className="h-6 w-6 text-warning" />
                  </div>
                  <div>
                    <div className="text-3xl font-bold">{badges?.length || 0}</div>
                    <p className="text-sm text-muted-foreground">Badges Earned</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {badges && badges.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Your Badges
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  {badges.map((badge) => (
                    <Card key={badge.id} className="bg-muted/30">
                      <CardContent className="pt-6">
                        <div className="text-center space-y-2">
                          <div className="text-4xl">{badge.badge_name.split(' ')[0]}</div>
                          <div className="font-semibold">{badge.badge_name.split(' ').slice(1).join(' ')}</div>
                          <p className="text-xs text-muted-foreground">{badge.badge_description}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(badge.date_earned).toLocaleDateString()}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                My Ideas
              </CardTitle>
            </CardHeader>
            <CardContent>
              {myIdeas && myIdeas.length > 0 ? (
                <div className="space-y-4">
                  {myIdeas.map((idea) => (
                    <Card key={idea.id} className="glow-border">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="font-bold text-lg mb-2">{idea.title}</h3>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                              {idea.description}
                            </p>
                            <div className="flex gap-2 flex-wrap">
                              {idea.industry && <Badge variant="secondary">{idea.industry}</Badge>}
                              {idea.ai_overall_score && (
                                <Badge className={getScoreColor(idea.ai_overall_score)}>
                                  AI: {idea.ai_overall_score}/100
                                </Badge>
                              )}
                              {idea.aggregate_score > 0 && (
                                <Badge variant="outline">
                                  Community: {idea.aggregate_score.toFixed(0)}/100
                                </Badge>
                              )}
                              {idea.validation_count > 0 && (
                                <Badge variant="outline">
                                  {idea.validation_count} validation{idea.validation_count !== 1 ? 's' : ''}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <Link to={`/idea/${idea.id}`}>
                            <Button size="sm">View</Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">You haven't submitted any ideas yet</p>
                  <Link to="/submit">
                    <Button>Submit Your First Idea</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}