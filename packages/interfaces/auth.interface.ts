export interface AuthGrpcService {
  ping(request: { message: string }): { message: string };
}
