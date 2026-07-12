    UPDATE auth.users
    SET raw_app_meta_data = jsonb_set(
        COALESCE(raw_app_meta_data, '{}'::jsonb),
        '{is_admin}',
        'true'::jsonb,
        true
    )
    WHERE email = 'sarkarjoy230@gmail.com';
    ```