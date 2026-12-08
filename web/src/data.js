// Mock data. Replace with Supabase queries (see README).
export const initialQueue=[
 {id:1,patient:'J.D.C.',meds:'Amoxicillin 500mg · 15 caps · 3x a day',status:'Pending'},
 {id:2,patient:'M.R.S.',meds:'Amlodipine 5mg · 30 tabs · 1x a day',status:'Pending'}];
export const initialInventory=[
 {id:1,name:'Amoxicillin 500mg',stock:'In'},{id:2,name:'Amlodipine 5mg',stock:'Low'},
 {id:3,name:'Paracetamol 500mg',stock:'Out'},{id:4,name:'Losartan 50mg',stock:'In'}];
export const demand=[['Amoxicillin 500mg',48],['Paracetamol 500mg',41],['Amlodipine 5mg',27],['Losartan 50mg',19]];
export const STOCK_LABEL={In:'In stock',Low:'Low stock',Out:'Out of stock'};
