import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../common/supabase.service';
import type { CustomerRecord } from './dto/customer-response.dto';
import type { CustomerSubscriptionRecord } from './dto/customer-subscription-response.dto';

@Injectable()
export class CustomersRepository {
  constructor(private readonly supabaseService: SupabaseService) {}

  async findByEmail(email: string): Promise<CustomerRecord | null> {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('customers')
      .select('id, email')
      .eq('email', email)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async findById(id: string): Promise<CustomerRecord | null> {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('customers')
      .select('id, email')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  async findSubscriptionsByCustomerId(
    customerId: string,
  ): Promise<CustomerSubscriptionRecord[]> {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('subscriptions')
      .select('*, products(id, name, price)')
      .eq('customer_id', customerId)
      .is('deleted_at', null);

    if (error) {
      throw new Error(error.message);
    }

    return (data ?? []).map((row) => {
      if (!row.products) {
        throw new Error(`Product not found for subscription ${row.id}`);
      }
      return {
        id: row.id,
        customer_id: row.customer_id,
        price: row.price,
        status: row.status,
        created_at: row.created_at,
        updated_at: row.updated_at,
        deleted_at: row.deleted_at,
        product: {
          id: row.products.id,
          name: row.products.name,
          price: row.products.price,
        },
      };
    });
  }
}
