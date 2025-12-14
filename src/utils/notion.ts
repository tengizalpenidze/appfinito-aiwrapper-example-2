/**
 * Fetches content from a public Notion page URL
 * For public pages, we can use Notion's public API or scrape the content
 * 
 * Note: Due to CORS restrictions, this may not work for all Notion pages.
 * Users can also paste the content directly or use the demo.
 */
export async function fetchNotionPage(url: string): Promise<string> {
  try {
    // Clean the URL
    const cleanUrl = url.trim();
    
    // Try using a CORS proxy for public Notion pages
    // Note: In production, you might want to use your own proxy server
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(cleanUrl)}`;
    
    try {
      const response = await fetch(proxyUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.contents) {
          const html = data.contents;
          const parsed = parseNotionHTML(html);
          if (parsed && parsed.trim().length > 50) {
            return parsed;
          }
        }
      }
    } catch (proxyError) {
      console.log('Proxy method failed, trying direct fetch');
    }

    // Try direct fetch (may fail due to CORS)
    try {
      const response = await fetch(cleanUrl, {
        mode: 'cors',
        headers: {
          'Accept': 'text/html',
        },
      });

      if (response.ok) {
        const html = await response.text();
        const parsed = parseNotionHTML(html);
        if (parsed && parsed.trim().length > 50) {
          return parsed;
        }
      }
    } catch (directError) {
      console.log('Direct fetch failed due to CORS');
    }

    // If all methods fail, provide helpful error message
    throw new Error(
      'Unable to fetch Notion page due to CORS restrictions. ' +
      'Please make sure your Notion page is publicly shared, or copy and paste the content directly. ' +
      'Alternatively, use the demo button to test the tool.'
    );
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to fetch Notion page content');
  }
}

/**
 * Parses HTML content from Notion to extract readable text
 */
function parseNotionHTML(html: string): string {
  // Create a temporary DOM parser
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  
  // Remove script and style elements
  const scripts = doc.querySelectorAll('script, style');
  scripts.forEach(el => el.remove());
  
  // Extract text from main content areas
  const contentSelectors = [
    'article',
    '[role="article"]',
    '.notion-page-content',
    'main',
    'body'
  ];
  
  let content = '';
  for (const selector of contentSelectors) {
    const element = doc.querySelector(selector);
    if (element) {
      content = extractTextFromElement(element);
      if (content.trim().length > 100) {
        break;
      }
    }
  }
  
  // Fallback: get all text
  if (!content || content.trim().length < 100) {
    content = doc.body.innerText || doc.body.textContent || '';
  }
  
  return content.trim();
}

/**
 * Recursively extracts text from an element, preserving structure
 */
function extractTextFromElement(element: Element): string {
  let text = '';
  
  for (const node of Array.from(element.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) {
      text += node.textContent + '\n';
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element;
      const tagName = el.tagName.toLowerCase();
      
      // Handle headings
      if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].includes(tagName)) {
        const level = parseInt(tagName[1]);
        text += '#'.repeat(level) + ' ' + el.textContent + '\n\n';
      }
      // Handle lists
      else if (tagName === 'ul' || tagName === 'ol') {
        const items = el.querySelectorAll('li');
        items.forEach((item, index) => {
          text += `- ${item.textContent}\n`;
        });
        text += '\n';
      }
      // Handle paragraphs
      else if (tagName === 'p') {
        text += el.textContent + '\n\n';
      }
      // Handle bold/strong
      else if (tagName === 'strong' || tagName === 'b') {
        text += '**' + el.textContent + '**';
      }
      // Recursive for other elements
      else {
        text += extractTextFromElement(el);
      }
    }
  }
  
  return text;
}

/**
 * Demo content for testing without a real Notion page
 */
export const DEMO_NOTION_CONTENT = `# Building a Successful Content Strategy

Content marketing has become one of the most important aspects of digital marketing in 2025. With the rise of AI and automation, creating high-quality, engaging content is more crucial than ever.

## Why Content Marketing Matters

- **Builds Trust**: Consistent, valuable content establishes your brand as an authority
- **Drives Traffic**: SEO-optimized content brings organic visitors to your site
- **Generates Leads**: Great content converts visitors into customers
- **Cost-Effective**: Content marketing has a higher ROI than traditional advertising

## Key Strategies for Success

### 1. Know Your Audience

Understanding who you're writing for is the foundation of great content. Create buyer personas, conduct surveys, and analyze your existing audience data.

### 2. Create Value-First Content

Every piece of content should solve a problem or answer a question. Don't just promote your product—provide genuine value.

### 3. Optimize for SEO

Use keyword research tools, optimize meta descriptions, and structure your content with proper headings. But remember: write for humans first, search engines second.

### 4. Consistency is Key

Publishing regularly builds momentum and keeps your audience engaged. Create a content calendar and stick to it.

## Common Mistakes to Avoid

1. **Ignoring Analytics**: Track what works and what doesn't
2. **Being Too Salesy**: Focus on value, not promotion
3. **Inconsistent Publishing**: Irregular posting hurts your SEO
4. **Not Repurposing Content**: Turn one blog post into multiple formats

## Conclusion

A successful content strategy requires planning, consistency, and a focus on providing value to your audience. Start small, measure results, and iterate based on what you learn.

Remember: great content marketing is a marathon, not a sprint.`;
