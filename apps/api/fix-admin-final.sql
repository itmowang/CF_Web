-- 修复管理员密码（正确转义）
UPDATE users SET password='$2a$10$65PiBX4hz0beuOwRg5MMI.H6H5RvDAs1v1Z1wNrSalfqWNJ7be6Vq' WHERE email='admin@example.com';
