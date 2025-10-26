import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Search, Bookmark, TrendingUp, Users, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Explore() {
  const [searchTerm, setSearchTerm] = useState('');
  const [industryFilter, setIndustryFilter] = useState('all');

  const { data: ideas, isLoading } = useQuery({
    queryKey: ['ideas'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ideas')
        .select(`
          *,
          profiles:created_by (name, role)
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  const filteredIdeas = ideas?.filter(idea => {
    const matchesSearch = searchTerm === '' || 
      idea.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      idea.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesIndustry = industryFilter === 'all' || idea.industry === industryFilter;
    
    return matchesSearch && matchesIndustry;
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-destructive';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-success/10 border-success/20';
    if (score >= 60) return 'bg-warning/10 border-warning/20';
    return 'bg-destructive/10 border-destructive/20';
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold">
              <span className="text-gradient">Idea Bank</span>
            </h1>
            <p className="text-muted-foreground text-lg">
              Explore validated startup ideas from the community
            </p>
          </div>

          <Card>
            <CardContent className="pt-6">
              <div className="flex gap-4 flex-wrap">
                <div className="flex-1 min-w-[200px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search ideas..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Button
                    variant={industryFilter === 'all' ? 'default' : 'outline'}
                    onClick={() => setIndustryFilter('all')}
                    size="sm"
                  >
                    All
                  </Button>
                  {['Technology', 'Education', 'Healthcare', 'E-commerce', 'Fintech', 'SaaS'].map((industry) => (
                    <Button
                      key={industry}
                      variant={industryFilter === industry ? 'default' : 'outline'}
                      onClick={() => setIndustryFilter(industry)}
                      size="sm"
                    >
                      {industry}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredIdeas?.map((idea) => (
                <Card key={idea.id} className="card-hover glow-border flex flex-col">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-xl line-clamp-2">{idea.title}</CardTitle>
                      {idea.industry && (
                        <Badge variant="secondary" className="shrink-0">
                          {idea.industry}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-3">{idea.description}</p>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      {idea.ai_overall_score && (
                        <div className={`flex items-center justify-between p-3 rounded-lg border ${getScoreBg(idea.ai_overall_score)}`}>
                          <div className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4" />
                            <span className="text-sm font-medium">AI Score</span>
                          </div>
                          <span className={`text-lg font-bold ${getScoreColor(idea.ai_overall_score)}`}>
                            {idea.ai_overall_score}/100
                          </span>
                        </div>
                      )}
                      
                      {idea.aggregate_score > 0 && (
                        <div className="flex items-center justify-between p-3 rounded-lg border bg-accent/10 border-accent/20">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            <span className="text-sm font-medium">Community</span>
                          </div>
                          <span className="text-lg font-bold text-accent">
                            {idea.aggregate_score.toFixed(0)}/100
                          </span>
                        </div>
                      )}

                      {idea.validation_count > 0 && (
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          {idea.validation_count} community validation{idea.validation_count !== 1 ? 's' : ''}
                        </div>
                      )}

                      {idea.profiles && typeof idea.profiles === 'object' && 'name' in idea.profiles && (
                        <div className="text-xs text-muted-foreground">
                          By {idea.profiles.name} • {idea.profiles.role}
                        </div>
                      )}
                    </div>

                    <Link to={`/idea/${idea.id}`} className="w-full">
                      <Button className="w-full" size="sm">
                        View Details
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {!isLoading && filteredIdeas?.length === 0 && (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No ideas found. Try adjusting your search or filters.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}