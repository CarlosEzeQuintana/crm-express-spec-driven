export const API_BASE = 'http://localhost:3000';

export type ApiCustomerData = {
  name: string;
  address: string;
  salary: number;
};

export async function resetCustomers(): Promise<void> {
  try {
    const res = await fetch(`${API_BASE}/customers`);
    if (!res.ok) return;

    const customers: Array<{ id: number }> = await res.json();
    await Promise.all(
      customers.map((customer) =>
        fetch(`${API_BASE}/customers/${customer.id}`, { method: 'DELETE' })
      )
    );
  } catch {
    // API unavailable — individual tests will surface the failure.
  }
}

export async function getCustomers(): Promise<Array<{ id: number; name: string }>> {
  const res = await fetch(`${API_BASE}/customers`);
  if (!res.ok) {
    throw new Error(`Failed to fetch customers: HTTP ${res.status}`);
  }
  return res.json();
}

export async function createCustomer(
  data: ApiCustomerData
): Promise<{ id: number; name: string; address: string; salary: number }> {
  const res = await fetch(`${API_BASE}/customers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    throw new Error(`Failed to create customer: HTTP ${res.status}`);
  }
  return res.json();
}
