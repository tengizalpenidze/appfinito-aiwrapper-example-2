import { useState } from "react";
import { Link2, ChevronDown, Key, Eye, EyeOff, Camera } from "lucide-react";
import { DocumentUpload } from "./document-upload";

interface InputSectionProps {
  onGenerate: (
    notionUrl: string,
    tone: string,
    length: string,
    keyword: string
  ) => void;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
}

export function InputSection({ onGenerate, apiKey, onApiKeyChange }: InputSectionProps) {
  const [notionUrl, setNotionUrl] = useState("");
  const [tone, setTone] = useState("professional");
  const [length, setLength] = useState("medium");
  const [keyword, setKeyword] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  const [inputMode, setInputMode] = useState<"notion" | "document">("notion");
  const [showDocumentUpload, setShowDocumentUpload] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (notionUrl.trim() || inputMode === "document") {
      // For document mode, the generation is triggered by handleDocumentProcessed
      // For notion mode, generate normally
      if (inputMode === "notion") {
        onGenerate(notionUrl, tone, length, keyword);
      }
    }
  };

  const loadDemo = () => {
    setNotionUrl("demo");
    setTone("casual");
    setLength("medium");
    setKeyword("Content Marketing");
    
    // Trigger generation with demo values
    setTimeout(() => {
      onGenerate(
        "demo",
        "casual",
        "medium",
        "Content Marketing"
      );
    }, 100);
  };

  const handleApiKeyChange = (value: string) => {
    onApiKeyChange(value);
    // Save to localStorage
    if (value) {
      localStorage.setItem("openai_api_key", value);
    } else {
      localStorage.removeItem("openai_api_key");
    }
  };

  const handleDocumentProcessed = (text: string) => {
    // Use the extracted text as if it came from a Notion page
    // We'll pass it as a special "document:" prefix
    onGenerate(`document:${text}`, tone, length, keyword);
    setShowDocumentUpload(false);
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Input Mode Toggle */}
      <div className="mb-6 flex gap-2 bg-white rounded-xl p-1 border border-gray-200 shadow-sm">
        <button
          type="button"
          onClick={() => {
            setInputMode("notion");
            setShowDocumentUpload(false);
          }}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors cursor-pointer ${
            inputMode === "notion"
              ? "bg-teal-600 text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <Link2 className="w-4 h-4" />
          <span>Notion URL</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setInputMode("document");
            setShowDocumentUpload(true);
          }}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors cursor-pointer ${
            inputMode === "document"
              ? "bg-teal-600 text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>Document Photo</span>
        </button>
      </div>

      {showDocumentUpload && inputMode === "document" ? (
        <div className="space-y-6">
          <DocumentUpload
            onDocumentProcessed={handleDocumentProcessed}
            onClose={() => setShowDocumentUpload(false)}
          />
          {/* Options Grid - shown for document mode too */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
            <h3 className="text-lg font-semibold mb-4">Blog Post Options</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Tone Selector */}
              <div>
                <label htmlFor="tone-doc" className="block mb-2 text-sm text-gray-700">
                  Tone
                </label>
                <div className="relative">
                  <select
                    id="tone-doc"
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="w-full appearance-none px-4 py-3 pr-10 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-teal-500 transition-colors bg-white cursor-pointer"
                  >
                    <option value="professional">Professional</option>
                    <option value="casual">Casual</option>
                    <option value="friendly">Friendly</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
              </div>

              {/* Length Selector */}
              <div>
                <label htmlFor="length-doc" className="block mb-2 text-sm text-gray-700">
                  Length
                </label>
                <div className="relative">
                  <select
                    id="length-doc"
                    value={length}
                    onChange={(e) => setLength(e.target.value)}
                    className="w-full appearance-none px-4 py-3 pr-10 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-teal-500 transition-colors bg-white cursor-pointer"
                  >
                    <option value="short">Short (~650 words)</option>
                    <option value="medium">Medium (~1000 words)</option>
                    <option value="long">Long (~1500 words)</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                </div>
              </div>

              {/* Target Keyword */}
              <div>
                <label
                  htmlFor="keyword-doc"
                  className="block mb-2 text-sm text-gray-700"
                >
                  Target Keyword
                </label>
                <input
                  id="keyword-doc"
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="e.g., SEO tips"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-teal-500 transition-colors"
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* API Key Section */}
        {(!apiKey && !import.meta.env.VITE_OPENAI_API_KEY) && (
          <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 mb-6">
            <div className="flex items-start gap-3">
              <Key className="w-5 h-5 text-amber-600 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-amber-900 mb-1">OpenAI API Key Required</h3>
                <p className="text-sm text-amber-800 mb-3">
                  Enter your OpenAI API key to generate blog posts. Your key is stored locally and never sent to our servers.
                </p>
                <div className="relative">
                  <input
                    type={showApiKey ? "text" : "password"}
                    value={apiKey}
                    onChange={(e) => handleApiKeyChange(e.target.value)}
                    placeholder="sk-..."
                    className="w-full px-4 py-2 pr-10 border-2 border-amber-300 rounded-lg focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-amber-600 hover:text-amber-700 cursor-pointer"
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-amber-700 mt-2">
                  Get your API key from{" "}
                  <a
                    href="https://platform.openai.com/api-keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-amber-900 cursor-pointer"
                  >
                    platform.openai.com/api-keys
                  </a>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main Input Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
          {/* Notion URL Input */}
          <div className="mb-6">
            <label
              htmlFor="notion-url"
              className="block mb-2 text-gray-700"
            >
              Notion Page URL or Content
            </label>
            <div className="relative">
              <Link2 className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                id="notion-url"
                type="text"
                value={notionUrl}
                onChange={(e) => setNotionUrl(e.target.value)}
                placeholder="https://notion.so/your-page-link or paste 'demo' for demo content"
                className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-teal-500 transition-colors"
                required={inputMode === "notion"}
              />
            </div>
            <p className="mt-2 text-sm text-gray-500">
              Enter a publicly shared Notion page URL, or type "demo" to use demo content. 
              <span className="text-teal-600"> Note: Some Notion pages may not be fetchable due to CORS restrictions.</span>
            </p>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* Tone Selector */}
            <div>
              <label htmlFor="tone" className="block mb-2 text-sm text-gray-700">
                Tone
              </label>
              <div className="relative">
                <select
                  id="tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full appearance-none px-4 py-3 pr-10 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-teal-500 transition-colors bg-white cursor-pointer"
                >
                  <option value="professional">Professional</option>
                  <option value="casual">Casual</option>
                  <option value="friendly">Friendly</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Length Selector */}
            <div>
              <label htmlFor="length" className="block mb-2 text-sm text-gray-700">
                Length
              </label>
              <div className="relative">
                <select
                  id="length"
                  value={length}
                  onChange={(e) => setLength(e.target.value)}
                  className="w-full appearance-none px-4 py-3 pr-10 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-teal-500 transition-colors bg-white cursor-pointer"
                >
                  <option value="short">Short (~650 words)</option>
                  <option value="medium">Medium (~1000 words)</option>
                  <option value="long">Long (~1500 words)</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Target Keyword */}
            <div>
              <label
                htmlFor="keyword"
                className="block mb-2 text-sm text-gray-700"
              >
                Target Keyword
              </label>
              <input
                id="keyword"
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="e.g., SEO tips"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-teal-500 transition-colors"
              />
            </div>
          </div>

          {/* Generate Button */}
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 text-white py-4 rounded-xl hover:from-teal-700 hover:to-emerald-700 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span>Generate Blog Post</span>
          </button>
        </div>

        {/* Demo Button */}
        <div className="text-center">
          <button
            type="button"
            onClick={loadDemo}
            className="text-teal-600 hover:text-teal-700 underline decoration-2 underline-offset-4 transition-colors cursor-pointer"
          >
            Try with demo Notion page
          </button>
        </div>
      </form>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-12">
        <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
          <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center mb-3">
            <span className="text-2xl">📝</span>
          </div>
          <h3 className="mb-2">Smart Formatting</h3>
          <p className="text-sm text-gray-600">
            Automatically structures your content with proper H1/H2/H3 headings,
            lists, and bold text
          </p>
        </div>

        <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
          <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center mb-3">
            <span className="text-2xl">🎯</span>
          </div>
          <h3 className="mb-2">SEO Optimized</h3>
          <p className="text-sm text-gray-600">
            Meta descriptions, keyword density, and readability scores—all
            handled automatically
          </p>
        </div>

        <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200">
          <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center mb-3">
            <span className="text-2xl">⚡</span>
          </div>
          <h3 className="mb-2">Export Ready</h3>
          <p className="text-sm text-gray-600">
            Download as Markdown or HTML, ready for WordPress, Ghost, Medium, or
            any CMS
          </p>
        </div>
      </div>
      )}
    </div>
  );
}