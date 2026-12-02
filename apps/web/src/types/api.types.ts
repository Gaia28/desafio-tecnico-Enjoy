export interface ApiError {
  message: string;
  statusCode: number;
  errors?: { message: string; path?: string[] }[];
}
