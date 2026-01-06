/*
  # Company Kaatha Book - Database Schema

  ## Overview
  This migration creates the complete database schema for the Company Kaatha Book application,
  a digital ledger system for small businesses to track income, expenses, and financial records.

  ## New Tables
  
  ### 1. categories
  Stores custom transaction categories defined by users
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid, foreign key) - Owner of the category
  - `name` (text) - Category name (e.g., Rent, Salary, Sales)
  - `type` (text) - Category type: 'income' or 'expense'
  - `color` (text) - Hex color code for UI visualization
  - `created_at` (timestamptz) - Creation timestamp
  
  ### 2. records
  Stores all financial transactions and ledger entries
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid, foreign key) - Owner of the record
  - `date` (date) - Transaction date
  - `type` (text) - Transaction type: 'income', 'expense', 'credit', 'debit'
  - `category_id` (uuid, foreign key) - Link to categories table
  - `amount` (decimal) - Transaction amount
  - `description` (text) - Transaction description/notes
  - `payment_mode` (text) - Payment method: 'cash', 'card', 'upi', 'bank_transfer', 'cheque'
  - `attachment_url` (text, optional) - URL to uploaded bill/invoice
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  - RLS enabled on all tables
  - Users can only access their own data
  - Policies for SELECT, INSERT, UPDATE, DELETE operations
  
  ## Indexes
  - Index on user_id for fast queries
  - Index on date for date-range filtering
  - Index on category_id for category-wise reports
*/

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('income', 'expense')),
  color text DEFAULT '#3B82F6',
  created_at timestamptz DEFAULT now()
);

-- Create records table
CREATE TABLE IF NOT EXISTS records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date date NOT NULL DEFAULT CURRENT_DATE,
  type text NOT NULL CHECK (type IN ('income', 'expense', 'credit', 'debit')),
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  amount decimal(15, 2) NOT NULL CHECK (amount > 0),
  description text NOT NULL,
  payment_mode text NOT NULL CHECK (payment_mode IN ('cash', 'card', 'upi', 'bank_transfer', 'cheque')),
  attachment_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_categories_user_id ON categories(user_id);
CREATE INDEX IF NOT EXISTS idx_records_user_id ON records(user_id);
CREATE INDEX IF NOT EXISTS idx_records_date ON records(date);
CREATE INDEX IF NOT EXISTS idx_records_category_id ON records(category_id);
CREATE INDEX IF NOT EXISTS idx_records_type ON records(type);

-- Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE records ENABLE ROW LEVEL SECURITY;

-- Categories policies
CREATE POLICY "Users can view own categories"
  ON categories FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own categories"
  ON categories FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own categories"
  ON categories FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own categories"
  ON categories FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Records policies
CREATE POLICY "Users can view own records"
  ON records FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own records"
  ON records FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own records"
  ON records FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own records"
  ON records FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add trigger to records table
CREATE TRIGGER update_records_updated_at
  BEFORE UPDATE ON records
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();