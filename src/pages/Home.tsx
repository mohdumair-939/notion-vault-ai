import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Lightbulb, Sparkles, Users, TrendingUp, CheckCircle, Zap } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export default function Home() {
  const { user } = useAuth();

  const { data: stats } = useQuery({
    queryKey: ['home-stats', user?.id],
    queryFn: async () => {
      if (!user?.id) return { totalIdeas: 0, validations: 0, aiValidations: 0 };
      
      const [ideasResult, validationsResult] = await Promise.all([
        supabase.from('ideas').select('id', { count: 'exact', head: true }).eq('created_by', user.id),
        supabase.from('idea_validations').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
      ]);

      return {
        totalIdeas: ideasResult.count || 0,
        validations: validationsResult.count || 0,
        aiValidations: ideasResult.count || 0,
      };
    },
    enabled: !!user?.id,
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary animate-pulse">
                <Lightbulb className="h-12 w-12 text-primary-foreground" />
              </div>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold">
              <span className="text-gradient">Idea Vault</span>
              <br />
              <span className="text-foreground">Unlock the Power of Validation</span>
            </h1>
            
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Transform your startup ideas into validated opportunities with AI-powered insights and community feedback
            </p>

            <div className="flex gap-4 justify-center">
              <Link to="/auth">
                <Button size="lg" className="text-lg px-8">
                  Get Started Free
                </Button>
              </Link>
              <Link to="/explore">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  Explore Ideas
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-16 max-w-5xl mx-auto">
            <Card className="card-hover glow-border">
              <CardContent className="pt-6">
                <div className="flex justify-center mb-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                    <Sparkles className="h-8 w-8 text-primary" />
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-2 text-center">AI-Powered Analysis</h3>
                <p className="text-muted-foreground text-center">
                  Get instant, detailed validation of your ideas using advanced AI technology
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover glow-border">
              <CardContent className="pt-6">
                <div className="flex justify-center mb-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-accent/10">
                    <Users className="h-8 w-8 text-accent" />
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-2 text-center">Community Validation</h3>
                <p className="text-muted-foreground text-center">
                  Get feedback from fellow founders and campus leads to refine your ideas
                </p>
              </CardContent>
            </Card>

            <Card className="card-hover glow-border">
              <CardContent className="pt-6">
                <div className="flex justify-center mb-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-success/10">
                    <TrendingUp className="h-8 w-8 text-success" />
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-2 text-center">Track Progress</h3>
                <p className="text-muted-foreground text-center">
                  Earn badges, view analytics, and watch your ideas evolve into ventures
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="mt-20 max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">How Idea Validation Works</h2>
            <div className="grid md:grid-cols-4 gap-8">
              {[
                { icon: Lightbulb, title: 'Submit Your Idea', desc: 'Share your startup concept with detailed information' },
                { icon: Sparkles, title: 'AI Analysis', desc: 'Get instant validation with detailed insights' },
                { icon: Users, title: 'Community Feedback', desc: 'Receive ratings from other founders' },
                { icon: CheckCircle, title: 'Refine & Launch', desc: 'Use insights to improve and execute' },
              ].map((step, index) => (
                <div key={index} className="text-center space-y-3">
                  <div className="flex justify-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 border-2 border-primary">
                      <step.icon className="h-8 w-8 text-primary" />
                    </div>
                  </div>
                  <h3 className="font-bold">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold">
              Welcome to <span className="text-gradient">Idea Vault</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Your hub for validating and discovering groundbreaking startup ideas
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="card-hover">
              <CardContent className="pt-6">
                <div className="text-center space-y-2">
                  <div className="text-4xl font-bold text-primary">{stats?.totalIdeas || 0}</div>
                  <p className="text-sm text-muted-foreground">Ideas Submitted</p>
                </div>
              </CardContent>
            </Card>

            <Card className="card-hover">
              <CardContent className="pt-6">
                <div className="text-center space-y-2">
                  <div className="text-4xl font-bold text-accent">{stats?.validations || 0}</div>
                  <p className="text-sm text-muted-foreground">Validations Done</p>
                </div>
              </CardContent>
            </Card>

            <Card className="card-hover">
              <CardContent className="pt-6">
                <div className="text-center space-y-2">
                  <div className="text-4xl font-bold text-success">{stats?.aiValidations || 0}</div>
                  <p className="text-sm text-muted-foreground">AI Validations</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/submit">
              <Button size="lg" className="text-lg px-8">
                <Lightbulb className="mr-2 h-5 w-5" />
                Submit Your Idea
              </Button>
            </Link>
            <Link to="/validate">
              <Button size="lg" variant="outline" className="text-lg px-8">
                <Zap className="mr-2 h-5 w-5" />
                Validate Ideas
              </Button>
            </Link>
          </div>

          <Card className="glow-border bg-gradient-to-br from-primary/5 to-accent/5">
            <CardContent className="pt-8">
              <div className="max-w-3xl mx-auto">
                <h2 className="text-2xl font-bold mb-4 text-center">Platform Overview</h2>
                <div className="space-y-4 text-muted-foreground">
                  <p className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-success mt-0.5 shrink-0" />
                    <span><strong className="text-foreground">Submit Ideas:</strong> Share your startup concepts and receive instant AI-powered validation with detailed insights on market size, differentiation, revenue potential, and scalability</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-success mt-0.5 shrink-0" />
                    <span><strong className="text-foreground">Community Validation:</strong> Help fellow founders by validating their ideas and get feedback on yours from experienced entrepreneurs</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-success mt-0.5 shrink-0" />
                    <span><strong className="text-foreground">Idea Bank:</strong> Explore validated ideas from the community, bookmark favorites, and get inspired by innovative concepts</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <CheckCircle className="h-5 w-5 text-success mt-0.5 shrink-0" />
                    <span><strong className="text-foreground">Earn Badges:</strong> Build your reputation by earning badges for submitting great ideas and helping validate others</span>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}