<?php
$pageKey           = 'library';
$pageTitle         = 'Plant library — PlantPal';
$pageName          = 'Plant library';
$searchId          = 'librarySearchInput';
$searchPlaceholder = 'Search all plants...';
$searchLabel       = 'Search plant library';
include __DIR__ . '/includes/header.php';

$libraryFilters = ['all' => 'All plants', 'easy' => 'Easy care', 'low-light' => 'Low light'];
?>
        <div class="page-intro"><p class="eyebrow">A LITTLE INSPIRATION</p><h1>Plant library</h1><p class="subheading">Find your next leafy friend and learn what helps it thrive. Reminders assume typical indoor conditions and well-draining soil; always check the soil before watering.</p></div>
        <section class="section-block">
          <div class="section-heading">
            <div><p class="eyebrow">GROW SOMETHING NEW</p><h2>Browse plants</h2></div>
            <div class="filter-tabs library-filters" id="libraryFilters">
              <?php foreach ($libraryFilters as $value => $label): ?>
                <button<?= $value === 'all' ? ' class="selected"' : '' ?> data-library-filter="<?= e($value) ?>"><?= e($label) ?></button>
              <?php endforeach; ?>
            </div>
          </div>
          <div class="library-grid" id="libraryGrid"></div>
        </section>
        <section class="section-block library-online-section" id="libraryOnlineSection" hidden>
          <div class="section-heading">
            <div><p class="eyebrow">ONLINE PLANT SPECIES</p><h2>More to discover</h2></div>
          </div>
          <p class="library-search-status" id="librarySearchStatus" role="status" aria-live="polite"></p>
          <div class="library-grid" id="libraryOnlineResults"></div>
          <p class="library-attribution">Scientific taxonomy from <a href="https://www.gbif.org/" target="_blank" rel="noopener noreferrer">GBIF</a>. Online records do not include care instructions.</p>
        </section>
<?php include __DIR__ . '/includes/footer.php'; ?>
