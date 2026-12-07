<?php
$pageKey = 'wishlist';
$pageTitle = 'Wishlist — PlantPal';
$pageName = 'Wishlist';
include __DIR__ . '/includes/header.php';
?>
        <div class="page-intro"><p class="eyebrow">PLANTS TO DREAM ABOUT</p><h1>My wishlist</h1><p class="subheading">Keep track of the plants you hope to bring home.</p></div>
        <section class="section-block">
          <div class="section-heading"><div><p class="eyebrow">SOMEDAY, SOON</p><h2>Dream plants</h2></div></div>
          <div class="wishlist-grid" id="wishlistGrid"></div>
        </section>
<?php include __DIR__ . '/includes/footer.php'; ?>
