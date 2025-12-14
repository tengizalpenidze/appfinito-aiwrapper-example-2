import { useState } from "react";
import {
  Copy,
  Download,
  Check,
  TrendingUp,
  FileText,
  Target,
  BarChart3,
  Image as ImageIcon,
  ArrowLeft,
} from "lucide-react";
import type { BlogPost } from "../App";
import ReactMarkdown from "react-markdown";

interface ResultsViewProps {
  post: BlogPost;
  onNewPost?: () => void;
}

export function ResultsView({ post, onNewPost }: ResultsViewProps) {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const handleCopy = async (text: string, section: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleDownloadMarkdown = () => {
    const markdown = generateMarkdown();
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${post.title.toLowerCase().replace(/\s+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadHTML = () => {
    const html = generateHTML();
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${post.title.toLowerCase().replace(/\s+/g, "-")}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const generateMarkdown = () => {
    return `# ${post.title}

**Meta Description:** ${post.metaDescription}

---

${post.intro}

${post.body.join("\n\n")}

## Conclusion

${post.conclusion}

---

### Call to Action

${post.cta}
`;
  };

  const generateHTML = () => {
    // Simple markdown to HTML converter for the body sections
    const markdownToHTML = (md: string): string => {
      return md
        .replace(/^### (.*$)/gim, '<h3>$1</h3>')
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/^- (.*$)/gim, '<li>$1</li>')
        .replace(/^\d+\. (.*$)/gim, '<li>$1</li>')
        .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
        .replace(/\n\n/g, '</p><p>')
        .replace(/^(?!<[h|u|o|l])/gm, '<p>')
        .replace(/(?<!>)$/gm, '</p>')
        .replace(/<p><\/p>/g, '')
        .replace(/<p>(<[h|u|o|l])/g, '$1')
        .replace(/(<\/[h|u|o|l]>)<\/p>/g, '$1');
    };

    const bodyHTML = post.body.map(section => markdownToHTML(section)).join('\n');

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="${post.metaDescription.replace(/"/g, '&quot;')}">
    <title>${post.title.replace(/"/g, '&quot;')}</title>
    <style>
        body { 
            font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            max-width: 800px; 
            margin: 0 auto; 
            padding: 2rem; 
            line-height: 1.7;
            color: #1f2937;
        }
        h1 { 
            font-size: 2.5rem; 
            margin-bottom: 1rem; 
            margin-top: 0;
            line-height: 1.2;
        }
        h2 { 
            font-size: 1.8rem; 
            margin-top: 2.5rem; 
            margin-bottom: 1rem;
            line-height: 1.3;
        }
        h3 { 
            font-size: 1.3rem; 
            margin-top: 1.5rem; 
            margin-bottom: 0.75rem;
            line-height: 1.4;
        }
        p {
            margin: 1rem 0;
        }
        ul, ol { 
            margin: 1rem 0; 
            padding-left: 2rem; 
        }
        li {
            margin: 0.5rem 0;
        }
        strong {
            font-weight: 600;
            color: #111827;
        }
        .cta { 
            background: linear-gradient(to right, #f0fdfa, #ecfdf5); 
            border: 2px solid #5eead4;
            padding: 1.5rem; 
            border-radius: 0.75rem; 
            margin-top: 2rem; 
        }
        .cta h3 {
            margin-top: 0;
        }
    </style>
</head>
<body>
    <article>
        <h1>${post.title.replace(/"/g, '&quot;')}</h1>
        <p>${post.intro.replace(/"/g, '&quot;')}</p>
        ${bodyHTML}
        <h2>Conclusion</h2>
        <p>${post.conclusion.replace(/"/g, '&quot;')}</p>
        <div class="cta">
            <h3>Ready to Get Started?</h3>
            <p>${post.cta.replace(/"/g, '&quot;')}</p>
        </div>
    </article>
</body>
</html>`;
  };

  const fullMarkdown = generateMarkdown();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Content - 2/3 width */}
      <div className="lg:col-span-2 space-y-6">
        {/* Action Buttons */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex flex-wrap gap-3">
            {onNewPost && (
              <button
                onClick={onNewPost}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>New Post</span>
              </button>
            )}
            <button
              onClick={() => handleCopy(fullMarkdown, "all")}
              className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors cursor-pointer"
            >
              {copiedSection === "all" ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy All</span>
                </>
              )}
            </button>
            <button
              onClick={handleDownloadMarkdown}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download .md</span>
            </button>
            <button
              onClick={handleDownloadHTML}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download .html</span>
            </button>
          </div>
        </div>

        {/* Meta Information */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-5 h-5 text-teal-600" />
            <h2 className="text-lg">Meta Information</h2>
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-gray-600">Title Tag</label>
                <button
                  onClick={() => handleCopy(post.title, "title")}
                  className="text-teal-600 hover:text-teal-700 cursor-pointer"
                >
                  {copiedSection === "title" ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-sm bg-gray-50 p-3 rounded-lg border border-gray-200">
                {post.title}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {post.title.length} characters (Optimal: 50-60)
              </p>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-gray-600">
                  Meta Description
                </label>
                <button
                  onClick={() => handleCopy(post.metaDescription, "meta")}
                  className="text-teal-600 hover:text-teal-700 cursor-pointer"
                >
                  {copiedSection === "meta" ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-sm bg-gray-50 p-3 rounded-lg border border-gray-200">
                {post.metaDescription}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {post.metaDescription.length} characters (Optimal: 150-160)
              </p>
            </div>
          </div>
        </div>

        {/* Blog Post Content */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <div className="prose prose-lg max-w-none">
            <h1 className="text-4xl mb-6">{post.title}</h1>
            <p className="text-lg text-gray-700 leading-relaxed mb-8">
              {post.intro}
            </p>

            {post.body.map((section, index) => (
              <div key={index} className="mb-8">
                <ReactMarkdown
                  components={{
                    h2: ({ children }) => (
                      <h2 className="text-3xl mt-8 mb-4">{children}</h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="text-2xl mt-6 mb-3">{children}</h3>
                    ),
                    p: ({ children }) => (
                      <p className="text-gray-700 leading-relaxed mb-4">
                        {children}
                      </p>
                    ),
                    ul: ({ children }) => (
                      <ul className="list-disc list-inside space-y-2 mb-4">
                        {children}
                      </ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="list-decimal list-inside space-y-2 mb-4">
                        {children}
                      </ol>
                    ),
                    li: ({ children }) => (
                      <li className="text-gray-700">{children}</li>
                    ),
                    strong: ({ children }) => (
                      <strong className="font-semibold text-gray-900">
                        {children}
                      </strong>
                    ),
                  }}
                >
                  {section}
                </ReactMarkdown>
              </div>
            ))}

            <h2 className="text-3xl mt-8 mb-4">Conclusion</h2>
            <p className="text-gray-700 leading-relaxed mb-8">
              {post.conclusion}
            </p>

            <div className="bg-gradient-to-r from-teal-50 to-emerald-50 border-2 border-teal-200 rounded-xl p-6 mt-8">
              <h3 className="text-2xl mb-3">Ready to Get Started?</h3>
              <p className="text-gray-700">{post.cta}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar - 1/3 width */}
      <div className="lg:col-span-1 space-y-6">
        {/* SEO Score Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-24">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-green-600" />
            <h3 className="text-lg">SEO Analysis</h3>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Readability</span>
                <span className="text-sm font-semibold text-green-600">
                  {post.seoTips.readabilityScore}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full w-[78%]"></div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
              <Target className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm text-green-900">
                  Keyword Density
                </p>
                <p className="text-xs text-green-700 mt-1">
                  {post.seoTips.keywordDensity}{" "}
                  {post.seoTips.keywordDensity !== "N/A" && "- Perfect range!"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <BarChart3 className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <p className="text-sm text-blue-900">Word Count</p>
                <p className="text-xs text-blue-700 mt-1">
                  {post.seoTips.wordCount} words
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-teal-50 rounded-lg border border-teal-200">
              <FileText className="w-5 h-5 text-teal-600 mt-0.5" />
              <div>
                <p className="text-sm text-teal-900">
                  Heading Structure
                </p>
                <p className="text-xs text-teal-700 mt-1">
                  {post.seoTips.headingsCount} headings - Well structured
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <h4 className="text-sm mb-3 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-gray-600" />
              Suggested Featured Image
            </h4>
            <div className="bg-gradient-to-br from-teal-100 to-emerald-100 rounded-lg h-40 flex items-center justify-center">
              <div className="text-center p-4">
                <ImageIcon className="w-12 h-12 text-teal-400 mx-auto mb-2" />
                <p className="text-xs text-gray-600">
                  AI-generated image suggestion coming soon
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}