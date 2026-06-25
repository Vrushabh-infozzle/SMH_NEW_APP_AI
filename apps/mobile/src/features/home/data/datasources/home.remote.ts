import { httpClient } from '@/core/http/client';
import { HomeFeedDtoSchema, type HomeFeedDto } from '../dto/home.dto';

export class HomeRemoteDataSource {
  async getFeed(): Promise<HomeFeedDto> {
    const res = await httpClient.get('/home/feed');
    return HomeFeedDtoSchema.parse(res.data);
  }
}
