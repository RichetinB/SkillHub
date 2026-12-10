import { Transport } from '@nestjs/microservices';
import type { GrpcOptions } from '@nestjs/microservices';
import { fileURLToPath } from 'url';

export type GrpcPackage = 'auth' | 'resource';

const PROTO_DIR = fileURLToPath(new URL('../../proto/', import.meta.url));

export const grpcConfig = (opt: GrpcPackage, url: string): GrpcOptions => {
  return {
    transport: Transport.GRPC,
    options: {
      url: url,
      package: opt,
      protoPath: `${PROTO_DIR}${opt}.proto`,
    },
  };
};
