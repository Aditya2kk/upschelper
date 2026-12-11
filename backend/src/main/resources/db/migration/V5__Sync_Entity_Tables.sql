-- V5__Sync_Entity_Tables.sql
-- Ensures fresh PostgreSQL databases match all JPA @Entity definitions under
-- spring.jpa.hibernate.ddl-auto=validate. Every statement is idempotent so
-- existing databases created before this migration upgrade cleanly.

ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_ip VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS user_agent VARCHAR(500);

CREATE TABLE IF NOT EXISTS feedback (
    id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    type         VARCHAR(50)  NOT NULL DEFAULT 'BUG',
    severity     VARCHAR(20)  DEFAULT 'MEDIUM',
    title        VARCHAR(200) NOT NULL,
    description  TEXT         NOT NULL,
    user_name    VARCHAR(100),
    user_email   VARCHAR(100),
    browser_info VARCHAR(500),
    page_url     VARCHAR(500),
    status       VARCHAR(30)  NOT NULL DEFAULT 'OPEN',
    created_at   TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_feedback_created_at ON feedback(created_at DESC);

CREATE TABLE IF NOT EXISTS telegram_channel_sources (
    id                    BIGSERIAL    PRIMARY KEY,
    name                  VARCHAR(200) NOT NULL,
    channel_url           VARCHAR(300) NOT NULL,
    username              VARCHAR(100) NOT NULL,
    active                BOOLEAN      NOT NULL DEFAULT TRUE,
    poll_interval_minutes INTEGER      NOT NULL DEFAULT 20,
    newspaper_focus       VARCHAR(200),
    created_at            TIMESTAMP    NOT NULL DEFAULT NOW(),
    last_fetched_at       TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_telegram_channel_username ON telegram_channel_sources(username);

CREATE TABLE IF NOT EXISTS user_login_audits (
    id              BIGSERIAL    PRIMARY KEY,
    user_id         UUID         NOT NULL,
    user_name       VARCHAR(150) NOT NULL,
    user_email      VARCHAR(150) NOT NULL,
    user_role       VARCHAR(50)  NOT NULL,
    ip_address      VARCHAR(100),
    user_agent      VARCHAR(500),
    device_type     VARCHAR(50),
    status          VARCHAR(50)  DEFAULT 'SUCCESS',
    login_timestamp TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_login_audits_timestamp ON user_login_audits(login_timestamp DESC);
