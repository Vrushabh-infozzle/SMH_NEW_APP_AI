import type {
  CategoryDto,
  ContentDetailDto,
  ContentItemDto,
} from '../dto/library.dto';
import type { Category } from '../../domain/entities/category';
import type { ContentDetail, ContentItem } from '../../domain/entities/content';

export const toCategory = (d: CategoryDto): Category => ({
  id: d.id,
  title: d.title,
  icon: d.icon,
  image: d.image,
  count: d.count,
});

export const toContentItem = (d: ContentItemDto): ContentItem => ({
  id: d.id,
  title: d.title,
  kicker: d.kicker,
  duration: d.duration,
  image: d.image,
  category: d.category,
  posterImageMedium: d.poster_image_medium || d.image,
  likeCount: d.like_count,
  liked: d.liked,
  unlocked: d.unlocked,
  videoUrl: d.video_url,
});

export const toContentDetail = (d: ContentDetailDto): ContentDetail => ({
  ...toContentItem(d),
  description: d.description,
  movements: d.movements.map((m) => ({
    index: m.index,
    title: m.title,
    timestamp: m.timestamp,
  })),
  author: d.author,
  audioUrl: d.audio_url,
});
