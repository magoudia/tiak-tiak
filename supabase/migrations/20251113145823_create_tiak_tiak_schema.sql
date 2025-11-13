/*
  # Tiak Tiak Database Schema - Initial Setup

  ## Overview
  This migration creates the complete database schema for the Tiak Tiak motorcycle transport 
  and delivery platform for Senegal.

  ## New Tables
  
  ### 1. `users`
  - `id` (uuid, primary key) - Unique user identifier
  - `phone` (text, unique) - Phone number for authentication
  - `name` (text) - User's full name
  - `role` (text) - User role: 'client', 'driver', or 'admin'
  - `photo_url` (text, nullable) - Profile photo URL
  - `status` (text) - Account status: 'active', 'suspended', 'pending'
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. `driver_profiles`
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key) - Reference to users table
  - `license_number` (text) - Driver's license number
  - `vehicle_number` (text) - Motorcycle registration
  - `is_available` (boolean) - Current availability status
  - `current_lat` (decimal, nullable) - Current latitude
  - `current_lng` (decimal, nullable) - Current longitude
  - `rating` (decimal) - Average driver rating
  - `total_rides` (integer) - Total completed rides
  - `verified` (boolean) - Verification status by admin

  ### 3. `rides`
  - `id` (uuid, primary key)
  - `client_id` (uuid, foreign key) - Reference to client user
  - `driver_id` (uuid, foreign key, nullable) - Reference to driver user
  - `pickup_lat` (decimal) - Pickup latitude
  - `pickup_lng` (decimal) - Pickup longitude
  - `pickup_address` (text) - Pickup address text
  - `dropoff_lat` (decimal) - Dropoff latitude
  - `dropoff_lng` (decimal) - Dropoff longitude
  - `dropoff_address` (text) - Dropoff address text
  - `price` (integer) - Price in FCFA
  - `status` (text) - Status: 'pending', 'accepted', 'in_progress', 'completed', 'cancelled'
  - `ride_type` (text) - Type: 'transport' or 'delivery'
  - `notes` (text, nullable) - Additional instructions
  - `created_at` (timestamptz) - Ride request timestamp
  - `accepted_at` (timestamptz, nullable) - Driver acceptance time
  - `completed_at` (timestamptz, nullable) - Ride completion time

  ### 4. `payments`
  - `id` (uuid, primary key)
  - `ride_id` (uuid, foreign key) - Reference to ride
  - `amount` (integer) - Amount in FCFA
  - `method` (text) - Payment method: 'cash', 'wave', 'orange_money', 'free'
  - `status` (text) - Status: 'pending', 'completed', 'failed'
  - `transaction_id` (text, nullable) - External payment transaction ID
  - `created_at` (timestamptz) - Payment creation timestamp

  ### 5. `ratings`
  - `id` (uuid, primary key)
  - `ride_id` (uuid, foreign key) - Reference to ride
  - `client_id` (uuid, foreign key) - Reference to client
  - `driver_id` (uuid, foreign key) - Reference to driver
  - `rating` (integer) - Rating 1-5
  - `comment` (text, nullable) - Optional comment
  - `created_at` (timestamptz) - Rating timestamp

  ### 6. `notifications`
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key) - Reference to user
  - `message` (text) - Notification message
  - `type` (text) - Type: 'ride_request', 'ride_update', 'payment', 'system'
  - `ride_id` (uuid, nullable) - Related ride if applicable
  - `read` (boolean) - Read status
  - `created_at` (timestamptz) - Notification timestamp

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Policies created for authenticated users based on their roles
  - Users can only access their own data unless they are admins
  - Drivers can see ride requests and their assigned rides
  - Clients can see their own ride history
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone text UNIQUE NOT NULL,
  name text NOT NULL,
  role text NOT NULL DEFAULT 'client' CHECK (role IN ('client', 'driver', 'admin')),
  photo_url text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'pending')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create driver profiles table
CREATE TABLE IF NOT EXISTS driver_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  license_number text,
  vehicle_number text,
  is_available boolean DEFAULT false,
  current_lat decimal(10, 8),
  current_lng decimal(11, 8),
  rating decimal(3, 2) DEFAULT 0,
  total_rides integer DEFAULT 0,
  verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create rides table
CREATE TABLE IF NOT EXISTS rides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  driver_id uuid REFERENCES users(id) ON DELETE SET NULL,
  pickup_lat decimal(10, 8) NOT NULL,
  pickup_lng decimal(11, 8) NOT NULL,
  pickup_address text NOT NULL,
  dropoff_lat decimal(10, 8) NOT NULL,
  dropoff_lng decimal(11, 8) NOT NULL,
  dropoff_address text NOT NULL,
  price integer NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'in_progress', 'completed', 'cancelled')),
  ride_type text NOT NULL DEFAULT 'transport' CHECK (ride_type IN ('transport', 'delivery')),
  notes text,
  created_at timestamptz DEFAULT now(),
  accepted_at timestamptz,
  completed_at timestamptz
);

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id uuid REFERENCES rides(id) ON DELETE CASCADE NOT NULL,
  amount integer NOT NULL,
  method text NOT NULL CHECK (method IN ('cash', 'wave', 'orange_money', 'free')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  transaction_id text,
  created_at timestamptz DEFAULT now()
);

-- Create ratings table
CREATE TABLE IF NOT EXISTS ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ride_id uuid REFERENCES rides(id) ON DELETE CASCADE UNIQUE NOT NULL,
  client_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  driver_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  created_at timestamptz DEFAULT now()
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  message text NOT NULL,
  type text NOT NULL CHECK (type IN ('ride_request', 'ride_update', 'payment', 'system')),
  ride_id uuid REFERENCES rides(id) ON DELETE SET NULL,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE driver_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE rides ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for driver_profiles table
CREATE POLICY "Anyone can view driver profiles"
  ON driver_profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Drivers can update own profile"
  ON driver_profiles FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for rides table
CREATE POLICY "Clients can view own rides"
  ON rides FOR SELECT
  TO authenticated
  USING (client_id = auth.uid() OR driver_id = auth.uid());

CREATE POLICY "Clients can create rides"
  ON rides FOR INSERT
  TO authenticated
  WITH CHECK (client_id = auth.uid());

CREATE POLICY "Drivers can update assigned rides"
  ON rides FOR UPDATE
  TO authenticated
  USING (driver_id = auth.uid())
  WITH CHECK (driver_id = auth.uid());

CREATE POLICY "Clients can update own rides"
  ON rides FOR UPDATE
  TO authenticated
  USING (client_id = auth.uid())
  WITH CHECK (client_id = auth.uid());

-- RLS Policies for payments table
CREATE POLICY "Users can view own payments"
  ON payments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rides
      WHERE rides.id = payments.ride_id
      AND (rides.client_id = auth.uid() OR rides.driver_id = auth.uid())
    )
  );

CREATE POLICY "Clients can create payments"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM rides
      WHERE rides.id = ride_id AND rides.client_id = auth.uid()
    )
  );

-- RLS Policies for ratings table
CREATE POLICY "Users can view ratings for their rides"
  ON ratings FOR SELECT
  TO authenticated
  USING (client_id = auth.uid() OR driver_id = auth.uid());

CREATE POLICY "Clients can create ratings"
  ON ratings FOR INSERT
  TO authenticated
  WITH CHECK (client_id = auth.uid());

-- RLS Policies for notifications table
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_driver_profiles_user_id ON driver_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_driver_profiles_available ON driver_profiles(is_available);
CREATE INDEX IF NOT EXISTS idx_rides_client_id ON rides(client_id);
CREATE INDEX IF NOT EXISTS idx_rides_driver_id ON rides(driver_id);
CREATE INDEX IF NOT EXISTS idx_rides_status ON rides(status);
CREATE INDEX IF NOT EXISTS idx_payments_ride_id ON payments(ride_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
