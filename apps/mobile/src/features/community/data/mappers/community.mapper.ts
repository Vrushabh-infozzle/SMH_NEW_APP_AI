import type { StoryDto, PostDto, CommentDto, ThreadDto } from '../dto/community.dto';
import type { Story } from '../../domain/entities/story';
import type { Post } from '../../domain/entities/post';
import type { Comment } from '../../domain/entities/comment';
import type { Thread } from '../../domain/entities/thread';

export const toStory = (d: StoryDto): Story => ({
  id: d.id,
  name: d.name,
  avatar: d.avatar,
  viewed: d.viewed,
});

export const toPost = (d: PostDto): Post => ({
  id: d.id,
  author: { name: d.author.name, avatar: d.author.avatar },
  tag: d.tag,
  timeAgo: d.time_ago,
  text: d.text,
  image: d.image ?? undefined,
  likes: d.likes,
  comments: d.comments,
  liked: d.liked,
});

export const toComment = (d: CommentDto): Comment => ({
  id: d.id,
  author: { name: d.author.name, avatar: d.author.avatar },
  timeAgo: d.time_ago,
  text: d.text,
  likes: d.likes,
});

export const toThread = (d: ThreadDto): Thread => ({
  post: toPost(d.post),
  comments: d.comments.map(toComment),
});
