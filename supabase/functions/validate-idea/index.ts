import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { title, description, problem, solution, industry, targetAudience, revenueModel } = await req.json();

    console.log('Validating idea:', title);

    const prompt = `You are an expert startup analyst. Validate this startup idea and provide detailed, actionable feedback.

Idea Details:
- Title: ${title}
- Description: ${description}
- Problem: ${problem || 'Not specified'}
- Solution: ${solution || 'Not specified'}
- Industry: ${industry || 'Not specified'}
- Target Audience: ${targetAudience || 'Not specified'}
- Revenue Model: ${revenueModel || 'Not specified'}

Provide a comprehensive analysis in the following JSON format:
{
  "overall_score": <number 0-100>,
  "market_size": "<detailed analysis of the market opportunity, including TAM/SAM/SOM if possible, growth trends, and market dynamics. At least 3-4 sentences.>",
  "differentiation": "<detailed explanation of how this idea stands out from competitors, unique value proposition, competitive advantages, and potential weaknesses. At least 3-4 sentences.>",
  "revenue_potential": "<detailed breakdown of revenue opportunities, pricing strategies, customer lifetime value potential, scalability of revenue streams, and monetization challenges. At least 3-4 sentences.>",
  "scalability": "<detailed assessment of how this business can scale, technical scalability, operational challenges, resource requirements, and growth bottlenecks. At least 3-4 sentences.>",
  "summary": "<one paragraph summarizing the key strengths and challenges of this idea>",
  "competitors": [
    {"name": "<competitor name>", "website": "<URL>", "description": "<why they are a competitor>"},
    {"name": "<competitor name>", "website": "<URL>", "description": "<why they are a competitor>"},
    {"name": "<competitor name>", "website": "<URL>", "description": "<why they are a competitor>"}
  ],
  "loopholes": "<one paragraph explaining potential risks, vulnerabilities, or gaps in the business model that need to be addressed>"
}

Be thorough and provide actionable insights. Each section should have substantial detail.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are an expert startup analyst providing detailed validation feedback. Always respond with valid JSON.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', response.status, errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const validationResult = JSON.parse(data.choices[0].message.content);

    console.log('Validation complete:', validationResult.overall_score);

    return new Response(JSON.stringify(validationResult), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in validate-idea function:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Unknown error',
      details: 'Failed to validate idea. Please try again.'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});