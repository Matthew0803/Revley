export type Customer = {
  id: string
  email: string
}

export type Product = {
  id: string
  name: string
  price: number
}

export type SubscriptionStatus = "active" | "paused" | "cancelled"

export type Subscription = {
  id: string
  productId: string
  customerId: string
  price: number
  status: SubscriptionStatus
  createdAt: string
  updatedAt: string
  deletedAt?: string | null
}

export type PaymentMethod = {
  brand: string
  last4: string
  expMonth: number
  expYear: number
}

export type SubscriptionWithProduct = Omit<Subscription, "productId"> & {
  product: Product
}

export type PortalData = {
  customer: Customer
  monthlyTotal: number
  paymentMethod: PaymentMethod
  subscriptions: SubscriptionWithProduct[]
}

// Internal type matching the backend snake_case response shape
type BackendSubscription = {
  id: string
  customer_id: string
  price: number
  status: SubscriptionStatus
  created_at: string
  updated_at: string
  deleted_at: string | null
  product: {
    id: string
    name: string
    price: number
  }
}

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000"

// Payment method is out of scope for this challenge; keep mocked
const MOCKED_PAYMENT_METHOD: PaymentMethod = {
  brand: "Visa",
  last4: "4242",
  expMonth: 8,
  expYear: 2027,
}

export async function loginCustomer(email: string): Promise<Customer> {
  const res = await fetch(
    `${BASE_URL}/customers?email=${encodeURIComponent(email)}`
  )
  if (res.status === 404) {
    throw new Error("Customer does not exist")
  }
  if (!res.ok) {
    throw new Error("Login failed")
  }
  return res.json() as Promise<Customer>
}

export async function getCustomerPortalData(
  customerId: string
): Promise<PortalData> {
  // Fetch customer and subscriptions in parallel to minimise latency
  const [customerRes, subsRes] = await Promise.all([
    fetch(`${BASE_URL}/customers/${customerId}`),
    fetch(`${BASE_URL}/customers/${customerId}/subscriptions`),
  ])

  if (customerRes.status === 404) {
    throw new Error("Customer not found")
  }
  if (!customerRes.ok || !subsRes.ok) {
    throw new Error("Failed to fetch data")
  }

  const customer = (await customerRes.json()) as Customer
  const rawSubs = (await subsRes.json()) as BackendSubscription[]

  // Transform snake_case backend response to camelCase frontend types
  const subscriptions: SubscriptionWithProduct[] = rawSubs.map((raw) => ({
    id: raw.id,
    customerId: raw.customer_id,
    price: raw.price,
    status: raw.status,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
    deletedAt: raw.deleted_at,
    product: raw.product,
  }))

  // Sum prices for active subscriptions only
  const monthlyTotal = subscriptions
    .filter((sub) => sub.status === "active")
    .reduce((total, sub) => total + sub.price, 0)

  return {
    customer,
    monthlyTotal,
    paymentMethod: MOCKED_PAYMENT_METHOD,
    subscriptions,
  }
}
