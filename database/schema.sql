-- ============================================================
-- Meventory - Database Schema untuk Supabase
-- Jalankan SQL ini di: Supabase Dashboard → SQL Editor
-- ============================================================

-- -----------------------------------------------
-- 1. Tabel Products
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  unit_price NUMERIC(12, 2) NOT NULL DEFAULT 0,
  supplier_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- -----------------------------------------------
-- 2. Tabel Transactions
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('masuk', 'keluar')),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  notes TEXT,
  date TIMESTAMPTZ DEFAULT NOW()
);

-- -----------------------------------------------
-- 3. Row Level Security (RLS)
-- -----------------------------------------------
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Semua user yang login bisa READ
CREATE POLICY "Allow read for authenticated users" ON products
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow read for authenticated users" ON transactions
  FOR SELECT TO authenticated USING (true);

-- Hanya user dengan role 'admin' yang bisa INSERT, UPDATE, DELETE
-- Cara set role: di Supabase, pergi ke Authentication → Users → pilih user → Edit → Add metadata: {"role": "admin"}

CREATE POLICY "Allow insert for admins" ON products
  FOR INSERT TO authenticated
  WITH CHECK (auth.jwt() -> 'user_metadata' ->> 'role' = 'admin');

CREATE POLICY "Allow update for admins" ON products
  FOR UPDATE TO authenticated
  USING (auth.jwt() -> 'user_metadata' ->> 'role' = 'admin');

CREATE POLICY "Allow delete for admins" ON products
  FOR DELETE TO authenticated
  USING (auth.jwt() -> 'user_metadata' ->> 'role' = 'admin');

CREATE POLICY "Allow insert for admins" ON transactions
  FOR INSERT TO authenticated
  WITH CHECK (auth.jwt() -> 'user_metadata' ->> 'role' = 'admin');

-- -----------------------------------------------
-- 4. Function: Auto Update Stock via Trigger
-- -----------------------------------------------
CREATE OR REPLACE FUNCTION update_stock_on_transaction()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.type = 'masuk' THEN
    UPDATE products
    SET stock_quantity = stock_quantity + NEW.quantity
    WHERE id = NEW.product_id;
  ELSIF NEW.type = 'keluar' THEN
    -- Cek apakah stok cukup
    IF (SELECT stock_quantity FROM products WHERE id = NEW.product_id) < NEW.quantity THEN
      RAISE EXCEPTION 'Stok tidak mencukupi untuk transaksi keluar';
    END IF;
    UPDATE products
    SET stock_quantity = stock_quantity - NEW.quantity
    WHERE id = NEW.product_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_stock
  AFTER INSERT ON transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_stock_on_transaction();

-- -----------------------------------------------
-- 5. Sample Data
-- -----------------------------------------------
INSERT INTO products (name, category, stock_quantity, unit_price, supplier_id) VALUES
  ('Laptop ASUS VivoBook', 'Elektronik', 15, 8500000, 'SUP-001'),
  ('Mouse Logitech M280', 'Aksesoris', 42, 250000, 'SUP-001'),
  ('Keyboard Mechanical', 'Aksesoris', 8, 750000, 'SUP-002'),
  ('Monitor LG 24 Inch', 'Elektronik', 3, 3200000, 'SUP-001'),
  ('USB Hub 7 Port', 'Aksesoris', 2, 150000, 'SUP-003'),
  ('Headset Sony WH-1000', 'Audio', 20, 3500000, 'SUP-002'),
  ('Webcam Logitech C920', 'Elektronik', 1, 1200000, 'SUP-003'),
  ('SSD Samsung 1TB', 'Storage', 25, 1800000, 'SUP-001'),
  ('RAM Corsair 16GB', 'Storage', 18, 950000, 'SUP-002'),
  ('Printer Canon PIXMA', 'Printer', 4, 2100000, 'SUP-003');

-- Sample transactions (stok akan terupdate otomatis via trigger)
-- Note: Pastikan produk sudah ada sebelum insert transactions
-- INSERT INTO transactions (product_id, type, quantity, notes)
-- SELECT id, 'masuk', 10, 'Restock awal bulan'
-- FROM products WHERE name = 'Laptop ASUS VivoBook';
