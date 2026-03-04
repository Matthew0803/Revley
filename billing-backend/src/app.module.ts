import 'dotenv/config';
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { CustomersModule } from './customers/customers.module';

@Module({
  imports: [SubscriptionsModule, CustomersModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
