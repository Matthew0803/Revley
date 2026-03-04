import { Injectable } from '@nestjs/common';
import { SupabaseService } from '../common/supabase.service';
import type { CreateSubscriptionDto } from './dto/create-subscription.dto';
import type { SubscriptionRecord } from './dto/subscription-response.dto';

@Injectable()
export class SubscriptionsRepository {
  constructor(private readonly supabaseService: SupabaseService) {}

  async findAll(): Promise<SubscriptionRecord[]> {
    // Single query using PostgREST relational select — replaces the previous
    // N+1 pattern that issued 1 + 2N queries (one customer + one product
    // lookup per subscription row).
    const { data, error } = await this.supabaseService
      .getClient()
      .from('subscriptions')
      .select('*, customers(email), products(name)');

    if (error) {
      throw new Error(error.message);
    }

    return (data ?? []).map((row) => ({
      id: row.id,
      product_id: row.product_id,
      customer_id: row.customer_id,
      price: row.price,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at,
      customer_email: row.customers?.email ?? null,
      product_name: row.products?.name ?? null,
    }));
  }

  async create(payload: CreateSubscriptionDto): Promise<SubscriptionRecord> {
    const { data, error } = await this.supabaseService
      .getClient()
      .from('subscriptions')
      .insert({
        product_id: payload.product_id,
        customer_id: payload.customer_id,
        price: payload.price,
        status: payload.status,
      })
      .select('*')
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? 'Failed to create subscription');
    }

    return data;
  }
}
