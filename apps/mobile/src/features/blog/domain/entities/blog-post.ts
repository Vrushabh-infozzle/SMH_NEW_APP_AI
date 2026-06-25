/** The author byline shown on a blog article. */
export interface BlogAuthor {
  name: string;
  /** Short role line beneath the author name (e.g. "Founder, Star Magic"). */
  role: string;
  avatar: string;
}

/** An editorial blog post in the magazine feed. */
export interface BlogPost {
  id: string;
  image: string;
  title: string;
  /** Section / topic label (e.g. "Healing"). Rendered uppercase in the UI. */
  category: string;
  /** Human-readable reading time (e.g. "5 min read"). */
  readTime: string;
  /** One-line teaser shown in list cards. */
  excerpt: string;
  author: BlogAuthor;
  /** Ordered article body paragraphs. */
  body: string[];
  /** When true, surfaced as the hero card at the top of the list. */
  featured?: boolean;
}
