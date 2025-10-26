import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function ValidateIdeas() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [ratings, setRatings] = useState({
    market_size: 50,
    differentiation: 50,
    revenue_potential: 50,
    scalability: 50,
  });
  const [comments, setComments] = useState('');

  const { data: ideas, isLoading } = useQuery({
    queryKey: ['ideas-to-validate', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      // Get ideas not created by current user and not yet validated by them
      const { data: validatedIds } = await supabase
        .from('idea_validations')
        .select('idea_id')
        .eq('user_id', user.id);

      const validatedIdeaIds = validatedIds?.map(v => v.idea_id) || [];
      
      let query = supabase
        .from('ideas')
        .select(`
          *,
          profiles:created_by (name, role)
        `)
        .neq('created_by', user.id)
        .order('created_at', { ascending: false });

      if (validatedIdeaIds.length > 0) {
        query = query.not('id', 'in', `(${validatedIdeaIds.join(',')})`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
  });

  const validateMutation = useMutation({
    mutationFn: async (ideaId: string) => {
      const { error } = await supabase
        .from('idea_validations')
        .insert({
          idea_id: ideaId,
          user_id: user!.id,
          ...ratings,
          comments: comments.trim() || null,
        });

      if (error) throw error;

      // Check for Top Validator badge
      const { count: validationCount } = await supabase
        .from('idea_validations')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user!.id);

      if (validationCount && validationCount >= 10) {
        const { data: existingBadge } = await supabase
          .from('badges')
          .select('id')
          .eq('user_id', user!.id)
          .eq('badge_type', 'top_validator')
          .maybeSingle();

        if (!existingBadge) {
          await supabase.from('badges').insert({
            user_id: user!.id,
            badge_type: 'top_validator',
            badge_name: '🔥 Top Validator',
            badge_description: 'Completed 10+ community validations'
          });
          toast.success('Badge Earned: Top Validator! 🔥');
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ideas-to-validate'] });
      toast.success('Validation submitted successfully!');
      setComments('');
      setRatings({
        market_size: 50,
        differentiation: 50,
        revenue_potential: 50,
        scalability: 50,
      });
      setCurrentIndex(0);
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to submit validation');
    },
  });

  const currentIdea = ideas?.[currentIndex];

  const handleNext = () => {
    if (ideas && currentIndex < ideas.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setComments('');
      setRatings({
        market_size: 50,
        differentiation: 50,
        revenue_potential: 50,
        scalability: 50,
      });
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setComments('');
      setRatings({
        market_size: 50,
        differentiation: 50,
        revenue_potential: 50,
        scalability: 50,
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentIdea) {
      validateMutation.mutate(currentIdea.id);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex justify-center items-center py-24">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
      </div>
    );
  }

  if (!ideas || ideas.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-12">
          <Card className="max-w-2xl mx-auto">
            <CardContent className="py-12 text-center space-y-4">
              <h2 className="text-2xl font-bold">No Ideas to Validate</h2>
              <p className="text-muted-foreground">
                You've validated all available ideas! Check back later for new submissions.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold">
              <span className="text-gradient">Validate Ideas</span>
            </h1>
            <p className="text-muted-foreground">
              Help fellow founders by providing valuable feedback
            </p>
            <p className="text-sm text-muted-foreground">
              Idea {currentIndex + 1} of {ideas.length}
            </p>
          </div>

          {currentIdea && (
            <Card className="glow-border">
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-2xl mb-2">{currentIdea.title}</CardTitle>
                    {currentIdea.industry && (
                      <Badge variant="secondary" className="mb-3">
                        {currentIdea.industry}
                      </Badge>
                    )}
                    <CardDescription className="text-base">
                      {currentIdea.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {currentIdea.problem && (
                  <div>
                    <h3 className="font-semibold mb-2">Problem</h3>
                    <p className="text-muted-foreground">{currentIdea.problem}</p>
                  </div>
                )}

                {currentIdea.solution && (
                  <div>
                    <h3 className="font-semibold mb-2">Solution</h3>
                    <p className="text-muted-foreground">{currentIdea.solution}</p>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-4">
                  {currentIdea.target_audience && (
                    <div>
                      <h3 className="font-semibold mb-1 text-sm">Target Audience</h3>
                      <p className="text-muted-foreground text-sm">{currentIdea.target_audience}</p>
                    </div>
                  )}
                  {currentIdea.revenue_model && (
                    <div>
                      <h3 className="font-semibold mb-1 text-sm">Revenue Model</h3>
                      <p className="text-muted-foreground text-sm">{currentIdea.revenue_model}</p>
                    </div>
                  )}
                </div>

                {currentIdea.profiles && typeof currentIdea.profiles === 'object' && 'name' in currentIdea.profiles && (
                  <div className="text-sm text-muted-foreground">
                    Submitted by <span className="font-medium">{currentIdea.profiles.name}</span> • {currentIdea.profiles.role}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Your Validation</CardTitle>
              <CardDescription>
                Rate each parameter from 0-100 based on your assessment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Market Size</Label>
                      <span className="text-2xl font-bold text-primary">{ratings.market_size}</span>
                    </div>
                    <Slider
                      value={[ratings.market_size]}
                      onValueChange={([value]) => setRatings({ ...ratings, market_size: value })}
                      max={100}
                      step={1}
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Differentiation</Label>
                      <span className="text-2xl font-bold text-primary">{ratings.differentiation}</span>
                    </div>
                    <Slider
                      value={[ratings.differentiation]}
                      onValueChange={([value]) => setRatings({ ...ratings, differentiation: value })}
                      max={100}
                      step={1}
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Revenue Potential</Label>
                      <span className="text-2xl font-bold text-primary">{ratings.revenue_potential}</span>
                    </div>
                    <Slider
                      value={[ratings.revenue_potential]}
                      onValueChange={([value]) => setRatings({ ...ratings, revenue_potential: value })}
                      max={100}
                      step={1}
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Scalability</Label>
                      <span className="text-2xl font-bold text-primary">{ratings.scalability}</span>
                    </div>
                    <Slider
                      value={[ratings.scalability]}
                      onValueChange={([value]) => setRatings({ ...ratings, scalability: value })}
                      max={100}
                      step={1}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="comments">Comments (Optional)</Label>
                  <Textarea
                    id="comments"
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    placeholder="Share your thoughts, suggestions, or concerns..."
                    rows={4}
                  />
                </div>

                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrevious}
                    disabled={currentIndex === 0}
                    className="flex-1"
                  >
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    type="submit"
                    disabled={validateMutation.isPending}
                    className="flex-1"
                  >
                    Submit Validation
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleNext}
                    disabled={!ideas || currentIndex >= ideas.length - 1}
                    className="flex-1"
                  >
                    Skip
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}