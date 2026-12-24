<?php
/**
 * RUNA Cyber Club — Конфигурация админ-панели
 * ВАЖНО: сразу после загрузки на хостинг смените пароль!
 */
return [
    'password_hash' => password_hash('runa2026', PASSWORD_DEFAULT), // Замените 'runa2026' на свой надёжный пароль
    'site_root' => dirname(__DIR__),
    'data_file' => dirname(__DIR__) . '/data/site.json',
    'images_dir' => dirname(__DIR__) . '/assets/images',
    'allowed_ext' => ['jpg', 'jpeg', 'png', 'webp'],
    'max_upload_mb' => 10,
];
