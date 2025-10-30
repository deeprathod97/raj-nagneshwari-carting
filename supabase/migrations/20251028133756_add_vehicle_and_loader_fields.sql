/*
  # Add Vehicle Number and Loader Company Fields

  ## Overview
  Adding vehicle number and loader/transport company name fields to cart_entries table
  to track which vehicle and company transported the materials.

  ## Changes
  
  ### Modified Tables
  - `cart_entries`
    - Added `vehicle_number` (text) - Vehicle registration number
    - Added `loader_company` (text) - Name of loading/transport company
  
  ## Notes
  - These fields help track logistics and transportation details
  - Vehicle number format can be flexible (e.g., GJ-01-AA-1234)
  - Loader company tracks who loaded/transported the materials
*/

-- Add new columns to cart_entries table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cart_entries' AND column_name = 'vehicle_number'
  ) THEN
    ALTER TABLE cart_entries ADD COLUMN vehicle_number text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'cart_entries' AND column_name = 'loader_company'
  ) THEN
    ALTER TABLE cart_entries ADD COLUMN loader_company text;
  END IF;
END $$;