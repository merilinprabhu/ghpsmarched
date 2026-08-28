-- =========================================================
-- MDM (Mid Day Meal / PM POSHAN) Table Schema
-- GHPS Marched School Management System
-- =========================================================

-- 1. Daily MDM Attendance & Meals Register
CREATE TABLE IF NOT EXISTS public.mdm_daily_register (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id TEXT,
    entry_date DATE NOT NULL,
    class_name TEXT NOT NULL,
    student_id UUID REFERENCES public.admissions(id) ON DELETE CASCADE,
    student_name TEXT,
    gender TEXT,
    ate_meal BOOLEAN DEFAULT TRUE,
    food_preference TEXT DEFAULT 'Regular', -- 'Regular', 'Egg', 'Banana', 'Chikki'
    rice_consumed_grams NUMERIC(8,2) DEFAULT 0,
    dal_consumed_grams NUMERIC(8,2) DEFAULT 0,
    oil_consumed_grams NUMERIC(8,2) DEFAULT 0,
    veg_cost NUMERIC(8,2) DEFAULT 0,
    recorded_by TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_mdm_daily_student UNIQUE (entry_date, student_id)
);

-- 2. Daily Summary Table (Aggregated per day for speed)
CREATE TABLE IF NOT EXISTS public.mdm_daily_summary (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id TEXT,
    summary_date DATE NOT NULL,
    lp_enrolled INT DEFAULT 0,
    lp_served INT DEFAULT 0,
    up_enrolled INT DEFAULT 0,
    up_served INT DEFAULT 0,
    total_served INT DEFAULT 0,
    eggs_distributed INT DEFAULT 0,
    bananas_distributed INT DEFAULT 0,
    chikkis_distributed INT DEFAULT 0,
    milk_served_litres NUMERIC(8,2) DEFAULT 0,
    rice_consumed_kg NUMERIC(8,2) DEFAULT 0,
    dal_consumed_kg NUMERIC(8,2) DEFAULT 0,
    oil_consumed_ltr NUMERIC(8,2) DEFAULT 0,
    veg_cost_total NUMERIC(10,2) DEFAULT 0,
    menu_served TEXT,
    remarks TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_mdm_daily_summary UNIQUE (school_id, summary_date)
);

-- 3. Food Grains & Inventory Stock Entries
CREATE TABLE IF NOT EXISTS public.mdm_stock_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id TEXT,
    entry_date DATE NOT NULL,
    commodity TEXT NOT NULL, -- 'Rice', 'Toor Dal', 'Cooking Oil', 'Salt', 'Milk Powder', 'Eggs', 'Bananas', 'Chikki', 'LPG'
    transaction_type TEXT NOT NULL, -- 'INWARD' (Received), 'OUTWARD' (Consumed), 'ADJUSTMENT'
    quantity NUMERIC(10,2) NOT NULL,
    unit TEXT NOT NULL, -- 'kg', 'ltr', 'nos', 'cylinder'
    invoice_or_challan_no TEXT,
    supplier_agency TEXT,
    cost_amount NUMERIC(10,2) DEFAULT 0,
    remarks TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Cook-cum-Helpers (CCH) Staff Details
CREATE TABLE IF NOT EXISTS public.mdm_cooks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id TEXT,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'Assistant Cook', -- 'Head Cook', 'Assistant Cook'
    phone_number TEXT,
    aadhaar_number TEXT,
    bank_account_number TEXT,
    bank_ifsc TEXT,
    monthly_honorarium NUMERIC(10,2) DEFAULT 3500.00,
    medical_checkup_date DATE,
    training_status TEXT DEFAULT 'Completed',
    is_active BOOLEAN DEFAULT TRUE,
    photo_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. MDM Settings & Weekly Menu Configuration
CREATE TABLE IF NOT EXISTS public.mdm_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id TEXT UNIQUE,
    weekly_menu JSONB DEFAULT '{
        "Monday": {"dish": "ಅನ್ನ + ಸಾಂಬಾರ್ + ಹಾಲು", "type": "Rice & Sambar", "egg_day": true},
        "Tuesday": {"dish": "ಬಿಸಿಬೇಳೆಬಾತ್ + ಮೊಟ್ಟೆ / ಬಾಳೆಹಣ್ಣು", "type": "Bisibelebath", "egg_day": true},
        "Wednesday": {"dish": "ಅನ್ನ + ಕಾಳು ಸಾಂಬಾರ್ + ಹಾಲು", "type": "Rice & Veg Sambar", "egg_day": false},
        "Thursday": {"dish": "ವೆಜ್ ಪಲಾವ್ / ಚಿತ್ರಾನ್ನ + ಮೊಟ್ಟೆ / ಬಾಳೆಹಣ್ಣು", "type": "Pulao", "egg_day": true},
        "Friday": {"dish": "ಅನ್ನ + ಸೊಪ್ಪು ಸಾಂಬಾರ್ + ಹಾಲು", "type": "Rice & Sambar", "egg_day": false},
        "Saturday": {"dish": "ಅನ್ನ + ತಿಳಿಸಾರು + ಪಾಯಸ / ಸಿಹಿ", "type": "Rice & Rasam", "egg_day": false}
    }'::jsonb,
    norms JSONB DEFAULT '{
        "lp": {"rice_g": 100, "dal_g": 20, "oil_g": 5, "veg_g": 50, "cost_rs": 5.45, "calories": 450, "protein_g": 12},
        "up": {"rice_g": 150, "dal_g": 30, "oil_g": 7.5, "veg_g": 75, "cost_rs": 8.17, "calories": 700, "protein_g": 20}
    }'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS and create public policies
ALTER TABLE public.mdm_daily_register ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mdm_daily_summary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mdm_stock_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mdm_cooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mdm_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public all access on mdm_daily_register" ON public.mdm_daily_register FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public all access on mdm_daily_summary" ON public.mdm_daily_summary FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public all access on mdm_stock_entries" ON public.mdm_stock_entries FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public all access on mdm_cooks" ON public.mdm_cooks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public all access on mdm_settings" ON public.mdm_settings FOR ALL USING (true) WITH CHECK (true);
