-- 2026-04-20
-- Promote requested accounts to admin role.
-- Targets: spriyaharsh@gmail.com, harshu4321

BEGIN;

WITH target_values(value) AS (
  VALUES
    ('spriyaharsh@gmail.com'),
    ('harshu4321')
),
target_users AS (
  SELECT u.id
  FROM auth.users u
  JOIN target_values tv
    ON lower(u.email) = lower(tv.value)
    OR lower(coalesce(u.raw_user_meta_data->>'username', '')) = lower(tv.value)
)
INSERT INTO public.profiles (id, role)
SELECT tu.id, 'admin'
FROM target_users tu
ON CONFLICT (id)
DO UPDATE SET role = EXCLUDED.role;

COMMIT;

-- Optional verification query:
-- SELECT u.email,
--        u.raw_user_meta_data->>'username' AS username,
--        p.role
-- FROM auth.users u
-- LEFT JOIN public.profiles p ON p.id = u.id
-- WHERE lower(u.email) IN ('spriyaharsh@gmail.com', 'harshu4321')
--    OR lower(coalesce(u.raw_user_meta_data->>'username', '')) IN ('spriyaharsh@gmail.com', 'harshu4321');
