-- V4__Remove_Demo_Admin.sql
-- Removes the seeded demo ADMIN account created by V2__Seed_Demo_Users.sql.
-- The single low-privilege demo USER account (aspirant@upsc.gov.in) is kept for
-- local development only and is labeled as a demo account in README.md.
--
-- Foreign-key safety: all tables referencing users(id) in V1 use ON DELETE CASCADE
-- (bookmarks, reading_history, search_history, user_preferences, refresh_tokens)
-- or ON DELETE SET NULL (documents.uploaded_by). Dependent rows are still cleaned
-- explicitly so this migration cannot fail even on schemas with altered constraints.

DELETE FROM refresh_tokens
WHERE user_id IN (SELECT id FROM users WHERE email = 'admin@upsc.gov.in' AND role = 'ADMIN');

DELETE FROM bookmarks
WHERE user_id IN (SELECT id FROM users WHERE email = 'admin@upsc.gov.in' AND role = 'ADMIN');

DELETE FROM reading_history
WHERE user_id IN (SELECT id FROM users WHERE email = 'admin@upsc.gov.in' AND role = 'ADMIN');

DELETE FROM search_history
WHERE user_id IN (SELECT id FROM users WHERE email = 'admin@upsc.gov.in' AND role = 'ADMIN');

DELETE FROM user_preferences
WHERE user_id IN (SELECT id FROM users WHERE email = 'admin@upsc.gov.in' AND role = 'ADMIN');

UPDATE documents
SET uploaded_by = NULL
WHERE uploaded_by IN (SELECT id FROM users WHERE email = 'admin@upsc.gov.in' AND role = 'ADMIN');

DELETE FROM users
WHERE email = 'admin@upsc.gov.in' AND role = 'ADMIN';
