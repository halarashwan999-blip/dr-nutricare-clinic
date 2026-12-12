-- The patient page records four more measurements, and the food log is now written in
-- her own words, so its numbers become optional.
ALTER TABLE app.users ADD COLUMN IF NOT EXISTS neck_cm integer;
ALTER TABLE app.users ADD COLUMN IF NOT EXISTS hip_cm integer;
ALTER TABLE app.users ADD COLUMN IF NOT EXISTS activity_level text;
ALTER TABLE app.users ADD COLUMN IF NOT EXISTS goal text;

ALTER TABLE app.meal_logs ALTER COLUMN calories DROP NOT NULL;
ALTER TABLE app.meal_logs ALTER COLUMN protein DROP NOT NULL;
ALTER TABLE app.meal_logs ALTER COLUMN carbs DROP NOT NULL;
ALTER TABLE app.meal_logs ALTER COLUMN fat DROP NOT NULL;
