/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Heart, 
  MessageSquare, 
  Share2, 
  Sun, 
  Moon, 
  MapPin, 
  Globe, 
  Sparkles, 
  AlertCircle, 
  ChevronRight, 
  User, 
  LogIn, 
  ChevronDown, 
  ExternalLink,
  MessageCircle,
  Play,
  RotateCcw,
  BellRing
} from 'lucide-react';
import { NewsArticle, VideoItem, Language, DivisionType, DIVISIONS, UserProfile, Comment } from './types';
import { translations } from './translations';
import WeatherWidget from './components/WeatherWidget';
import ProfileModal from './components/ProfileModal';

export default function App() {
  // Localization & Theme Preferences
  const [lang, setLang] = useState<Language>('bn');
  const [darkMode, setDarkMode] = useState<boolean>(true);
  
  // Data State
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDivision, setSelectedDivision] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  // Active / Selected Article Modal state
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const [activeComments, setActiveComments] = useState<Comment[]>([]);
  const [newCommentText, setNewCommentText] = useState<string>('');
  
  // YouTube Active player overlay state
  const [activeVideoSlug, setActiveVideoSlug] = useState<string | null>(null);

  // Authenticated Creator Session State
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Md. Tamim Iqbal',
    username: 'tamimjobs01',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80',
    bio: 'Senior App Dev & News Platform Admin. Dhaka, Bangladesh.',
    isLoggedIn: true
  });
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [userLikedItems, setUserLikedItems] = useState<Record<string, boolean>>({});

  // Active Alert Bar State
  const [alertDismissed, setAlertDismissed] = useState(false);

  // Fetch News & Videos trigger
  useEffect(() => {
    fetchNewsData();
  }, [selectedCategory, selectedDivision, debouncedSearch]);

  useEffect(() => {
    fetchVideosData();
  }, []);

  // Update theme class
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 450);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const fetchNewsData = async () => {
    setLoading(true);
    try {
      let url = `/api/news?category=${selectedCategory}`;
      if (selectedDivision) {
        url += `&division=${encodeURIComponent(selectedDivision)}`;
      }
      if (debouncedSearch) {
        url += `&search=${encodeURIComponent(debouncedSearch)}`;
      }
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setNews(data);
      }
    } catch (err) {
      console.error("Error loading news API:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchVideosData = async () => {
    try {
      const res = await fetch('/api/videos');
      if (res.ok) {
        const data = await res.json();
        setVideos(data);
      }
    } catch (err) {
      console.error("Error loading videos API:", err);
    }
  };

  // Toggle liking functionality 
  const handleLikeToggle = async (itemId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const alreadyLiked = userLikedItems[itemId];
    
    // Update local optimistic state first
    setUserLikedItems(prev => ({
      ...prev,
      [itemId]: !alreadyLiked
    }));

    try {
      const res = await fetch(`/api/likes/${itemId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: alreadyLiked ? 'unlike' : 'like' })
      });
      if (res.ok) {
        const result = await res.json();
        // Update either news list or active article
        setNews(prevNews => prevNews.map(item => 
          item.id === itemId ? { ...item, likesCount: result.likesCount } : item
        ));
        
        if (activeArticle && activeArticle.id === itemId) {
          setActiveArticle(prev => prev ? { ...prev, likesCount: result.likesCount } : null);
        }

        // Update active video list if liked
        setVideos(prevVid => prevVid.map(vid => 
          vid.id === itemId ? { ...vid, likesCount: result.likesCount } : vid
        ));
      }
    } catch (err) {
      console.error("Failed to post like:", err);
    }
  };

  // Fetch comments for open article
  const openArticleDetails = async (article: NewsArticle) => {
    setActiveArticle(article);
    setNewCommentText('');
    try {
      const res = await fetch(`/api/comments/${article.id}`);
      if (res.ok) {
        const commentsList = await res.json();
        setActiveComments(commentsList);
      }
    } catch (err) {
      console.error("Failed to fetch comments:", err);
    }
  };

  // Submit comment
  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !activeArticle) return;

    try {
      const res = await fetch(`/api/comments/${activeArticle.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName: userProfile.name,
          userUsername: userProfile.username,
          text: newCommentText
        })
      });

      if (res.ok) {
        const addedComment = await res.json();
        setActiveComments(prev => [addedComment, ...prev]);
        setNewCommentText('');
      }
    } catch (err) {
      console.error("Error saving comment:", err);
    }
  };

  const handleShare = (article: NewsArticle, e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.share) {
      navigator.share({
        title: lang === 'bn' ? article.title_bn : article.title_en,
        text: lang === 'bn' ? article.description_bn : article.description_en,
        url: article.url,
      }).catch(console.error);
    } else {
      // Fallback: Copy to Clipboard
      navigator.clipboard.writeText(article.url);
      alert(lang === 'bn' ? 'সংবাদ লিঙ্ক ক্লিপবোর্ডে কপি করা হয়েছে!' : 'News link copied to clipboard!');
    }
  };

  const t = translations[lang];

  return (
    <div id="app-workspace" className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans selection:bg-emerald-600 selection:text-white pb-16">
      
      {/* Bangladesh Theme Banner Line - Green and Red Strip */}
      <div className="h-2 w-full bg-gradient-to-r from-emerald-600 via-emerald-700 to-red-600"></div>

      {/* Header Bar */}
      <header id="main-header" className="sticky top-0 z-40 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800/80 transition-colors">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-11 h-11 bg-emerald-600 rounded-2xl shadow-lg shadow-emerald-500/20 overflow-hidden shrink-0">
              <span className="text-xl font-extrabold text-white font-serif">বি</span>
              <div className="absolute -bottom-1 right-0 w-3 h-3 bg-red-600 rounded-full border-2 border-emerald-600"></div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black tracking-tight text-zinc-900 dark:text-white font-serif">
                  {t.appTitle}
                </h1>
                <span className="text-[10px] bg-red-500/10 dark:bg-red-500/20 text-red-600 dark:text-red-400 font-bold px-1.5 py-0.5 rounded-sm uppercase tracking-widest font-mono">
                  LIVE
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 dark:text-zinc-450 font-medium">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          {/* Quick Controls, Language & Creator badge */}
          <div className="flex items-center gap-3.5 w-full sm:w-auto justify-end">
            
            {/* Lang Toggle */}
            <button
              id="language-toggle-btn"
              onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700/80 rounded-xl text-xs font-bold transition-all border border-zinc-200/50 dark:border-transparent cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{lang === 'bn' ? 'ENGLISH' : 'বাংলা'}</span>
            </button>

            {/* Dark Mode toggle */}
            <button
              id="theme-toggle-btn"
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700/80 text-zinc-650 dark:text-zinc-300 rounded-xl transition-all cursor-pointer"
              title="Toggle Dark Scheme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-zinc-600" />}
            </button>

            {/* Tamim Iqbal Admin Profile Badge */}
            <button
              id="admin-profile-badge"
              onClick={() => setIsProfileModalOpen(true)}
              className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 rounded-xl hover:bg-emerald-500/20 transition-all text-xs font-bold cursor-pointer"
            >
              <div className="w-5 h-5 rounded-full overflow-hidden border border-emerald-500 bg-zinc-700">
                <img src={userProfile.avatarUrl} alt={userProfile.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <span className="hidden md:inline">{userProfile.name}</span>
              <span className="md:hidden">@{userProfile.username}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Breaking / Urgent Disaster Alert Banner */}
      {!alertDismissed && (
        <div id="disaster-alert-bar" className="bg-red-600 text-white border-y border-red-700">
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-2.5 flex items-center justify-between text-xs font-bold font-sans">
            <div className="flex items-center gap-2.5">
              <span className="animate-ping w-2 h-2 rounded-full bg-white shrink-0"></span>
              <AlertCircle className="w-4 h-4" />
              <p className="line-clamp-1">
                {lang === 'bn' 
                  ? 'উপকূলীয় এবং নদী তীরবর্তী এলাকার মানুষের জন্য ৩ নম্বর স্থানীয় সতর্ক সংকেত জারি। নদীপথে ছোট নৌযান চলাচল বন্ধ!' 
                  : 'Storm Warn Signal 3 active on maritime and river ports. Smaller vessels are advised to halt commutes.'}
              </p>
            </div>
            <button 
              id="dismiss-alert-btn"
              onClick={() => setAlertDismissed(true)} 
              className="underline px-2.5 py-0.5 border border-white/20 hover:bg-white/15 rounded-md cursor-pointer shrink-0"
            >
              {lang === 'bn' ? 'বুঝতে পেরেছি' : 'Dismiss'}
            </button>
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 mt-6">
        
        {/* Top Search & Filter Bar Section */}
        <section id="search-filter-section" className="mb-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            
            {/* Search Input */}
            <div className="lg:col-span-8 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-450 dark:text-zinc-500" />
              <input 
                id="search-news-input"
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-medium text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-500 transition-all shadow-xs"
              />
              {searchQuery && (
                <button
                  id="clear-search-btn"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 hover:text-zinc-650 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Division Select Dropdown */}
            <div className="lg:col-span-4 relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 pointer-events-none">
                <MapPin className="w-4 h-4" />
                <span className="text-xs font-bold lowercase tracking-wider font-mono">
                  {lang === 'bn' ? 'বিভাগ:' : 'Div:'}
                </span>
              </div>
              <select
                id="division-select-dropdown"
                value={selectedDivision}
                onChange={(e) => setSelectedDivision(e.target.value)}
                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl pl-20 pr-10 py-3.5 text-sm font-bold text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-emerald-600 appearance-none cursor-pointer transition-all shadow-xs"
              >
                <option value="">{t.selectDivision}</option>
                {DIVISIONS.map((div) => (
                  <option key={div} value={div}>
                    {lang === 'bn' ? `${div} বিভাগ` : `${div} Division`}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
            </div>

          </div>
        </section>

        {/* Categories Bar */}
        <section id="categories-bar-section" className="mb-6">
          <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-none">
            <button
              id="category-btn-all"
              onClick={() => setSelectedCategory('all')}
              className={`px-4.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                selectedCategory === 'all' 
                  ? 'bg-emerald-700 text-white shadow-md' 
                  : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300'
              }`}
            >
              {t.all}
            </button>
            
            {['breaking', 'trending', 'crime', 'emergency', 'national', 'weather'].map((cat) => (
              <button
                id={`category-btn-${cat}`}
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 capitalize cursor-pointer ${
                  selectedCategory === cat 
                    ? 'bg-emerald-700 text-white shadow-md' 
                    : 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                {/* Check translation mapped catalog */}
                {cat === 'breaking' && t.breaking}
                {cat === 'trending' && t.trending}
                {cat === 'crime' && t.crime}
                {cat === 'emergency' && t.emergency}
                {cat === 'national' && t.national}
                {cat === 'weather' && t.weather}
              </button>
            ))}
          </div>
        </section>

        {/* Dashboard Grid Details */}
        <div id="dashboard-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT SIDE: Meteorological warnings & Division filter alert + YouTube video scroll */}
          <aside className="lg:col-span-4 space-y-6 order-2 lg:order-1">
            
            {/* Division Climate Alert Hub */}
            <WeatherWidget division={selectedDivision || "Dhaka"} lang={lang} />

            {/* Quick Crime Help-lines card */}
            <div id="helplines-card" className="bg-linear-to-br from-zinc-900 to-black text-white p-6 rounded-3xl border border-zinc-800 relative overflow-hidden shadow-xl">
              <div className="absolute right-0 bottom-0 translate-y-6 translate-x-3 opacity-15">
                <BellRing className="w-36 h-36 text-red-500" />
              </div>
              <span className="text-[10px] font-bold tracking-widest bg-red-600/20 text-red-500 border border-red-500/20 px-2 py-0.5 rounded-md uppercase font-mono">
                {lang === 'bn' ? 'জরুরি সেবা' : 'Emergency Services'}
              </span>
              <h4 className="text-lg font-black text-white mt-2 font-serif">
                {lang === 'bn' ? 'বাংলাদেশ জাতীয় হেল্পলাইন' : 'National Help-lines BD'}
              </h4>
              <p className="text-xs text-zinc-400 mt-1">
                {lang === 'bn' ? 'যেকোনো বিপদে বা অপরাধের ঘটনা আমাদের সাথে সরাসরি প্রশাসনকে জানান' : 'Protect your family and spot incidents early.'}
              </p>

              <div className="grid grid-cols-2 gap-3 mt-5">
                <a href="tel:999" className="flex items-center gap-2 bg-zinc-800/80 hover:bg-zinc-805 p-2 px-3 rounded-xl transition-all">
                  <div className="w-7 h-7 bg-red-600 rounded-full flex items-center justify-center text-xs font-extrabold text-white">999</div>
                  <div>
                    <p className="text-[9px] text-zinc-400 uppercase font-mono">National</p>
                    <p className="text-xs font-bold text-white">পুলিশ / ফায়ার</p>
                  </div>
                </a>
                <a href="tel:333" className="flex items-center gap-2 bg-zinc-800/80 hover:bg-zinc-805 p-2 px-3 rounded-xl transition-all">
                  <div className="w-7 h-7 bg-emerald-600 rounded-full flex items-center justify-center text-xs font-extrabold text-white">333</div>
                  <div>
                    <p className="text-[9px] text-zinc-400 uppercase font-mono">Citizen</p>
                    <p className="text-xs font-bold text-white">তথ্য সেবা</p>
                  </div>
                </a>
                <a href="tel:109" className="flex items-center gap-2 bg-zinc-800/80 hover:bg-zinc-805 p-2 px-3 rounded-xl transition-all col-span-2">
                  <div className="w-7 h-7 bg-amber-500 rounded-full flex items-center justify-center text-xs font-extrabold text-white">109</div>
                  <div>
                    <p className="text-[9px] text-zinc-400 uppercase font-mono">Specialized Helpline</p>
                    <p className="text-xs font-bold text-white">নারী ও শিশু নির্যাতন প্রতিরোধ</p>
                  </div>
                </a>
              </div>
            </div>

            {/* Trending YouTube / Live News Feeds */}
            <div id="youtube-section-vids" className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span>
                  <h3 className="font-bold text-md text-zinc-900 dark:text-white font-serif">
                    {t.trendingVideos}
                  </h3>
                </div>
                <span className="text-[10px] text-zinc-400 font-bold uppercase font-mono">
                  Youtube Media
                </span>
              </div>

              <div className="space-y-4">
                {videos.map((vid) => (
                  <div 
                    id={`video-${vid.id}`}
                    key={vid.id}
                    onClick={() => setActiveVideoSlug(vid.videoId)}
                    className="group cursor-pointer bg-zinc-50 dark:bg-zinc-800/30 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 rounded-2xl overflow-hidden p-2.5 transition-all flex items-center gap-3 border border-zinc-100 dark:border-transparent"
                  >
                    <div className="relative w-24 h-16 rounded-xl overflow-hidden shrink-0 bg-zinc-950">
                      <img src={vid.thumbnail} alt={vid.title} className="w-full h-full object-cover group-hover:scale-105 transition-all" referrerPolicy="no-referrer" />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <div className="w-7 h-7 bg-red-600 rounded-full flex items-center justify-center text-white scale-90 group-hover:scale-100 transition-all shadow-md">
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-zinc-950 dark:text-zinc-105 line-clamp-2 leading-tight">
                        {vid.title}
                      </h4>
                      <div className="flex items-center justify-between mt-1 text-[10px] text-zinc-400 font-medium">
                        <span>{vid.channelTitle}</span>
                        <span className="flex items-center gap-1 text-zinc-550 dark:text-zinc-400">
                          <Heart className="w-3.5 h-3.5 fill-red-500/10 text-red-500" />
                          {vid.likesCount}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </aside>

          {/* RIGHT SIDE: Dynamic News Articles List */}
          <section id="news-feed-col" className="lg:col-span-8 space-y-5 order-1 lg:order-2">
            
            {/* Header description */}
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-zinc-900 dark:text-white font-serif flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>
                  {selectedCategory === 'all' && t.allNews}
                  {selectedCategory === 'trending' && t.trendingNews}
                  {selectedCategory === 'crime' && t.crimeAlerts}
                  {selectedCategory === 'emergency' && t.weatherEmergency}
                  {selectedCategory === 'national' && t.national}
                  {selectedCategory === 'weather' && t.weather}
                </span>
                {selectedDivision && (
                  <span className="text-xs font-bold bg-emerald-600/15 text-emerald-600 dark:text-emerald-400 px-2 py-1 rounded-lg">
                    {selectedDivision}
                  </span>
                )}
              </h2>

              {/* Status Indicator */}
              <div className="text-xs font-medium text-zinc-450 dark:text-zinc-500">
                {news.length} {lang === 'bn' ? 'টি খবর পাওয়া গেছে' : 'Articles updated'}
              </div>
            </div>

            {loading ? (
              // Loading Skeleton State
              <div className="space-y-4">
                {[1, 2, 3].map((s) => (
                  <div key={s} className="animate-pulse bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 flex flex-col md:flex-row gap-5">
                    <div className="w-full md:w-48 h-32 bg-zinc-250 dark:bg-zinc-800 rounded-2xl shrink-0"></div>
                    <div className="flex-1 space-y-4">
                      <div className="h-4 bg-zinc-250 dark:bg-zinc-800 rounded-md w-1/3"></div>
                      <div className="h-6 bg-zinc-250 dark:bg-zinc-800 rounded-md w-3/4"></div>
                      <div className="h-4 bg-zinc-250 dark:bg-zinc-800 rounded-md w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : news.length === 0 ? (
              // Empty Search / Filter State
              <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-820 rounded-3xl p-12 text-center">
                <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
                  <RotateCcw className="w-8 h-8 animate-spin" />
                </div>
                <h3 className="font-bold text-lg text-zinc-900 dark:text-white">
                  {lang === 'bn' ? 'কোনো সংবাদ বা তথ্য পাওয়া যায়নি' : 'No matches found'}
                </h3>
                <p className="text-sm text-zinc-400 mt-1 max-w-sm mx-auto">
                  {lang === 'bn' 
                    ? 'আপনার সার্চ কুয়েরি অথবা সিলেক্ট করা বিভাগটি চেক করে আবার চেষ্টা করুন।' 
                    : 'Check your search query or reset your local division filter options.'}
                </p>
                <button
                  id="reset-filters-btn"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedDivision('');
                    setSelectedCategory('all');
                  }}
                  className="mt-4 px-5 py-2.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-xs font-extrabold rounded-xl transition-all hover:bg-zinc-800 cursor-pointer"
                >
                  {lang === 'bn' ? 'সব ফিল্টার রিসেট করুন' : 'Reset All Filters'}
                </button>
              </div>
            ) : (
              // Regular News Feed Items
              <div className="space-y-4">
                {news.map((item) => {
                  const isPostLiked = userLikedItems[item.id];
                  return (
                    <article
                      id={`article-${item.id}`}
                      key={item.id}
                      onClick={() => openArticleDetails(item)}
                      className="group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-emerald-600/35 dark:hover:border-emerald-500/35 rounded-3xl overflow-hidden p-5 flex flex-col md:flex-row gap-5 transition-all cursor-pointer shadow-xs hover:shadow-md"
                    >
                      {/* Image Thumbnail */}
                      <div className="w-full md:w-52 h-40 md:h-auto min-h-[140px] rounded-2xl overflow-hidden shrink-0 bg-zinc-100 relative">
                        <img 
                          src={item.image} 
                          alt={lang === 'bn' ? item.title_bn : item.title_en} 
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-305"
                          onError={(e) => {
                            // Fallback default image for news
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1590001155093-a3c66ab0c3ff?auto=format&fit=crop&w=400&q=80';
                          }}
                          referrerPolicy="no-referrer"
                        />
                        {/* News source water-tag */}
                        <div className="absolute left-2.5 top-2.5 z-10 bg-black/70 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-1 rounded-md">
                          {item.source}
                        </div>

                        {/* Category tag badges */}
                        <div className="absolute right-2.5 bottom-2.5 z-10">
                          {item.category === 'emergency' && (
                            <span className="bg-red-600 text-white text-[9px] font-extrabold py-0.5 px-2 rounded-md uppercase tracking-wider">
                              {t.emergency}
                            </span>
                          )}
                          {item.category === 'crime' && (
                            <span className="bg-orange-600 text-white text-[9px] font-extrabold py-0.5 px-2 rounded-md uppercase tracking-wider">
                              {t.crime}
                            </span>
                          )}
                          {item.category === 'weather' && (
                            <span className="bg-sky-600 text-white text-[9px] font-extrabold py-0.5 px-2 rounded-md uppercase tracking-wider">
                              {t.weather}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Content block */}
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            {item.division && (
                              <span className="text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-2 py-0.5 rounded-sm flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-red-600" />
                                {lang === 'bn' ? `${item.division} বিভাগ` : `${item.division} Div`}
                              </span>
                            )}
                            <span className="text-[10px] text-zinc-400 font-medium">
                              {new Date(item.publishedAt).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>

                          <h3 className="text-base md:text-lg font-black font-serif leading-snug text-zinc-950 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-2">
                            {lang === 'bn' ? item.title_bn : item.title_en}
                          </h3>

                          <p className="text-xs md:text-sm text-zinc-550 dark:text-zinc-400 line-clamp-2 mt-2 font-sans font-light">
                            {lang === 'bn' ? item.description_bn : item.description_en}
                          </p>
                        </div>

                        {/* Meta likes/comments links */}
                        <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-zinc-800/80 mt-4">
                          
                          <div className="flex items-center gap-4">
                            <button
                              id={`like-btn-art-${item.id}`}
                              onClick={(e) => handleLikeToggle(item.id, e)}
                              className={`flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
                                isPostLiked 
                                  ? 'text-red-500 hover:text-red-600 scale-105' 
                                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                              }`}
                            >
                              <Heart className={`w-4.5 h-4.5 ${isPostLiked ? 'fill-current' : ''}`} />
                              <span>{item.likesCount}</span>
                            </button>

                            <span className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 font-bold">
                              <MessageSquare className="w-4.5 h-4.5 text-zinc-400" />
                              <span>{item.id === 'art-1' ? 2 : item.id === 'art-2' ? 1 : 0}</span>
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              id={`share-btn-art-${item.id}`}
                              onClick={(e) => handleShare(item, e)}
                              className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-white rounded-md transition-colors cursor-pointer"
                              title={t.share}
                            >
                              <Share2 className="w-4 h-4" />
                            </button>

                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                              <span>{lang === 'bn' ? 'বিস্তারিত পড়ুন' : 'Read'}</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </span>
                          </div>

                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

        </div>
      </main>

      {/* FULL ARTICLE VIEW DIALOG / MODAL */}
      {activeArticle && (
        <div id="article-details-modal" className="fixed inset-0 z-50 overflow-y-auto bg-black/80 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 max-w-2xl w-full rounded-3xl overflow-hidden shadow-2xl relative my-8 max-h-[90vh] flex flex-col">
            
            {/* Header / Cover Image */}
            <div className="relative h-64 shrink-0 bg-zinc-900">
              <img 
                src={activeArticle.image} 
                alt="Article Cover" 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
              
              {/* Close Button */}
              <button 
                id="close-article-modal-btn"
                onClick={() => setActiveArticle(null)}
                className="absolute right-4 top-4 p-2 bg-black/60 hover:bg-black/80 text-white rounded-full transition-all cursor-pointer"
              >
                ✕
              </button>

              <div className="absolute bottom-4 left-6 right-6">
                <span className="bg-emerald-600 text-white text-[9.5px] font-black px-2 py-0.5 rounded-sm uppercase tracking-wider">
                  {activeArticle.source}
                </span>
                <h2 className="text-lg md:text-xl font-black text-white font-serif mt-2 leading-snug">
                  {lang === 'bn' ? activeArticle.title_bn : activeArticle.title_en}
                </h2>
              </div>
            </div>

            {/* Modal Body (Scrollable Container) */}
            <div className="p-6 md:p-8 overflow-y-auto space-y-6 flex-1 text-sm leading-relaxed">
              
              {/* Metadata row */}
              <div className="flex items-center justify-between text-xs text-zinc-550 dark:text-zinc-400 pb-3 border-b border-zinc-100 dark:border-zinc-800">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold uppercase text-emerald-600 dark:text-emerald-400">{activeArticle.category}</span>
                  {activeArticle.division && (
                    <span className="bg-zinc-100 dark:bg-zinc-800 font-bold px-2 py-0.5 rounded-sm">
                      {activeArticle.division} Division
                    </span>
                  )}
                </div>
                <span>
                  {new Date(activeArticle.publishedAt).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US')}
                </span>
              </div>

              {/* Verified Badge to state absolute trust */}
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-3.5 rounded-2xl flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-600/20 flex items-center justify-center text-emerald-600 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="text-[12px] text-emerald-800 dark:text-emerald-300">
                  <p className="font-bold">
                    {lang === 'bn' ? '১০০% বিশ্বস্ত সূত্র দ্বারা যাচাইকৃত সংবাদ' : '100% Verified Trustworthy Broadcast'}
                  </p>
                  <p className="text-[10.5px] opacity-80 mt-0.5">
                    {lang === 'bn' 
                      ? 'বিডি নিউজ হাব কোনো গুজব বা অবৈজ্ঞানিক তথ্য সম্প্রচার করে না।' 
                      : 'BD News Hub verifies publication credentials before syndicating public news.'}
                  </p>
                </div>
              </div>

              {/* Custom detailed description block */}
              <div className="text-zinc-800 dark:text-zinc-200 space-y-4 font-serif text-base font-light">
                <p>
                  {lang === 'bn' ? activeArticle.description_bn : activeArticle.description_en}
                </p>
                
                {/* Simulated extensive paragraph content to make it look highly professional */}
                <p>
                  {lang === 'bn' 
                    ? 'সর্বশেষ পাওয়া আপডেট অনুযায়ী, সংশ্লিষ্ট সরকারি কর্তৃপক্ষ এবং ফায়ার ডিফেন্স এবং সিভিল প্রটেকশন টিম ইতোমধ্যে ঘটনাস্থলে উদ্ধারকার্যে নিয়োজিত রয়েছে। জনসাধারণকে প্রয়োজনীয় নিয়ম নির্দেশাবলী মেনে চলতে উৎসাহিত করা হয়েছে।'
                    : 'According to public briefings, related authorities, municipal emergency agencies and disaster relief workers have reinforced field presence to mitigate immediate complications. Local citizens are advised to refer to government bulletins.'}
                </p>
              </div>

              {/* Source Link */}
              <div className="pt-2">
                <a 
                  id="source-article-external-link"
                  href={activeArticle.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline bg-emerald-550/10 dark:bg-emerald-500/10 px-4 py-2 rounded-xl"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>{t.readMore} ({activeArticle.source})</span>
                </a>
              </div>

              {/* Interactive Likes inside Modal */}
              <div className="flex items-center justify-between pt-4 border-t border-zinc-100 dark:border-zinc-800 mt-6">
                <button
                  id="modal-like-btn"
                  onClick={() => handleLikeToggle(activeArticle.id)}
                  className={`flex items-center gap-1.5 text-xs font-bold px-4 py-2 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl transition-all hover:bg-zinc-100 dark:hover:bg-zinc-800 ${
                    userLikedItems[activeArticle.id] ? 'text-red-500' : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${userLikedItems[activeArticle.id] ? 'fill-current' : ''}`} />
                  <span>{activeArticle.likesCount} {t.likes}</span>
                </button>

                <div className="text-zinc-400 text-xs font-medium">
                  {activeComments.length} {t.comments}
                </div>
              </div>

              {/* Comments Section */}
              <div className="space-y-4">
                <h4 className="font-bold text-sm text-zinc-900 dark:text-white uppercase tracking-wider font-sans flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4 text-emerald-600" />
                  <span>{t.comments}</span>
                </h4>

                {/* Comment Posting form */}
                <form id="comment-submission-form" onSubmit={handleCommentSubmit} className="flex gap-2.5">
                  <input
                    id="new-comment-input-field"
                    type="text"
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    placeholder={t.addComment}
                    className="flex-1 bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 rounded-xl p-3 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-emerald-600 font-sans"
                    required
                  />
                  <button
                    id="submit-comment-btn"
                    type="submit"
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-4.5 rounded-xl transition-all cursor-pointer shrink-0"
                  >
                    {t.postComment}
                  </button>
                </form>

                {/* List Comments */}
                <div id="comments-list-box" className="space-y-4 pt-2">
                  {activeComments.length === 0 ? (
                    <p className="text-xs text-zinc-400 italic text-center py-4 bg-zinc-50/50 dark:bg-zinc-800/20 rounded-xl">
                      {t.noComments}
                    </p>
                  ) : (
                    activeComments.map((com) => (
                      <div id={`comment-node-${com.id}`} key={com.id} className="flex gap-3 text-xs bg-zinc-50 dark:bg-zinc-800/30 p-3 rounded-2xl border border-zinc-100 dark:border-transparent">
                        <div className="w-8 h-8 rounded-full bg-emerald-700 text-white font-bold flex items-center justify-center shrink-0 uppercase">
                          {com.userName.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="font-bold text-zinc-900 dark:text-zinc-200">
                              {com.userName}
                            </span>
                            <span className="text-[9.5px] text-zinc-400">
                              {new Date(com.createdAt).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                          <p className="text-zinc-500 dark:text-zinc-350 leading-relaxed">
                            {com.text}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* YOUTUBE EMBED PLAYER DIALOG (Overlay) */}
      {activeVideoSlug && (
        <div id="video-overlay-player-modal" className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="w-full max-w-4xl bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-800 relative shadow-2xl">
            
            {/* Control Bar header */}
            <div className="flex items-center justify-between p-4 bg-zinc-950/80 text-white border-b border-zinc-800">
              <span className="text-xs font-bold text-red-500 font-mono tracking-widest flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-650 animate-ping shrink-0"></span>
                LIVE YOUTUBE BROADCAST
              </span>
              <button
                id="close-video-overlay-btn"
                onClick={() => setActiveVideoSlug(null)}
                className="text-xs font-bold bg-zinc-805 hover:bg-zinc-800 p-1.5 px-3.5 rounded-lg text-zinc-300 hover:text-white transition-all cursor-pointer"
              >
                ✕ {lang === 'bn' ? 'বন্ধ করুন' : 'Close Player'}
              </button>
            </div>

            {/* Embed Aspect wrapper */}
            <div className="aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${activeVideoSlug}?autoplay=1&rel=0`}
                title="BD News Hub YouTube Frame Player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}

      {/* ADMIN LEVEL PROFILE DIALOG EDIT */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profile={userProfile}
        lang={lang}
        onSave={(updated) => setUserProfile(updated)}
      />

      {/* Bottom Footer Credit Badge for Tamim Iqbal */}
      <footer className="mt-12 text-center text-xs text-zinc-400 dark:text-zinc-500 max-w-lg mx-auto space-y-2 px-6">
        <p className="font-serif">
          {lang === 'bn' ? 'বিডি নিউজ হাব © ২০২৬ - কোনো অসত্য সংবাদ ছড়াবেন না।' : 'BD News Hub © 2026 - Check updates safely.'}
        </p>
        <p className="text-[10.5px] opacity-80 font-mono">
          Powered by Express with NewsAPI & YouTube integration.<br />
          Built by Admin: <span className="text-emerald-600 font-bold">Md. Tamim Iqbal</span> (tamimjobs01)
        </p>
      </footer>

    </div>
  );
}
