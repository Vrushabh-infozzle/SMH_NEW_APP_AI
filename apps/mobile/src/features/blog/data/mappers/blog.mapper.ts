import type { BlogAuthorDto, BlogPostDto } from '../dto/blog.dto';
import type { BlogAuthor, BlogPost } from '../../domain/entities/blog-post';

const toBlogAuthor = (d: BlogAuthorDto): BlogAuthor => ({
  name: d.name,
  role: d.role,
  avatar: d.avatar,
});

export const toBlogPost = (d: BlogPostDto): BlogPost => ({
  id: d.id,
  image: d.image,
  title: d.title,
  category: d.category,
  readTime: d.read_time,
  excerpt: d.excerpt,
  author: toBlogAuthor(d.author),
  body: d.body,
  featured: d.featured,
});
