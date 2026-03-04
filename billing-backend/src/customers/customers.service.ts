import { Injectable } from '@nestjs/common';
import { CustomersRepository } from './customers.repository';
import type { CustomerRecord } from './dto/customer-response.dto';
import type { CustomerSubscriptionRecord } from './dto/customer-subscription-response.dto';

@Injectable()
export class CustomersService {
  constructor(private readonly repository: CustomersRepository) {}

  async findByEmail(email: string): Promise<CustomerRecord | null> {
    return this.repository.findByEmail(email);
  }

  async findById(id: string): Promise<CustomerRecord | null> {
    return this.repository.findById(id);
  }

  async findSubscriptionsByCustomerId(
    customerId: string,
  ): Promise<CustomerSubscriptionRecord[]> {
    return this.repository.findSubscriptionsByCustomerId(customerId);
  }
}
