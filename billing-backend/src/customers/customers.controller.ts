import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { CustomersService } from './customers.service';
import { CustomerRecord } from './dto/customer-response.dto';
import { CustomerSubscriptionRecord } from './dto/customer-subscription-response.dto';

@ApiTags('customers')
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  @ApiOperation({ summary: 'Find customer by email' })
  @ApiQuery({ name: 'email', required: true, example: 'alice@example.com' })
  @ApiOkResponse({ type: CustomerRecord })
  @ApiNotFoundResponse({ description: 'Customer not found' })
  async getCustomerByEmail(
    @Query('email') email: string,
  ): Promise<CustomerRecord> {
    const customer = await this.customersService.findByEmail(email);
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
    return customer;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get customer by ID' })
  @ApiOkResponse({ type: CustomerRecord })
  @ApiNotFoundResponse({ description: 'Customer not found' })
  async getCustomerById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<CustomerRecord> {
    const customer = await this.customersService.findById(id);
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
    return customer;
  }

  @Get(':id/subscriptions')
  @ApiOperation({ summary: 'List subscriptions for a customer' })
  @ApiOkResponse({ type: CustomerSubscriptionRecord, isArray: true })
  async getCustomerSubscriptions(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<CustomerSubscriptionRecord[]> {
    return this.customersService.findSubscriptionsByCustomerId(id);
  }
}
