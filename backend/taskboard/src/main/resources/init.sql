DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'status_task') THEN
        CREATE TYPE status_task AS ENUM ('TODO', 'IN_PROGRESS', 'DONE');
    END IF;
END
$$;

CREATE TABLE IF NOT EXISTS task (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    status status_task NOT NULL,
    version BIGINT,
    position INTEGER,
    deleted BOOLEAN NOT NULL DEFAULT FALSE,
    due_date DATE
);

-- Migración idempotente para bases de datos ya existentes
ALTER TABLE task ADD COLUMN IF NOT EXISTS position INTEGER;
ALTER TABLE task ADD COLUMN IF NOT EXISTS deleted BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE tag (
    id BIGSERIAL PRIMARY KEY,
    -- sonar.issue.ignore.start plsql:VarcharUsageCheck
    -- sonar.issue.ignore.reason El proyecto usa PostgreSQL (no Oracle): VARCHAR2 no es válido en PostgreSQL.
    name VARCHAR(100) NOT NULL UNIQUE
    -- sonar.issue.ignore.stop
);

CREATE TABLE task_tag (
    task_id BIGINT NOT NULL,
    tag_id BIGINT NOT NULL,
    PRIMARY KEY (task_id, tag_id),
    FOREIGN KEY (task_id) REFERENCES task(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tag(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS history (
    id BIGSERIAL PRIMARY KEY,
    task_id BIGINT NOT NULL, 
    action TEXT NOT NULL,
    action_date TIMESTAMPTZ DEFAULT NOW(), 
    values JSONB,
    FOREIGN KEY (task_id) REFERENCES task(id) ON DELETE CASCADE
);

CREATE INDEX idx_history_task_id ON history(task_id);