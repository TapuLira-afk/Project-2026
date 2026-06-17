DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'status_task') THEN
        CREATE TYPE status_task AS ENUM ('To Do', 'In Progress', 'Done');
    END IF;
END
$$;

CREATE TABLE IF NOT EXISTS task (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    status status_task NOT NULL
);