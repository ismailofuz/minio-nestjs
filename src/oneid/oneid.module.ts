import { Module } from '@nestjs/common';
import { OneIdService } from './oneid.service';

@Module({
  providers: [OneIdService],
  exports: [OneIdService],
})
export class OneIdModule {}
