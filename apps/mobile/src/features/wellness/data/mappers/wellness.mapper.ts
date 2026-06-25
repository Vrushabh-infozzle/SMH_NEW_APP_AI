import type { WellnessItemDto } from '../dto/wellness.dto';
import type { WellnessItem } from '../../domain/entities/wellness-item';

export const toWellnessItem = (d: WellnessItemDto): WellnessItem => ({
  id: d.id,
  title: d.title,
  kicker: d.kicker,
  duration: d.duration,
  image: d.image,
  kind: d.kind,
  videoUrl: d.video_url,
});
