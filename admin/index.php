<?php
session_start();
$config = require __DIR__ . '/config.php';
$dataFile = $config['data_file'];
$imagesDir = $config['images_dir'];

$message = '';
$error = '';

// Logout
if (isset($_GET['logout'])) {
    session_destroy();
    header('Location: index.php');
    exit;
}

// Login
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'login') {
    $pass = $_POST['password'] ?? '';
    if (password_verify($pass, $config['password_hash'])) {
        $_SESSION['runa_admin'] = true;
        header('Location: index.php');
        exit;
    } else {
        $error = 'Неверный пароль.';
    }
}

$isAuth = !empty($_SESSION['runa_admin']);

// Actions when authenticated
if ($isAuth && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';

    if ($action === 'save_json') {
        $raw = $_POST['json_data'] ?? '';
        $decoded = json_decode($raw, true);
        if ($decoded === null && json_last_error() !== JSON_ERROR_NONE) {
            $error = 'Ошибка JSON: ' . json_last_error_msg();
        } else {
            file_put_contents($dataFile, json_encode($decoded, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
            $message = 'Данные успешно сохранены в data/site.json.';
        }
    }

    if ($action === 'upload_photo' && !empty($_FILES['photo']['name'])) {
        $prefix = ($_POST['album'] ?? 'v') === 's' ? 's' : 'v';
        $slot = max(1, min(30, (int)($_POST['slot'] ?? 1)));
        $file = $_FILES['photo'];
        $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        if (!in_array($ext, $config['allowed_ext'], true)) {
            $error = 'Разрешены только файлы: ' . implode(', ', $config['allowed_ext']);
        } elseif ($file['size'] > $config['max_upload_mb'] * 1024 * 1024) {
            $error = 'Файл слишком большой (макс. ' . $config['max_upload_mb'] . ' МБ).';
        } else {
            $target = $imagesDir . '/' . $prefix . '_' . $slot . '.jpeg';
            if (move_uploaded_file($file['tmp_name'], $target)) {
                $message = "Фото загружено как assets/images/{$prefix}_{$slot}.jpeg";
            } else {
                $error = 'Не удалось сохранить файл. Проверьте права на папку assets/images/.';
            }
        }
    }

    if ($action === 'delete_photo' && !empty($_POST['filename'])) {
        $fname = basename($_POST['filename']);
        $target = $imagesDir . '/' . $fname;
        if (preg_match('/^[vs]_\d+\.(jpe?g|png|webp)$/i', $fname) && is_file($target)) {
            unlink($target);
            $message = "Файл {$fname} удалён.";
        } else {
            $error = 'Недопустимое имя файла.';
        }
    }
}

$currentJson = is_file($dataFile) ? file_get_contents($dataFile) : '{}';
$galleryFiles = [];
if (is_dir($imagesDir)) {
    foreach (scandir($imagesDir) as $f) {
        if (preg_match('/^[vs]_\d+\.(jpe?g|png|webp)$/i', $f)) {
            $galleryFiles[] = $f;
        }
    }
    sort($galleryFiles, SORT_NATURAL);
}
?>
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>RUNA — Админ-панель</title>
  <style>
    :root { --bg:#0c0c0d; --card:#141315; --border:rgba(182,152,146,0.25); --text:#f2eceb; --muted:rgba(226,214,211,0.68); --accent:#e0c3bc; --ok:#8fe8be; --err:#ff7b89; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--text); line-height:1.5; padding:24px; }
    .wrap { max-width:980px; margin:0 auto; }
    .top { display:flex; justify-content:space-between; align-items:center; gap:16px; margin-bottom:24px; padding-bottom:16px; border-bottom:1px solid var(--border); }
    .card { background:var(--card); border:1px solid var(--border); border-radius:16px; padding:22px; margin-bottom:20px; }
    h1, h2 { margin:0 0 12px; }
    h1 { font-size:1.4rem; color:var(--accent); }
    h2 { font-size:1.1rem; }
    .msg { padding:12px 16px; border-radius:10px; margin-bottom:16px; font-size:0.92rem; }
    .msg.ok { background:rgba(143,232,190,0.12); border:1px solid rgba(143,232,190,0.4); color:var(--ok); }
    .msg.err { background:rgba(255,123,137,0.12); border:1px solid rgba(255,123,137,0.4); color:var(--err); }
    input, select, textarea, button { font:inherit; color:var(--text); }
    input[type=password], input[type=number], input[type=file], select, textarea { width:100%; padding:10px 12px; border-radius:10px; border:1px solid var(--border); background:#0c0c0d; }
    textarea { min-height:280px; font-family:ui-monospace,monospace; font-size:0.86rem; }
    .btn { display:inline-block; padding:10px 18px; border-radius:999px; border:1px solid var(--border); background:linear-gradient(135deg,#f3e4e0,#c8a49c); color:#131010; font-weight:600; cursor:pointer; text-decoration:none; }
    .btn-ghost { background:transparent; color:var(--text); }
    .row { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:12px; align-items:end; }
    .grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:12px; margin-top:16px; }
    .thumb { border:1px solid var(--border); border-radius:10px; overflow:hidden; background:#0c0c0d; }
    .thumb img { width:100%; height:100px; object-fit:cover; display:block; }
    .thumb-foot { display:flex; justify-content:space-between; align-items:center; padding:6px 8px; font-size:0.8rem; color:var(--muted); }
    .del { background:none; border:none; color:var(--err); cursor:pointer; font-size:0.82rem; padding:2px 4px; }
    label { display:block; font-size:0.82rem; color:var(--muted); margin-bottom:6px; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="top">
      <h1>RUNA — Админ-панель</h1>
      <div>
        <a class="btn btn-ghost" href="../index.html" target="_blank">Открыть сайт</a>
        <?php if ($isAuth): ?>
          <a class="btn btn-ghost" href="?logout=1">Выйти</a>
        <?php endif; ?>
      </div>
    </div>

    <?php if ($message): ?><div class="msg ok"><?= htmlspecialchars($message) ?></div><?php endif; ?>
    <?php if ($error): ?><div class="msg err"><?= htmlspecialchars($error) ?></div><?php endif; ?>

    <?php if (!$isAuth): ?>
      <div class="card" style="max-width:420px;margin:60px auto;">
        <h2>Вход в панель управления</h2>
        <form method="post">
          <input type="hidden" name="action" value="login" />
          <label for="password">Пароль администратора</label>
          <input type="password" id="password" name="password" required autofocus />
          <div style="margin-top:14px;">
            <button type="submit" class="btn">Войти</button>
          </div>
        </form>
      </div>
    <?php else: ?>
      <div class="card">
        <h2>1. Загрузка и замена фотографий галереи</h2>
        <form method="post" enctype="multipart/form-data">
          <input type="hidden" name="action" value="upload_photo" />
          <div class="row">
            <div>
              <label for="album">Филиал (альбом)</label>
              <select id="album" name="album">
                <option value="v">Ворошиловский (v_)</option>
                <option value="s">Станиславского (s_)</option>
              </select>
            </div>
            <div>
              <label for="slot">Номер слота (1–10)</label>
              <input type="number" id="slot" name="slot" min="1" max="30" value="1" />
            </div>
            <div>
              <label for="photo">Файл (JPG, PNG, WEBP)</label>
              <input type="file" id="photo" name="photo" accept="image/*" required />
            </div>
            <div>
              <button type="submit" class="btn">Загрузить фото</button>
            </div>
          </div>
        </form>

        <div class="grid">
          <?php foreach ($galleryFiles as $f): ?>
            <div class="thumb">
              <img src="../assets/images/<?= htmlspecialchars($f) ?>?t=<?= filemtime($imagesDir . '/' . $f) ?>" alt="<?= htmlspecialchars($f) ?>" />
              <div class="thumb-foot">
                <span><?= htmlspecialchars($f) ?></span>
                <form method="post" onsubmit="return confirm('Удалить <?= htmlspecialchars($f) ?>?');">
                  <input type="hidden" name="action" value="delete_photo" />
                  <input type="hidden" name="filename" value="<?= htmlspecialchars($f) ?>" />
                  <button type="submit" class="del">Удалить</button>
                </form>
              </div>
            </div>
          <?php endforeach; ?>
        </div>
      </div>

      <div class="card">
        <h2>2. Данные сайта (data/site.json)</h2>
        <form method="post">
          <input type="hidden" name="action" value="save_json" />
          <textarea name="json_data"><?= htmlspecialchars($currentJson) ?></textarea>
          <div style="margin-top:12px;">
            <button type="submit" class="btn">Сохранить JSON</button>
          </div>
        </form>
      </div>
    <?php endif; ?>
  </div>
</body>
</html>
