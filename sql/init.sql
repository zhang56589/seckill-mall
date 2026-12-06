-- 秒杀商城建表 + 演示商品
-- Docker 首次启动会自动执行本文件
-- 演示账号 admin / demo 由后端首次启动时写入（密码均为 123456）

CREATE DATABASE IF NOT EXISTS seckill DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE seckill;

CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL COMMENT 'bcrypt 哈希',
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  cover VARCHAR(255) DEFAULT '',
  original_price DECIMAL(10,2) NOT NULL,
  seckill_price DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL DEFAULT 0 COMMENT '库存；秒杀时以 Redis 预扣为准，成功后回写',
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 同一用户同一商品只能下一单（限购 1 件）
CREATE TABLE IF NOT EXISTS orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  status ENUM('paid', 'cancelled') NOT NULL DEFAULT 'paid',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_user_product (user_id, product_id),
  KEY idx_user_id (user_id),
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_orders_product FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

-- 演示商品：未开始 / 进行中 / 已结束（相对当前时间）
INSERT INTO products (name, cover, original_price, seckill_price, stock, start_time, end_time) VALUES
('机械键盘 87 键', 'https://picsum.photos/seed/kb/400/280', 399.00, 99.00, 20,
  DATE_ADD(NOW(), INTERVAL 5 MINUTE), DATE_ADD(NOW(), INTERVAL 2 HOUR)),
('无线降噪耳机', 'https://picsum.photos/seed/hp/400/280', 899.00, 199.00, 10,
  DATE_SUB(NOW(), INTERVAL 10 MINUTE), DATE_ADD(NOW(), INTERVAL 1 HOUR)),
('智能手表', 'https://picsum.photos/seed/watch/400/280', 1299.00, 399.00, 5,
  DATE_SUB(NOW(), INTERVAL 2 HOUR), DATE_SUB(NOW(), INTERVAL 30 MINUTE));
