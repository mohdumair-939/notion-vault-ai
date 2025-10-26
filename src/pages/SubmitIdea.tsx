import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { Lightbulb, CheckCircle, Sparkles, Users, TrendingUp } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function SubmitIdea() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    problem: '',
    solution: '',
    industry: '',
    targetAudience: '',
    revenueModel: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      // Call AI validation function
      const { data: aiResult, error: aiError } = await supabase.functions.invoke('validate-idea', {
        body: formData
      });

      if (aiError) throw aiError;

      // Save idea to database
      const { data: idea, error: dbError } = await supabase
        .from('ideas')
        .insert({
          title: formData.title,
          description: formData.description,
          problem: formData.problem,
          solution: formData.solution,
          industry: formData.industry,
          target_audience: formData.targetAudience,
          revenue_model: formData.revenueModel,
          created_by: user.id,
          ai_overall_score: aiResult.overall_score,
          ai_market_size: aiResult.market_size,
          ai_differentiation: aiResult.differentiation,
          ai_revenue_potential: aiResult.revenue_potential,
          ai_scalability: aiResult.scalability,
          ai_summary: aiResult.summary,
          ai_competitors: aiResult.competitors,
          ai_loopholes: aiResult.loopholes,
        })
        .select()
        .single();

      if (dbError) throw dbError;

      // Check for Early Founder badge
      const { data: existingBadge } = await supabase
        .from('badges')
        .select('id')
        .eq('user_id', user.id)
        .eq('badge_type', 'early_founder')
        .maybeSingle();

      if (!existingBadge) {
        await supabase.from('badges').insert({
          user_id: user.id,
          badge_type: 'early_founder',
          badge_name: '🌟 Early Founder',
          badge_description: 'Submitted your first idea'
        });
      }

      // Check for Innovator badge if score > 80
      if (aiResult.overall_score > 80) {
        const { data: innovatorBadge } = await supabase
          .from('badges')
          .select('id')
          .eq('user_id', user.id)
          .eq('badge_type', 'innovator')
          .maybeSingle();

        if (!innovatorBadge) {
          await supabase.from('badges').insert({
            user_id: user.id,
            badge_type: 'innovator',
            badge_name: '💡 Innovator',
            badge_description: 'Submitted an idea with >80 overall score'
          });
        }
      }

      setValidationResult(aiResult);
      toast.success('Idea validated successfully!');
    } catch (error: any) {
      console.error('Error:', error);
      toast.error(error.message || 'Failed to validate idea');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-destructive';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-success';
    if (score >= 60) return 'bg-warning';
    return 'bg-destructive';
  };

  if (validationResult) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto space-y-6">
            <Card className="glow-border">
              <CardHeader>
                <CardTitle className="text-3xl text-center">Validation Complete! 🎉</CardTitle>
                <CardDescription className="text-center text-lg">
                  Here's what we learned about your idea
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center">
                  <div className={`text-6xl font-bold ${getScoreColor(validationResult.overall_score)}`}>
                    {validationResult.overall_score}/100
                  </div>
                  <p className="text-muted-foreground mt-2">Overall Score</p>
                </div>

                <Card className="bg-muted/30">
                  <CardHeader>
                    <CardTitle className="text-xl">📊 Market Size</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">{validationResult.market_size}</p>
                  </CardContent>
                </Card>

                <Card className="bg-muted/30">
                  <CardHeader>
                    <CardTitle className="text-xl">⚡ Differentiation</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">{validationResult.differentiation}</p>
                  </CardContent>
                </Card>

                <Card className="bg-muted/30">
                  <CardHeader>
                    <CardTitle className="text-xl">💰 Revenue Potential</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">{validationResult.revenue_potential}</p>
                  </CardContent>
                </Card>

                <Card className="bg-muted/30">
                  <CardHeader>
                    <CardTitle className="text-xl">📈 Scalability</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground leading-relaxed">{validationResult.scalability}</p>
                  </CardContent>
                </Card>

                <Card className="bg-primary/5 border-primary/20">
                  <CardHeader>
                    <CardTitle className="text-xl">📝 Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="leading-relaxed">{validationResult.summary}</p>
                  </CardContent>
                </Card>

                {validationResult.competitors && validationResult.competitors.length > 0 && (
                  <Card className="bg-muted/30">
                    <CardHeader>
                      <CardTitle className="text-xl">🏢 Top Competitors</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {validationResult.competitors.map((comp: any, index: number) => (
                          <div key={index} className="border-l-4 border-primary pl-4">
                            <h4 className="font-bold">{comp.name}</h4>
                            {comp.website && (
                              <a href={comp.website} target="_blank" rel="noopener noreferrer" className="text-sm text-accent hover:underline">
                                {comp.website}
                              </a>
                            )}
                            <p className="text-sm text-muted-foreground mt-1">{comp.description}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {validationResult.loopholes && (
                  <Card className="bg-destructive/5 border-destructive/20">
                    <CardHeader>
                      <CardTitle className="text-xl">⚠️ Potential Loopholes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="leading-relaxed">{validationResult.loopholes}</p>
                    </CardContent>
                  </Card>
                )}

                <div className="flex gap-4 justify-center pt-4">
                  <Button onClick={() => navigate('/dashboard')}>
                    View Dashboard
                  </Button>
                  <Button variant="outline" onClick={() => {
                    setValidationResult(null);
                    setFormData({
                      title: '',
                      description: '',
                      problem: '',
                      solution: '',
                      industry: '',
                      targetAudience: '',
                      revenueModel: '',
                    });
                  }}>
                    Submit Another Idea
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold">
              Submit Your <span className="text-gradient">Startup Idea</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              Get instant AI validation and community feedback
            </p>
          </div>

          <Card className="glow-border">
            <CardHeader>
              <CardTitle className="text-2xl">Idea Details</CardTitle>
              <CardDescription>
                The more detail you provide, the better validation you'll receive
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Idea Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., AI-Powered Study Assistant"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe your idea in detail..."
                    rows={4}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="problem">Problem Statement</Label>
                  <Textarea
                    id="problem"
                    value={formData.problem}
                    onChange={(e) => setFormData({ ...formData, problem: e.target.value })}
                    placeholder="What problem does this solve?"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="solution">Proposed Solution</Label>
                  <Textarea
                    id="solution"
                    value={formData.solution}
                    onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
                    placeholder="How does your idea solve the problem?"
                    rows={3}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="industry">Industry</Label>
                    <Select value={formData.industry} onValueChange={(value) => setFormData({ ...formData, industry: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select industry" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Technology">Technology</SelectItem>
                        <SelectItem value="Education">Education</SelectItem>
                        <SelectItem value="Healthcare">Healthcare</SelectItem>
                        <SelectItem value="E-commerce">E-commerce</SelectItem>
                        <SelectItem value="Fintech">Fintech</SelectItem>
                        <SelectItem value="SaaS">SaaS</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="revenueModel">Revenue Model</Label>
                    <Select value={formData.revenueModel} onValueChange={(value) => setFormData({ ...formData, revenueModel: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select revenue model" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Subscription">Subscription</SelectItem>
                        <SelectItem value="Freemium">Freemium</SelectItem>
                        <SelectItem value="One-time Purchase">One-time Purchase</SelectItem>
                        <SelectItem value="Advertising">Advertising</SelectItem>
                        <SelectItem value="Commission">Commission</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="targetAudience">Target Audience</Label>
                  <Input
                    id="targetAudience"
                    value={formData.targetAudience}
                    onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                    placeholder="e.g., College students, Small businesses"
                  />
                </div>

                <Button type="submit" className="w-full" size="lg" disabled={loading}>
                  {loading ? (
                    <>
                      <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                      Validating with AI...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-5 w-5" />
                      Validate My Idea
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-primary/5 to-accent/5 glow-border">
            <CardHeader>
              <CardTitle className="text-xl">What Happens Next?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Instant AI Validation</h4>
                    <p className="text-sm text-muted-foreground">
                      Our AI analyzes your idea across multiple dimensions including market size, differentiation, revenue potential, and scalability
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Community Validation</h4>
                    <p className="text-sm text-muted-foreground">
                      Other founders and campus leads can validate your idea, providing additional perspective
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-success text-white">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Dashboard Update</h4>
                    <p className="text-sm text-muted-foreground">
                      Track your idea's performance, earn badges, and view analytics in your personal dashboard
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}