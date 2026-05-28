/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface NewsArticle {
  id: string;
  title_bn: string;
  title_en: string;
  description_bn: string;
  description_en: string;
  content?: string;
  url: string;
  image: string;
  publishedAt: string;
  source: string;
  category: 'breaking' | 'trending' | 'crime' | 'emergency' | 'national' | 'weather';
  division?: 'Dhaka' | 'Chattogram' | 'Sylhet' | 'Rajshahi' | 'Khulna' | 'Barishal' | 'Rangpur' | 'Mymensingh';
  likesCount: number;
}

export interface Comment {
  id: string;
  articleId: string;
  userName: string;
  userUsername: string;
  text: string;
  createdAt: string;
}

export interface VideoItem {
  id: string;
  videoId: string;
  title: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
  channelTitle: string;
  likesCount: number;
}

export interface WeatherData {
  temperature: number;
  condition: string;
  location: string;
  humidity: number;
  windSpeed: number;
  airQuality: string;
  alertMessage?: string;
}

export interface UserProfile {
  name: string;
  username: string;
  avatarUrl: string;
  bio?: string;
  isLoggedIn: boolean;
}

export type Language = 'bn' | 'en';

export const DIVISIONS = [
  'Dhaka',
  'Chattogram',
  'Sylhet',
  'Rajshahi',
  'Khulna',
  'Barishal',
  'Rangpur',
  'Mymensingh'
] as const;

export type DivisionType = typeof DIVISIONS[number];
