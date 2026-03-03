import { ApiProperty } from '@nestjs/swagger';

export class CustomerRecord {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'alice@example.com' })
  email: string;
}
