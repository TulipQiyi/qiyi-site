import { content } from './core';
import type { Language, Post } from '../types';

export interface PostText {
  title: string;
  subtitle: string;
  summary: string;
  foreign: boolean;
}

export function postText(post: Post, language: Language): PostText {
  const override = content.postText[post.url]?.[language] ?? {};
  const foreign = language === 'en' && Object.keys(override).length === 0;
  return {
    title: override.title ?? post.title,
    subtitle: override.subtitle ?? post.subtitle,
    summary: override.summary ?? post.summary,
    foreign,
  };
}
