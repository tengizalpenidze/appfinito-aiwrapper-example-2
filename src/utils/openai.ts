/**
 * OpenAI API integration for generating SEO-optimized blog posts
 */

export interface GenerationOptions {
  tone: 'professional' | 'casual' | 'friendly';
  length: 'short' | 'medium' | 'long';
  targetKeyword?: string;
}

export interface GeneratedPost {
  title: string;
  metaDescription: string;
  intro: string;
  body: string[];
  conclusion: string;
  cta: string;
  seoTips: {
    keywordDensity: string;
    readabilityScore: string;
    headingsCount: number;
    wordCount: number;
  };
  suggestedImage?: string;
}

/**
 * Generates an SEO-optimized blog post from Notion content using OpenAI
 */
export async function generateBlogPost(
  notionContent: string,
  options: GenerationOptions,
  apiKey: string
): Promise<GeneratedPost> {
  const wordCountTargets = {
    short: 650,
    medium: 1000,
    long: 1500,
  };

  const toneDescriptions = {
    professional: 'professional, authoritative, and polished',
    casual: 'casual, conversational, and approachable',
    friendly: 'friendly, warm, and engaging',
  };

  const systemPrompt = `You are an expert SEO content writer and blog post generator. Your task is to transform raw content (like notes from Notion) into a polished, SEO-optimized blog post that's ready to publish.

Guidelines:
- Create engaging, well-structured content with proper headings (H1, H2, H3)
- Use markdown formatting (bold, lists, links)
- Write in a ${toneDescriptions[options.tone]} tone
- Target approximately ${wordCountTargets[options.length]} words
- Include a compelling title, meta description, intro, body sections, conclusion, and CTA
- Optimize for SEO while maintaining natural, human-like writing
${options.targetKeyword ? `- Naturally incorporate the keyword "${options.targetKeyword}" throughout (aim for 1-2% keyword density)` : ''}
- Make the content engaging and valuable, not robotic
- Preserve important information from the source content
- Add structure and flow to make it publication-ready`;

  const userPrompt = `Transform the following content into a professional, SEO-optimized blog post:

${notionContent}

Requirements:
1. Create a compelling title (50-60 characters, SEO-friendly)
2. Write a meta description (150-160 characters)
3. Write an engaging introduction paragraph
4. Structure the body with 2-4 main sections, each with H2 headings and subsections with H3 headings
5. Include bullet points, numbered lists, and bold text where appropriate
6. Write a conclusion that summarizes key points
7. Add a call-to-action (CTA) at the end
${options.targetKeyword ? `8. Naturally incorporate "${options.targetKeyword}" throughout the content` : ''}

Format your response as a JSON object with this structure:
{
  "title": "Blog Post Title",
  "metaDescription": "Meta description text",
  "intro": "Introduction paragraph",
  "body": ["Section 1 markdown content", "Section 2 markdown content", ...],
  "conclusion": "Conclusion paragraph",
  "cta": "Call to action text"
}`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 4000,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      if (response.status === 401) {
        throw new Error('Invalid API key. Please check your OpenAI API key.');
      } else if (response.status === 429) {
        throw new Error('Rate limit exceeded. Please try again in a moment.');
      } else if (response.status === 500) {
        throw new Error('OpenAI server error. Please try again.');
      } else {
        throw new Error(
          errorData.error?.message || `API error: ${response.statusText}`
        );
      }
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content received from OpenAI');
    }

    const parsed = JSON.parse(content);

    // Calculate SEO metrics
    const fullText = `${parsed.title} ${parsed.metaDescription} ${parsed.intro} ${parsed.body.join(' ')} ${parsed.conclusion} ${parsed.cta}`;
    const wordCount = fullText.split(/\s+/).length;
    
    // Count headings
    const headingsCount = parsed.body.reduce((count: number, section: string) => {
      const h2Matches = section.match(/^##\s/gm);
      const h3Matches = section.match(/^###\s/gm);
      return count + (h2Matches?.length || 0) + (h3Matches?.length || 0);
    }, 0) + 1; // +1 for the main title

    // Calculate keyword density if keyword provided
    let keywordDensity = 'N/A';
    if (options.targetKeyword) {
      const keywordRegex = new RegExp(options.targetKeyword, 'gi');
      const matches = fullText.match(keywordRegex);
      const density = matches ? (matches.length / wordCount) * 100 : 0;
      keywordDensity = `${density.toFixed(1)}%`;
    }

    // Calculate readability score (simplified)
    const avgWordsPerSentence = wordCount / (fullText.match(/[.!?]+/g)?.length || 1);
    const readabilityScore = avgWordsPerSentence < 20 ? 85 : avgWordsPerSentence < 25 ? 75 : 65;
    const readabilityText = `${readabilityScore}/100 (${readabilityScore >= 75 ? 'Excellent' : readabilityScore >= 65 ? 'Good' : 'Fair'})`;

    return {
      title: parsed.title,
      metaDescription: parsed.metaDescription,
      intro: parsed.intro,
      body: Array.isArray(parsed.body) ? parsed.body : [parsed.body || ''],
      conclusion: parsed.conclusion,
      cta: parsed.cta,
      seoTips: {
        keywordDensity,
        readabilityScore: readabilityText,
        headingsCount,
        wordCount,
      },
    };
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to generate blog post');
  }
}

/**
 * Generates a suggested featured image prompt based on the blog post content
 * This can be used with DALL-E or other image generation APIs
 */
export function generateImagePrompt(post: GeneratedPost): string {
  return `A professional, modern blog post featured image representing: ${post.title}. Style: clean, minimalist, modern design suitable for a blog header. Colors: teal and emerald tones.`;
}
