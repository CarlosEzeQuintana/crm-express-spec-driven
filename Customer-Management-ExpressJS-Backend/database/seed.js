const { db } = require('./connection');

const customers = [
  { name: 'Kamal', address: 'Gampaha', salary: 30000 },
  { name: 'Sunil Fernando', address: '34/2, Main Street, Galle', salary: 73000 },
  { name: 'Ravi Kanth', address: '88, Temple Road, Jaffna', salary: 105000 },
  { name: 'Chathurika Silva', address: '21, Hospital Road, Matara', salary: 65000.25 },
  { name: 'Tharidu Jayasuriya', address: '56, Negombo Road, Wattala', salary: 99000 },
  { name: 'Lakshmi Wijesinghe', address: '5, Stanley Thilakarathne Mawatha, Nugegoda', salary: 87000.6 },
  { name: 'Ruwan De Silva', address: '14, Sea Street, Negombo', salary: 78000 },
  { name: 'Isuru Madushanka', address: '98, Malwatta Road, Kandy', salary: 96000.85 },
  { name: 'Dilani Herath', address: '3, Dharmapala Mawatha, Anuradhapura', salary: 69000 },
  { name: 'Kamal Perera', address: 'No. 45, Galle Road, Colombo 03', salary: 85000 },
  { name: 'Nimali Rajapaksha', address: '12/1, Kandy Road, Kurunegala', salary: 92000.5 },
];

const interactions = [
  { customerIndex: 0, description: 'Initial onboarding call', interactionDate: '2025-01-15' },
  { customerIndex: 0, description: 'Follow-up about coverage plan', interactionDate: '2025-02-20' },
  { customerIndex: 2, description: 'Billing inquiry resolved', interactionDate: '2025-03-10' },
];

function seedDatabase() {
  const existing = db.prepare('SELECT COUNT(*) AS count FROM customers').get();
  if (existing.count > 0) {
    console.log('Seed skipped: customers table already has data.');
    return;
  }

  console.log('Running database seed...');

  const insertCustomer = db.prepare(
    'INSERT INTO customers (name, address, salary) VALUES (?, ?, ?)'
  );
  const insertInteraction = db.prepare(
    'INSERT INTO interactions (customer_id, description, interaction_date) VALUES (?, ?, ?)'
  );

  const runSeed = db.transaction(() => {
    for (const customer of customers) {
      insertCustomer.run(customer.name, customer.address, customer.salary);
    }

    const rows = db.prepare('SELECT id FROM customers ORDER BY id ASC').all();
    for (const interaction of interactions) {
      const customerId = rows[interaction.customerIndex].id;
      insertInteraction.run(
        customerId,
        interaction.description,
        interaction.interactionDate
      );
    }
  });

  runSeed();
  console.log(`Seed complete: ${customers.length} customers, ${interactions.length} interactions.`);
}

module.exports = { seedDatabase };
