export interface PostAuthor {
  name: string;
  avatar: string;
}

export interface Post {
  id: string;
  author: PostAuthor;
  tag: string;
  timeAgo: string;
  text: string;
  image?: string;
  likes: number;
  comments: number;
  liked: boolean;
}
