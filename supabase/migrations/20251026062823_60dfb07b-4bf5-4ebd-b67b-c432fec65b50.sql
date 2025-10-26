-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT,
  email TEXT,
  role TEXT CHECK (role IN ('Founder', 'Campus Lead', 'Non-Campus Lead')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Create ideas table
CREATE TABLE public.ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  problem TEXT,
  solution TEXT,
  industry TEXT,
  target_audience TEXT,
  revenue_model TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  ai_overall_score INTEGER,
  ai_market_size TEXT,
  ai_differentiation TEXT,
  ai_revenue_potential TEXT,
  ai_scalability TEXT,
  ai_summary TEXT,
  ai_competitors JSONB,
  ai_loopholes TEXT,
  aggregate_score DECIMAL(5,2) DEFAULT 0,
  aggregated_market_size DECIMAL(5,2) DEFAULT 0,
  aggregated_differentiation DECIMAL(5,2) DEFAULT 0,
  aggregated_revenue_potential DECIMAL(5,2) DEFAULT 0,
  aggregated_scalability DECIMAL(5,2) DEFAULT 0,
  validation_count INTEGER DEFAULT 0,
  is_bookmarked BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on ideas
ALTER TABLE public.ideas ENABLE ROW LEVEL SECURITY;

-- Ideas policies
CREATE POLICY "Anyone can view ideas"
  ON public.ideas FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create ideas"
  ON public.ideas FOR INSERT
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update own ideas"
  ON public.ideas FOR UPDATE
  USING (auth.uid() = created_by);

CREATE POLICY "Users can delete own ideas"
  ON public.ideas FOR DELETE
  USING (auth.uid() = created_by);

-- Create idea_validations table
CREATE TABLE public.idea_validations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idea_id UUID REFERENCES public.ideas(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  market_size INTEGER CHECK (market_size >= 0 AND market_size <= 100),
  differentiation INTEGER CHECK (differentiation >= 0 AND differentiation <= 100),
  revenue_potential INTEGER CHECK (revenue_potential >= 0 AND revenue_potential <= 100),
  scalability INTEGER CHECK (scalability >= 0 AND scalability <= 100),
  comments TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(idea_id, user_id)
);

-- Enable RLS on idea_validations
ALTER TABLE public.idea_validations ENABLE ROW LEVEL SECURITY;

-- Idea validations policies
CREATE POLICY "Anyone can view validations"
  ON public.idea_validations FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create validations"
  ON public.idea_validations FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own validations"
  ON public.idea_validations FOR UPDATE
  USING (auth.uid() = user_id);

-- Create badges table
CREATE TABLE public.badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_type TEXT NOT NULL,
  badge_name TEXT NOT NULL,
  badge_description TEXT,
  date_earned TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, badge_type)
);

-- Enable RLS on badges
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;

-- Badges policies
CREATE POLICY "Anyone can view badges"
  ON public.badges FOR SELECT
  USING (true);

CREATE POLICY "System can create badges"
  ON public.badges FOR INSERT
  WITH CHECK (true);

-- Create function to update idea aggregate scores
CREATE OR REPLACE FUNCTION update_idea_aggregate_scores()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.ideas
  SET 
    aggregated_market_size = (
      SELECT COALESCE(AVG(market_size), 0)
      FROM public.idea_validations
      WHERE idea_id = NEW.idea_id
    ),
    aggregated_differentiation = (
      SELECT COALESCE(AVG(differentiation), 0)
      FROM public.idea_validations
      WHERE idea_id = NEW.idea_id
    ),
    aggregated_revenue_potential = (
      SELECT COALESCE(AVG(revenue_potential), 0)
      FROM public.idea_validations
      WHERE idea_id = NEW.idea_id
    ),
    aggregated_scalability = (
      SELECT COALESCE(AVG(scalability), 0)
      FROM public.idea_validations
      WHERE idea_id = NEW.idea_id
    ),
    aggregate_score = (
      SELECT COALESCE(AVG((market_size + differentiation + revenue_potential + scalability) / 4.0), 0)
      FROM public.idea_validations
      WHERE idea_id = NEW.idea_id
    ),
    validation_count = (
      SELECT COUNT(*)
      FROM public.idea_validations
      WHERE idea_id = NEW.idea_id
    ),
    updated_at = NOW()
  WHERE id = NEW.idea_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for aggregate score updates
CREATE TRIGGER update_idea_scores_trigger
AFTER INSERT OR UPDATE ON public.idea_validations
FOR EACH ROW
EXECUTE FUNCTION update_idea_aggregate_scores();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'name',
    NEW.email,
    NEW.raw_user_meta_data->>'role'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for new user
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();