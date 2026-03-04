import { ApiProperty } from '@nestjs/swagger';

export class SubscriptionProductRecord {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ example: 'Coffee Monthly' })
  name: string;

  @ApiProperty({ example: 15 })
  price: number;
}

export class CustomerSubscriptionRecord {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ format: 'uuid' })
  customer_id: string;

  @ApiProperty({ example: 15, description: 'Price in cents' })
  price: number;

  @ApiProperty({ enum: ['active', 'paused', 'cancelled'] })
  status: 'active' | 'paused' | 'cancelled';

  @ApiProperty({ example: '2026-02-10T16:25:00.000Z' })
  created_at: string;

  @ApiProperty({ example: '2026-02-10T16:25:00.000Z' })
  updated_at: string;

  @ApiProperty({ nullable: true, example: null })
  deleted_at: string | null;

  @ApiProperty({ type: SubscriptionProductRecord })
  product: SubscriptionProductRecord;
}
