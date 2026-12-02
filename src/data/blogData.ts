export interface BlogPost {
  _id?: string;
  _updatedAt?: string;
  slug: string;
  date: string;
  author: string;
  category: { KR: string; EN: string };
  title: { KR: string; EN: string };
  excerpt: { KR: string; EN: string };
  body: { KR: (string | any)[]; EN: (string | any)[] };
  ogImageSource?: any;
  ogImageUrl?: string;
  socialExcerpts?: {
    ratio1x1: string[];
    ratio9x16: string[];
  };
}

export const blogPosts: BlogPost[] = [];
