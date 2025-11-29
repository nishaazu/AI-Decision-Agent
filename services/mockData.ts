import { Material, RenewalStatus, AgentStatus } from '../types';

// Helper to get date relative to today
const getDate = (daysOffset: number) => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().split('T')[0];
};

export const INITIAL_MATERIALS: Material[] = [
  {
    material_id: 101,
    material_name: "Premium Wagyu Beef",
    category: "Meat",
    supplier_name: "Global Meats Ltd",
    outlet_id: 1,
    expiry_date: getDate(-5), // Expired 5 days ago
    renewal_status: RenewalStatus.IN_PROGRESS,
    renewal_submitted_date: getDate(-20), // Submitted 20 days ago (within 60 day window)
    last_communication_date: getDate(-2),
    affected_menus: [
      { menu_id: 1, menu_name: "Wagyu Burger", is_active: true },
      { menu_id: 2, menu_name: "Steak Platter", is_active: true }
    ],
    agent_status: AgentStatus.SAFE // Currently safe, needs update
  },
  {
    material_id: 102,
    material_name: "Chicken Breast",
    category: "Poultry",
    supplier_name: "Farm Fresh Co",
    outlet_id: 1,
    expiry_date: getDate(-40), // Expired 40 days ago
    renewal_status: RenewalStatus.NOT_STARTED,
    renewal_submitted_date: null,
    last_communication_date: getDate(-45),
    affected_menus: [
      { menu_id: 3, menu_name: "Chicken Rice", is_active: true },
      { menu_id: 4, menu_name: "Grilled Chicken Salad", is_active: true }
    ],
    agent_status: AgentStatus.SAFE // Needs urgent update
  },
  {
    material_id: 103,
    material_name: "Gelatin Powder",
    category: "Additives",
    supplier_name: "ChemFood Solutions",
    outlet_id: 2,
    expiry_date: getDate(10), // Expires in 10 days
    renewal_status: RenewalStatus.PENDING,
    renewal_submitted_date: getDate(-5),
    last_communication_date: getDate(-1),
    affected_menus: [
      { menu_id: 5, menu_name: "Panna Cotta", is_active: true }
    ],
    agent_status: AgentStatus.SAFE
  },
  {
    material_id: 104,
    material_name: "Soy Sauce",
    category: "Condiments",
    supplier_name: "Old World Sauces",
    outlet_id: 1,
    expiry_date: getDate(-100), // Long expired
    renewal_status: RenewalStatus.ABANDONED,
    renewal_submitted_date: getDate(-150),
    last_communication_date: getDate(-90),
    affected_menus: [
      { menu_id: 6, menu_name: "Stir Fry Noodles", is_active: true }
    ],
    agent_status: AgentStatus.SAFE
  },
  {
    material_id: 105,
    material_name: "Mozzarella Cheese",
    category: "Dairy",
    supplier_name: "Dairy Kings",
    outlet_id: 3,
    expiry_date: getDate(120), // Safe for a long time
    renewal_status: RenewalStatus.COMPLETED,
    renewal_submitted_date: getDate(-10),
    last_communication_date: getDate(-10),
    affected_menus: [
      { menu_id: 7, menu_name: "Margherita Pizza", is_active: true }
    ],
    agent_status: AgentStatus.SAFE
  }
];

export const MOCK_ALTERNATIVES = [
  { name: "Halal Best Meats", material_name: "Chicken Breast", expiry_date: getDate(180) },
  { name: "Quality Poultry Inc", material_name: "Chicken Breast", expiry_date: getDate(150) },
  { name: "Global Sauces", material_name: "Soy Sauce", expiry_date: getDate(200) },
  { name: "Umami Masters", material_name: "Soy Sauce", expiry_date: getDate(90) }
];

// Simulating a DB Query for alternatives
export const findAlternatives = (category: string, materialName: string) => {
  return MOCK_ALTERNATIVES.filter(alt => alt.material_name === materialName);
};