/*
  # Jay Nagneshwari Carting Management System Schema

  ## Overview
  Complete database schema for carting/transportation management system with party management,
  cart entries, billing, and payment tracking.

  ## New Tables

  ### 1. parties
  - `id` (uuid, primary key) - Unique party identifier
  - `name` (text) - Party name
  - `mobile` (text) - Mobile number
  - `address` (text) - Party address
  - `created_at` (timestamptz) - Record creation timestamp

  ### 2. cart_entries
  - `id` (uuid, primary key) - Unique cart entry identifier
  - `party_id` (uuid, foreign key) - Reference to parties table
  - `load_material` (text) - Material being loaded
  - `bharel_wagon_kg` (numeric) - Loaded wagon weight in kg
  - `kali_wagon_kg` (numeric) - Empty wagon weight in kg
  - `net_ton` (numeric) - Calculated net weight in tons
  - `total_kilometer` (numeric) - Total distance traveled
  - `rate_per_km` (numeric) - Rate per kilometer
  - `rate_per_ton` (numeric) - Rate per ton
  - `total_amount` (numeric) - Calculated total amount
  - `entry_date` (date) - Entry date
  - `created_at` (timestamptz) - Record creation timestamp

  ### 3. payments
  - `id` (uuid, primary key) - Unique payment identifier
  - `party_id` (uuid, foreign key) - Reference to parties table
  - `cart_entry_id` (uuid, foreign key, nullable) - Reference to specific cart entry
  - `amount` (numeric) - Payment amount
  - `payment_date` (date) - Payment date
  - `payment_mode` (text) - Payment method (Cash/Online/Cheque)
  - `remarks` (text, nullable) - Additional notes
  - `created_at` (timestamptz) - Record creation timestamp

  ## Security
  - Enable RLS on all tables
  - Add policies for public access (as this is a single-user business application)

  ## Notes
  - Net ton is calculated as: (bharel_wagon_kg - kali_wagon_kg) / 1000
  - Total amount can be calculated based on rate_per_km * total_kilometer + rate_per_ton * net_ton
  - All monetary values stored with precision for accurate calculations
*/

-- Create parties table
CREATE TABLE IF NOT EXISTS parties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  mobile text NOT NULL,
  address text,
  created_at timestamptz DEFAULT now()
);

-- Create cart_entries table
CREATE TABLE IF NOT EXISTS cart_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  party_id uuid NOT NULL REFERENCES parties(id) ON DELETE CASCADE,
  load_material text NOT NULL,
  bharel_wagon_kg numeric(10,2) NOT NULL DEFAULT 0,
  kali_wagon_kg numeric(10,2) NOT NULL DEFAULT 0,
  net_ton numeric(10,3) NOT NULL DEFAULT 0,
  total_kilometer numeric(10,2) NOT NULL DEFAULT 0,
  rate_per_km numeric(10,2) NOT NULL DEFAULT 0,
  rate_per_ton numeric(10,2) NOT NULL DEFAULT 0,
  total_amount numeric(10,2) NOT NULL DEFAULT 0,
  entry_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  party_id uuid NOT NULL REFERENCES parties(id) ON DELETE CASCADE,
  cart_entry_id uuid REFERENCES cart_entries(id) ON DELETE SET NULL,
  amount numeric(10,2) NOT NULL,
  payment_date date NOT NULL DEFAULT CURRENT_DATE,
  payment_mode text NOT NULL DEFAULT 'Cash',
  remarks text,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE parties ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (single-user business application)
CREATE POLICY "Allow public read access to parties"
  ON parties FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert to parties"
  ON parties FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public update to parties"
  ON parties FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from parties"
  ON parties FOR DELETE
  TO anon
  USING (true);

CREATE POLICY "Allow public read access to cart_entries"
  ON cart_entries FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert to cart_entries"
  ON cart_entries FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public update to cart_entries"
  ON cart_entries FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from cart_entries"
  ON cart_entries FOR DELETE
  TO anon
  USING (true);

CREATE POLICY "Allow public read access to payments"
  ON payments FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert to payments"
  ON payments FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public update to payments"
  ON payments FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public delete from payments"
  ON payments FOR DELETE
  TO anon
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_cart_entries_party_id ON cart_entries(party_id);
CREATE INDEX IF NOT EXISTS idx_cart_entries_entry_date ON cart_entries(entry_date);
CREATE INDEX IF NOT EXISTS idx_payments_party_id ON payments(party_id);
CREATE INDEX IF NOT EXISTS idx_payments_payment_date ON payments(payment_date);