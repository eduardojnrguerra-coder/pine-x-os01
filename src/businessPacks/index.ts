import { BusinessType, JobStatus } from "@/src/types";
import { RememberItemType } from "@/src/types/remember";

export type BusinessPack = {
  businessType: BusinessType;
  name: string;
  customerLabel: string;
  assetLabel: string;
  assetPluralLabel: string;
  jobLabel: string;
  jobTypes: string[];
  jobStages: JobStatus[];
  checklistTemplates: Record<string, string[]>;
  quoteLineItems: string[];
  commonServices: string[];
  commonParts: string[];
  supplierCategories: string[];
  calendarLabels: {
    start: string;
    due: string;
    completed: string;
  };
  setupTasks: string[];
  moneySetupTasks: string[];
  rememberCategories: Array<{ type: RememberItemType; label: string }>;
  assistantPrompts: string[];
  moneyRecoveryRules: string[];
};

const genericStages: JobStatus[] = ["New", "Quoted", "Approved", "In Progress", "Completed", "Invoiced", "Paid"];

const genericPack: BusinessPack = {
  businessType: "Other",
  name: "Generic Service Business",
  customerLabel: "Customer",
  assetLabel: "Asset / Site",
  assetPluralLabel: "Assets / Sites",
  jobLabel: "Job",
  jobTypes: ["Repair", "Installation", "Maintenance", "Quote", "Other"],
  jobStages: genericStages,
  checklistTemplates: {
    Default: ["Confirm customer request", "Inspect issue", "Complete work", "Update customer", "Create invoice"]
  },
  quoteLineItems: ["Call-out fee", "Labour", "Materials", "Service work"],
  commonServices: ["Repair", "Installation", "Maintenance", "Quote"],
  commonParts: ["Materials", "Consumables", "Replacement part"],
  supplierCategories: ["Parts supplier", "Materials supplier", "General supplier"],
  calendarLabels: { start: "Start time", due: "Due time", completed: "Completed time" },
  setupTasks: ["Add business details", "Add common job types", "Import clients", "Import current jobs", "Setup invoice reminders", "Setup AI message tone"],
  moneySetupTasks: ["Add service prices", "Turn on quote follow-ups", "Turn on unpaid invoice reminders"],
  rememberCategories: [
    { type: "supplier", label: "Suppliers" },
    { type: "service", label: "Services" },
    { type: "price", label: "Prices" },
    { type: "job_note", label: "Job Notes" }
  ],
  assistantPrompts: ["What should I do next?", "Who owes me money?", "Find saved info"],
  moneyRecoveryRules: ["Completed job to invoice", "Quote follow-up", "Unpaid invoice reminder"]
};

export const businessPacks: Record<BusinessType, BusinessPack> = {
  Mechanic: {
    ...genericPack,
    businessType: "Mechanic",
    name: "Mechanic / Workshop",
    assetLabel: "Vehicle",
    assetPluralLabel: "Vehicles",
    jobTypes: ["Service", "Brakes", "Diagnostics", "Battery", "Tyres", "Engine issue", "Other"],
    jobStages: ["Booked", "Vehicle Dropped Off", "Diagnosing", "Waiting for Approval", "Waiting for Parts", "In Progress", "Ready for Collection", "Collected", "Invoiced", "Paid"],
    checklistTemplates: {
      Service: ["Confirm customer complaint", "Record mileage", "Check oil", "Check filters", "Check brakes", "Check tyres", "Check battery", "Check lights", "Road test", "Update customer", "Create invoice"],
      Brakes: ["Inspect pads/discs", "Quote customer", "Get approval", "Replace parts", "Test brakes", "Road test", "Update customer", "Invoice"],
      Diagnostics: ["Scan codes", "Record fault codes", "Inspect issue", "Estimate repair", "Send quote", "Update customer"],
      Default: ["Confirm customer complaint", "Record mileage", "Inspect issue", "Update customer", "Create invoice"]
    },
    quoteLineItems: ["Labour", "Service kit", "Brake pads", "Diagnostics", "Road test"],
    commonServices: ["Service", "Diagnostics", "Brakes", "Battery", "Tyres"],
    commonParts: ["Oil filter", "Air filter", "Brake pads", "Spark plugs", "Battery"],
    supplierCategories: ["Parts supplier", "Tyre supplier", "Oil supplier", "Workshop consumables"],
    calendarLabels: { start: "Drop-off time", due: "Estimated collection", completed: "Actual collection" },
    setupTasks: ["Add workshop details", "Add common job types", "Add service prices", "Add parts suppliers", "Import clients", "Import current vehicles/jobs", "Setup collection reminders", "Setup invoice reminders", "Setup AI message tone"],
    moneySetupTasks: ["Add labour rate", "Add service packages", "Add parts suppliers", "Turn on ready-for-collection messages", "Turn on service rebooking reminders", "Turn on unpaid invoice reminders"],
    rememberCategories: [
      { type: "part", label: "Parts" },
      { type: "supplier", label: "Suppliers" },
      { type: "customer_note", label: "Vehicle Notes" },
      { type: "general", label: "Fault Codes" },
      { type: "price", label: "Service Prices" },
      { type: "service", label: "Labour Rates" },
      { type: "warranty", label: "Warranty Notes" },
      { type: "job_note", label: "Previous Work Done" }
    ],
    assistantPrompts: ["What cars are waiting for collection?", "Which vehicles are waiting for parts?", "What did I charge for Polo brakes last time?", "Create a job for Ruben's Polo service tomorrow.", "Write a message saying the car is ready for collection.", "Find supplier for brake pads."],
    moneyRecoveryRules: ["Dropped off and no update after 3 hours", "Waiting for approval after 24 hours", "Completed job to invoice", "Ready for collection message", "Six-month service rebook", "Overdue invoice reminder"]
  },
  "Mobile Mechanic": {
    ...genericPack,
    businessType: "Mobile Mechanic",
    name: "Mobile Mechanic",
    assetLabel: "Vehicle",
    assetPluralLabel: "Vehicles",
    jobTypes: ["Mobile service", "Diagnostics", "Battery", "No start", "Brakes", "Other"],
    jobStages: ["Booked", "On The Way", "Diagnosing", "Waiting for Approval", "Waiting for Parts", "In Progress", "Completed", "Invoiced", "Paid"],
    checklistTemplates: {
      Default: ["Confirm customer location", "Record mileage", "Inspect issue", "Quote customer", "Complete work", "Road test", "Update customer", "Create invoice"]
    },
    commonServices: ["Mobile service", "Diagnostics", "Battery", "No start"],
    commonParts: ["Battery", "Spark plugs", "Oil filter", "Brake pads"],
    supplierCategories: ["Parts supplier", "Battery supplier"],
    calendarLabels: { start: "Arrival time", due: "Estimated finish", completed: "Completed time" },
    setupTasks: ["Add service area", "Add mobile call-out fee", "Add parts suppliers", "Setup customer updates", "Setup invoice reminders"],
    moneySetupTasks: ["Add call-out fee", "Add labour rate", "Turn on quote follow-ups", "Turn on unpaid invoice reminders"],
    rememberCategories: [{ type: "part", label: "Parts" }, { type: "supplier", label: "Suppliers" }, { type: "price", label: "Mobile Service Prices" }],
    assistantPrompts: ["What cars are waiting for parts?", "Find battery supplier.", "Draft customer update."]
  },
  "Diesel mechanic": {
    ...genericPack,
    businessType: "Diesel mechanic",
    name: "Diesel Mechanic",
    assetLabel: "Vehicle / Machine",
    assetPluralLabel: "Vehicles / Machines",
    jobTypes: ["Service", "Diagnostics", "Injector issue", "No start", "Brake repair", "Fleet inspection", "Other"],
    commonServices: ["Service", "Diagnostics", "Injector issue", "Fleet inspection"]
  },
  Plumber: {
    ...genericPack,
    businessType: "Plumber",
    name: "Plumber",
    assetLabel: "Property / Site",
    assetPluralLabel: "Properties / Sites",
    jobTypes: ["Geyser repair", "Geyser replacement", "Leak repair", "Blocked drain", "Tap/toilet repair", "Installation", "Emergency call-out"],
    jobStages: ["Booked", "On The Way", "On Site", "Diagnosing", "Waiting for Parts", "Work In Progress", "Completed", "Invoiced", "Paid"],
    commonParts: ["150L geyser", "Pressure valve", "Copper pipe", "Mixer tap", "Toilet mechanism"],
    setupTasks: ["Add service area", "Add common call-outs", "Add supplier prices", "Setup quote follow-ups", "Setup invoice reminders", "Setup warranty reminders"],
    moneySetupTasks: ["Add call-out fee", "Add geyser replacement price", "Add supplier list", "Turn on quote follow-up", "Turn on warranty reminders"],
    rememberCategories: [{ type: "product", label: "Geyser Models" }, { type: "price", label: "Valve Prices" }, { type: "supplier", label: "Suppliers" }, { type: "service", label: "Call-out Fees" }, { type: "warranty", label: "Warranty Notes" }, { type: "job_note", label: "Parts Used Per Property" }],
    assistantPrompts: ["Who needs a geyser quote follow-up?", "What did I charge for Ronald's geyser replacement?", "Find my 150L geyser supplier.", "Create job from this message."]
  },
  Electrician: {
    ...genericPack,
    businessType: "Electrician",
    name: "Electrician",
    assetLabel: "Property / Site",
    assetPluralLabel: "Properties / Sites",
    jobTypes: ["Fault finding", "Plugs/lights", "DB board", "COC", "Installation", "Generator connection", "Solar/inverter connection"],
    jobStages: ["Booked", "On Site", "Testing", "Waiting for Approval", "Waiting for Parts", "Work In Progress", "Compliance Check", "Completed", "Invoiced", "Paid"],
    checklistTemplates: { COC: ["Inspect installation", "Test plugs", "Test earth leakage", "Check DB labels", "Note faults", "Quote repairs", "Complete COC", "Save certificate note"], Default: genericPack.checklistTemplates.Default },
    setupTasks: ["Add service area", "Add COC pricing", "Add parts suppliers", "Setup quote follow-ups", "Setup invoice reminders", "Setup compliance reminders"],
    moneySetupTasks: ["Add fault-finding fee", "Add COC price", "Add parts suppliers", "Turn on quote follow-ups", "Turn on compliance reminders"],
    rememberCategories: [{ type: "general", label: "Compliance Notes" }, { type: "part", label: "Parts" }, { type: "supplier", label: "Suppliers" }, { type: "price", label: "Breaker Prices" }, { type: "price", label: "COC Pricing" }, { type: "customer_note", label: "Site Notes" }],
    assistantPrompts: ["Which jobs need COC follow-up?", "Draft message for DB board quote.", "What did I charge for COC last time?"]
  },
  "Solar Installer": {
    ...genericPack,
    businessType: "Solar Installer",
    name: "Solar Installer",
    assetLabel: "Solar System",
    assetPluralLabel: "Solar Systems",
    jobTypes: ["New installation", "Fault finding", "Battery issue", "Inverter issue", "Panel cleaning", "Maintenance", "Upgrade quote"],
    commonParts: ["Inverter", "Battery", "Panel", "Cable", "Breaker"],
    setupTasks: ["Add service area", "Add inverter/battery suppliers", "Setup maintenance reminders", "Setup warranty reminders", "Setup quote follow-ups"],
    moneySetupTasks: ["Add maintenance packages", "Add battery prices", "Add supplier list", "Turn on maintenance reminders", "Turn on quote follow-up"],
    rememberCategories: [{ type: "product", label: "Inverter Models" }, { type: "price", label: "Battery Prices" }, { type: "supplier", label: "Panel Suppliers" }, { type: "customer_note", label: "System Notes" }, { type: "warranty", label: "Warranty Details" }]
  },
  Cleaner: {
    ...genericPack,
    businessType: "Cleaner",
    name: "Cleaner",
    assetLabel: "Property / Site",
    assetPluralLabel: "Properties / Sites",
    jobTypes: ["Once-off clean", "Weekly clean", "Deep clean", "Move-in/out clean", "Office clean", "Airbnb clean"],
    setupTasks: ["Add recurring services", "Setup repeat jobs", "Setup review request messages", "Setup monthly billing"],
    moneySetupTasks: ["Add recurring packages", "Add customer preferences", "Turn on rebooking reminders", "Turn on review requests"],
    rememberCategories: [{ type: "customer_note", label: "Customer Preferences" }, { type: "supplier", label: "Cleaning Product Suppliers" }, { type: "price", label: "Prices" }, { type: "service", label: "Recurring Service Notes" }]
  },
  "Cleaning service": {
    ...genericPack,
    businessType: "Cleaning service",
    name: "Cleaning Service",
    assetLabel: "Property / Site",
    assetPluralLabel: "Properties / Sites",
    jobTypes: ["Once-off clean", "Weekly clean", "Deep clean", "Move-in/out clean", "Office clean", "Other"],
    commonServices: ["Once-off clean", "Weekly clean", "Deep clean", "Move-in/out clean"]
  },
  "Garden Service": {
    ...genericPack,
    businessType: "Garden Service",
    name: "Garden Service",
    assetLabel: "Property / Site",
    assetPluralLabel: "Properties / Sites",
    jobTypes: ["Mowing", "Garden cleanup", "Weekly service", "Tree trimming", "Maintenance", "Other"]
  },
  Landscaping: {
    ...genericPack,
    businessType: "Landscaping",
    name: "Landscaping",
    assetLabel: "Property / Site",
    assetPluralLabel: "Properties / Sites",
    jobTypes: ["Garden design", "Installation", "Lawn prep", "Irrigation", "Maintenance", "Other"],
    commonServices: ["Garden design", "Installation", "Irrigation", "Maintenance"]
  },
  "Pool service": {
    ...genericPack,
    businessType: "Pool service",
    name: "Pool Service",
    assetLabel: "Pool / Property",
    assetPluralLabel: "Pools / Properties",
    jobTypes: ["Weekly pool service", "Green pool cleanup", "Pump repair", "Leak check", "Chemical balance", "Other"],
    commonServices: ["Weekly pool service", "Green pool cleanup", "Pump repair", "Chemical balance"]
  },
  "Pest control": {
    ...genericPack,
    businessType: "Pest control",
    name: "Pest Control",
    assetLabel: "Property / Site",
    assetPluralLabel: "Properties / Sites",
    jobTypes: ["Inspection", "Treatment", "Follow-up", "Rodent control", "Termite treatment", "Other"],
    commonServices: ["Inspection", "Treatment", "Follow-up", "Rodent control"]
  },
  "Security installer": {
    ...genericPack,
    businessType: "Security installer",
    name: "Security Installer",
    assetLabel: "Site / System",
    assetPluralLabel: "Sites / Systems",
    jobTypes: ["Alarm installation", "Camera installation", "Fault finding", "Access control", "Maintenance", "Other"],
    commonServices: ["Alarm installation", "Camera installation", "Fault finding", "Access control"]
  },
  "Construction / renovations": {
    ...genericPack,
    businessType: "Construction / renovations",
    name: "Construction / Renovations",
    assetLabel: "Site",
    assetPluralLabel: "Sites",
    jobTypes: ["Site visit", "Quote", "Renovation work", "Repair", "Snag list", "Other"],
    commonServices: ["Site visit", "Renovation work", "Repair", "Snag list"]
  },
  Painter: {
    ...genericPack,
    businessType: "Painter",
    name: "Painter",
    assetLabel: "Property / Site",
    assetPluralLabel: "Properties / Sites",
    jobTypes: ["Interior painting", "Exterior painting", "Touch-ups", "Waterproofing", "Quote", "Other"],
    commonServices: ["Interior painting", "Exterior painting", "Touch-ups", "Waterproofing"]
  },
  Handyman: {
    ...genericPack,
    businessType: "Handyman",
    name: "Handyman",
    jobTypes: ["Repair", "Installation", "Painting", "Mounting", "Maintenance", "Other"]
  },
  "Generator Repair": {
    ...genericPack,
    businessType: "Generator Repair",
    name: "Generator Repair",
    assetLabel: "Generator",
    assetPluralLabel: "Generators",
    jobTypes: ["Service", "No start", "Backfire", "Carburettor clean", "Fuel issue", "Electrical fault", "Load test"],
    commonParts: ["Spark plug", "Oil", "Air filter", "Fuel filter", "Carburettor kit"],
    rememberCategories: [{ type: "part", label: "Spark Plugs" }, { type: "general", label: "Oil Specs" }, { type: "supplier", label: "Suppliers" }, { type: "general", label: "Common Faults" }, { type: "price", label: "Repair Prices" }],
    assistantPrompts: ["What spark plug did I use for this generator?", "Find generator service price.", "What was the last update on this repair?"]
  },
  "Appliance Repair": {
    ...genericPack,
    businessType: "Appliance Repair",
    name: "Appliance Repair",
    assetLabel: "Appliance",
    assetPluralLabel: "Appliances",
    jobTypes: ["Fault finding", "Repair", "Part replacement", "Installation", "Warranty check", "Other"]
  },
  "HVAC / Aircon": { ...genericPack, businessType: "HVAC / Aircon", name: "HVAC / Aircon", assetLabel: "Unit / Site", assetPluralLabel: "Units / Sites", jobTypes: ["Service", "Installation", "Gas leak", "Fault finding", "Maintenance", "Other"] },
  "Salon / Mobile Beauty": { ...genericPack, businessType: "Salon / Mobile Beauty", name: "Salon / Mobile Beauty", assetLabel: "Client Preference", assetPluralLabel: "Client Preferences", jobTypes: ["Appointment", "Treatment", "Consultation", "Follow-up", "Other"] },
  Tutor: { ...genericPack, businessType: "Tutor", name: "Tutor", assetLabel: "Student / Subject", assetPluralLabel: "Students / Subjects", jobTypes: ["Lesson", "Assessment", "Follow-up", "Exam prep", "Other"] },
  "Beauty Service": { ...genericPack, businessType: "Beauty Service", name: "Beauty Service", jobTypes: ["Appointment", "Treatment", "Consultation", "Follow-up", "Other"] },
  "Pet groomer": { ...genericPack, businessType: "Pet groomer", name: "Pet Groomer", assetLabel: "Pet", assetPluralLabel: "Pets", jobTypes: ["Full groom", "Wash", "Nail trim", "De-shedding", "Pickup/drop-off", "Other"], commonServices: ["Full groom", "Wash", "Nail trim", "De-shedding"] },
  "Interior designer": { ...genericPack, businessType: "Interior designer", name: "Interior Designer", assetLabel: "Project / Room", assetPluralLabel: "Projects / Rooms", jobTypes: ["Consultation", "Mood board", "Site visit", "Supplier quote", "Installation", "Other"], commonServices: ["Consultation", "Mood board", "Site visit", "Supplier quote"] },
  "Online Seller": { ...genericPack, businessType: "Online Seller", name: "Online Seller", jobLabel: "Order", jobTypes: ["Order", "Delivery", "Customer follow-up", "Return", "Other"] },
  Consultant: { ...genericPack, businessType: "Consultant", name: "Consultant", jobTypes: ["Consultation", "Discovery call", "Proposal", "Follow-up", "Session", "Other"] },
  Contractor: { ...genericPack, businessType: "Contractor", name: "Contractor", assetLabel: "Site", assetPluralLabel: "Sites", jobTypes: ["Site visit", "Quote", "Installation", "Repair", "Project work", "Other"] },
  Other: genericPack
};

export function getBusinessPack(type?: BusinessType) {
  return type ? businessPacks[type] ?? genericPack : genericPack;
}

export function checklistForJob(type: BusinessType | undefined, jobType: string) {
  const pack = getBusinessPack(type);
  const template = pack.checklistTemplates[jobType] ?? pack.checklistTemplates.Default ?? genericPack.checklistTemplates.Default;
  return template.map((label, index) => ({ id: `check-${Date.now()}-${index}`, label, done: false }));
}
