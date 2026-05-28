/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TranslationDict {
  appTitle: string;
  appSubtitle: string;
  searchPlaceholder: string;
  all: string;
  breaking: string;
  trending: string;
  crime: string;
  emergency: string;
  national: string;
  weather: string;
  allNews: string;
  trendingNews: string;
  crimeAlerts: string;
  weatherEmergency: string;
  divisionUpdates: string;
  trendingVideos: string;
  selectDivision: string;
  likes: string;
  comments: string;
  share: string;
  noComments: string;
  addComment: string;
  postComment: string;
  logout: string;
  login: string;
  signup: string;
  editProfile: string;
  name: string;
  username: string;
  bio: string;
  saveChanges: string;
  temperature: string;
  humidity: string;
  windSpeed: string;
  airQuality: string;
  weatherAlert: string;
  readMore: string;
  alertTitle: string;
  createAccount: string;
  registeredUser: string;
  guestUser: string;
  joinButton: string;
}

export const translations: Record<'bn' | 'en', TranslationDict> = {
  bn: {
    appTitle: "বিডি নিউজ হাব",
    appSubtitle: "বাংলাদেশের প্রথম সারির অপরাধ, জরুরি ও বিভাগীয় খবর সংগ্রাহক",
    searchPlaceholder: "খবর, ভাইরাল বিষয় বা স্থান খুঁজুন...",
    all: "সব খবর",
    breaking: "ব্রেকিং নিউজ",
    trending: "ভাইরাল ট্রেন্ডিং",
    crime: "অপরাধ এলার্ট",
    emergency: "জরুরি দুর্ঘটনা",
    national: "জাতীয় খবর",
    weather: "আবহাওয়া ও পূর্বাভাস",
    allNews: "সব খবর",
    trendingNews: "জনপ্রিয় খবর",
    crimeAlerts: "অপরাধ ও ক্রাইম রিপোর্টিং",
    weatherEmergency: "দুর্যোগ ও আবহাওয়া সংকেত",
    divisionUpdates: "বিভাগীয় সর্বশেষ পরিস্থিতি",
    trendingVideos: "ভাইরাল ও ট্রেন্ডিং ভিডিও",
    selectDivision: "বিভাগ বেছে নিন",
    likes: "পছন্দ",
    comments: "মন্তব্য",
    share: "শেয়ার",
    noComments: "এখনো কোনো মন্তব্য নেই। প্রথম মন্তব্যটি করুন!",
    addComment: "একটি মন্তব্য যোগ করুন...",
    postComment: "পোস্ট",
    logout: "লগ আউট",
    login: "লগইন",
    signup: "রেজিস্ট্রেশন",
    editProfile: "প্রোফাইল সম্পাদন",
    name: "পূর্ণ নাম",
    username: "ইউজারনেম",
    bio: "সংক্ষিপ্ত পরিচিতি",
    saveChanges: "সংরক্ষণ করুন",
    temperature: "তাপমাত্রা",
    humidity: "আর্দ্রতা",
    windSpeed: "বাতাসের গতিবেগ",
    airQuality: "বায়ু মান সূচক",
    weatherAlert: "আবহাওয়া সতর্কবার্তা",
    readMore: "মূল খবরের লিংক",
    alertTitle: "গুরুত্বপূর্ণ অ্যালার্ট",
    createAccount: "নতুন অ্যাকাউন্ট তৈরি করুন",
    registeredUser: "নিবন্ধিত সদস্য",
    guestUser: "অতিথি পাঠক",
    joinButton: "সংযুক্ত হোন"
  },
  en: {
    appTitle: "BD News Hub",
    appSubtitle: "Leading Crime, Emergency and Division News platform for Bangladesh",
    searchPlaceholder: "Search news, topics or divisions...",
    all: "All News",
    breaking: "Breaking News",
    trending: "Viral Trending",
    crime: "Crime Alerts",
    emergency: "Emergency Alerts",
    national: "National News",
    weather: "Weather & Forecasts",
    allNews: "All News Feed",
    trendingNews: "Trending News",
    crimeAlerts: "Crime & Law enforcement",
    weatherEmergency: "Disasters & Weather Alerts",
    divisionUpdates: "Division-wise Situation",
    trendingVideos: "Viral & Trending Videos",
    selectDivision: "Filter Division",
    likes: "Likes",
    comments: "Comments",
    share: "Share",
    noComments: "No comments yet. Write the first response!",
    addComment: "Write a public comment...",
    postComment: "Post",
    logout: "Log Out",
    login: "Log In",
    signup: "Sign Up",
    editProfile: "Edit Profile",
    name: "Full Name",
    username: "Username",
    bio: "Short Bio",
    saveChanges: "Save Changes",
    temperature: "Temperature",
    humidity: "Humidity",
    windSpeed: "Wind Speed",
    airQuality: "Air Quality Info",
    weatherAlert: "Weather Notification",
    readMore: "Source Article Link",
    alertTitle: "Critical Alerts",
    createAccount: "Register Profile",
    registeredUser: "Registered Member",
    guestUser: "Guest Reader",
    joinButton: "Join Now"
  }
};
