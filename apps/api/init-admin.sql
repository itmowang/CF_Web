-- Insert default admin user
-- Password: admin123 (hashed with bcrypt)
INSERT INTO users (username, email, password, role, created_at) 
VALUES (
  'admin', 
  'admin@example.com', 
  '$2a$10$65PiBX4hz0beuOwRg5MMI.H6H5RvDAs1v1Z1wNrSalfqWNJ7be6Vq',
  'admin',
  datetime('now')
);
