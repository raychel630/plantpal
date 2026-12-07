<?php
if (!function_exists('e')) {
    function e($value) {
        return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
    }
}

$pageKey = $pageKey ?? 'dashboard';
$pageTitle = $pageTitle ?? 'PlantPal';
$pageName = $pageName ?? 'Overview';
$searchId = $searchId ?? 'searchInput';
$searchPlaceholder = $searchPlaceholder ?? 'Search plants...';
$searchLabel = $searchLabel ?? 'Search plants';
$showSearch = in_array($pageKey, ['plants', 'library'], true);
?>
<!doctype html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= e($pageTitle) ?></title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css?v=<?= filemtime(__DIR__ . '/../style.css') ?>">
  <script src="auth.js?v=<?= filemtime(__DIR__ . '/../auth.js') ?>" defer></script>
  <script src="app.js?v=<?= filemtime(__DIR__ . '/../app.js') ?>" defer></script>
</head>
<body class="auth-starting" data-page="<?= e($pageKey) ?>">
  <div class="app-shell">
    <aside class="sidebar" id="sidebar">
      <a class="brand" href="index.php?nav=1" aria-label="PlantPal overview">
        <span class="brand-mark">🌿</span>
        <span><strong>plantpal</strong><small>grow at your own pace</small></span>
      </a>

      <div class="nav-label">YOUR SPACE</div>
      <nav class="nav-links" aria-label="Main navigation">
        <a class="nav-link <?= $pageKey === 'dashboard' ? 'active' : '' ?>" href="index.php?nav=1"><span class="nav-icon">⌂</span><span>Overview</span></a>
        <a class="nav-link <?= $pageKey === 'plants' ? 'active' : '' ?>" href="plants.php?nav=1"><span class="nav-icon">♧</span><span>My plants</span><span class="nav-count" id="navPlantCount">0</span></a>
        <a class="nav-link <?= $pageKey === 'calendar' ? 'active' : '' ?>" href="calendar.php?nav=1"><span class="nav-icon">◷</span><span>Care calendar</span></a>
        <a class="nav-link <?= $pageKey === 'library' ? 'active' : '' ?>" href="library.php?nav=1"><span class="nav-icon">▦</span><span>Plant library</span></a>
        <a class="nav-link <?= $pageKey === 'wishlist' ? 'active' : '' ?>" href="wishlist.php?nav=1"><span class="nav-icon">♡</span><span>Wishlist</span></a>
        <a class="nav-link <?= $pageKey === 'insights' ? 'active' : '' ?>" href="journal.php?nav=1"><span class="nav-icon">✎</span><span>Growth journal</span></a>
      </nav>

      <div class="sidebar-note">
        <span class="note-spark">✳</span>
        <p class="note-title">Growing, gently.</p>
        <p class="note-copy">No need to rush. Every leaf appears in its own time.</p>
        <span class="note-byline">— PlantPal note</span>
      </div>

      <div class="sidebar-bottom">
        <button class="nav-link" id="settingsBtn" type="button"><span class="nav-icon">⚙</span><span>Settings</span></button>
        <div class="profile">
          <button class="avatar" id="profileBtn" type="button" aria-label="Open profile"><span id="profileAvatar">P</span></button>
          <div class="profile-main">
            <strong id="profileDisplayName">Alex Morgan</strong>
            <small id="profileDisplayBio">Plant parent</small>
          </div>
          <button class="more-btn" id="profileOptionsBtn" type="button" aria-label="Profile options">···</button>
        </div>
      </div>
    </aside>

    <main class="main-area">
      <header class="topbar">
        <button class="mobile-menu" id="mobileMenu" type="button" aria-label="Open navigation">☰</button>
        <div class="breadcrumb"><span>PlantPal</span><b>/</b><strong><?= e($pageName) ?></strong></div>
        <div class="top-actions">
          <?php if ($showSearch): ?>
            <label class="search-box" aria-label="<?= e($searchLabel) ?>">
              <span aria-hidden="true">⌕</span>
              <input id="<?= e($searchId) ?>" type="search" placeholder="<?= e($searchPlaceholder) ?>" autocomplete="off">
              <kbd>Ctrl K</kbd>
            </label>
          <?php endif; ?>
          <button class="icon-btn notification-btn" id="notificationBtn" type="button" aria-label="Notifications">♢<i></i></button>
          <button class="button button-primary top-add" id="addPlantTop" type="button"><span>＋</span> Add plant</button>
        </div>
      </header>
      <div class="page-content">
