import { useState, useEffect } from "react";
import { FileText, Zap } from "lucide-react";
import { toast } from "sonner";
import { InputSection } from "./components/input-section";
import { ResultsView } from "./components/results-view";
import { Toaster } from "./components/ui/sonner";
import { fetchNotionPage, DEMO_NOTION_CONTENT } from "../utils/notion";
import { generateBlogPost, type GeneratedPost } from "../utils/openai";

export interface BlogPost {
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

export default function App() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPost, setGeneratedPost] = useState<BlogPost | null>(null);
  const [apiKey, setApiKey] = useState<string>("");

  // Load API key from localStorage or environment variable
  useEffect(() => {
    const storedKey = localStorage.getItem("openai_api_key");
    const envKey = import.meta.env.VITE_OPENAI_API_KEY;
    setApiKey(storedKey || envKey || "");
  }, []);

  const handleGenerate = async (
    notionUrl: string,
    tone: string,
    length: string,
    keyword: string
  ) => {
    // Check for API key
    if (!apiKey && !import.meta.env.VITE_OPENAI_API_KEY) {
      toast.error("OpenAI API key required", {
        description: "Please enter your OpenAI API key in the settings.",
      });
      return;
    }

    setIsGenerating(true);
    setGeneratedPost(null);

    try {
      // Fetch Notion content
      let notionContent: string;
      
      if (notionUrl.startsWith("document:")) {
        // Content from document scan
        notionContent = notionUrl.replace("document:", "");
        toast.success("Document processed successfully");
      } else if (notionUrl.includes("demo") || notionUrl === "demo") {
        // Use demo content
        toast.info("Using demo content");
        notionContent = DEMO_NOTION_CONTENT;
      } else {
        toast.loading("Fetching Notion page...");
        try {
          notionContent = await fetchNotionPage(notionUrl);
          toast.dismiss();
          toast.success("Notion page fetched successfully");
        } catch (error) {
          toast.dismiss();
          if (error instanceof Error) {
            toast.error("Failed to fetch Notion page", {
              description: error.message,
            });
          } else {
            toast.error("Failed to fetch Notion page");
          }
          setIsGenerating(false);
          return;
        }
      }

      // Generate blog post
      toast.loading("Generating your blog post...");
      const keyToUse = apiKey || import.meta.env.VITE_OPENAI_API_KEY || "";
      
      const generated = await generateBlogPost(
        notionContent,
        {
          tone: tone as "professional" | "casual" | "friendly",
          length: length as "short" | "medium" | "long",
          targetKeyword: keyword || undefined,
        },
        keyToUse
      );

      toast.dismiss();
      toast.success("Blog post generated successfully!");

      setGeneratedPost(generated);
    } catch (error) {
      toast.dismiss();
      if (error instanceof Error) {
        toast.error("Generation failed", {
          description: error.message,
        });
      } else {
        toast.error("Failed to generate blog post");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-emerald-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            {/* Alphabet-inspired logo: N + S (Notion + SEO) */}
            <div className="relative w-10 h-10 bg-gradient-to-br from-teal-600 to-emerald-600 rounded-lg flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-bold text-white text-xl tracking-tighter">N<span className="text-sm">→</span>S</span>
              </div>
            </div>
            <div>
              <h1 className="text-xl">NotionToSEO</h1>
              <p className="text-sm text-gray-600">
                Transform Notion pages into SEO-ready blog posts
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {!generatedPost && !isGenerating && (
          <div className="mb-12 text-center">
            <h2 className="text-4xl mb-4 bg-gradient-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent">
              From Messy Notes to Polished Posts
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Paste your Notion page URL and watch AI transform your raw ideas
              into a professional, SEO-optimized blog post in seconds.
            </p>

            {/* Feature Pills */}
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-gray-200">
                <FileText className="w-4 h-4 text-teal-600" />
                <span className="text-sm">Structured Formatting</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-gray-200">
                <Zap className="w-4 h-4 text-emerald-600" />
                <span className="text-sm">SEO Optimized</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm border border-gray-200">
                <svg className="w-4 h-4 text-cyan-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <span className="text-sm">One-Click Export</span>
              </div>
            </div>
          </div>
        )}

        {!generatedPost && !isGenerating ? (
          <InputSection 
            onGenerate={handleGenerate} 
            apiKey={apiKey}
            onApiKeyChange={setApiKey}
          />
        ) : isGenerating ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative">
              <div className="w-20 h-20 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
              <svg className="w-8 h-8 text-teal-600 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <p className="mt-6 text-xl text-gray-700">Brewing your post...</p>
            <p className="mt-2 text-sm text-gray-500">
              Analyzing content, optimizing SEO, crafting the perfect structure
            </p>
          </div>
        ) : (
          <ResultsView 
            post={generatedPost!} 
            onNewPost={() => {
              setGeneratedPost(null);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t bg-white/50 backdrop-blur-sm mt-20">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-gray-600">
            Built for content creators, marketers, and founders who want to
            ship faster
          </p>
        </div>
      </footer>

      {/* Toast Notifications */}
      <Toaster position="top-right" />
    </div>
  );
}