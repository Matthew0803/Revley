import { Module } from '@nestjs/common';
import { CustomersController } from './customers.controller';
import { CustomersService } from './customers.service';
import { CustomersRepository } from './customers.repository';
import { SupabaseService } from '../common/supabase.service';

@Module({
  controllers: [CustomersController],
  providers: [CustomersService, CustomersRepository, SupabaseService],
})
export class CustomersModule {}
