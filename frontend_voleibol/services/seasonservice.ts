import axios from 'axios';
import { Season } from '../models/Season';

const API_URL = 'http://127.0.0.1:8000/api/seasons/';

export const getSeasons = async (): Promise<Season[]> => {
  const response = await axios.get<Season[]>(API_URL);
  return response.data;
};

export const createSeason = async (season: Season): Promise<Season> => {
  const response = await axios.post<Season>(API_URL, season);
  return response.data;
};

export const updateSeason = async (id: number, season: Season) => {
  await axios.put(`${API_URL}${id}/`, season);
};
