  <?php
  $pageKey   = 'plants';
  $pageTitle = 'My plants — PlantPal';
  $pageName  = 'My plants';
  $searchId = 'searchInput';
  $searchPlaceholder = 'Search my plants...';
  $searchLabel = 'Search my plants';
  include __DIR__ . '/includes/header.php';
  ?>
          <div class="page-intro">
            <p class="eyebrow">YOUR GREEN ROOM</p><h1>My plants</h1>
            <p class="subheading">Keep track of every leafy friend and give them the care they need.</p>
          </div>
          <section class="section-block plants-section">
            <div class="section-heading">
              <div><p class="eyebrow">YOUR COLLECTION</p><h2>All your plants <span class="heading-count" id="plantsPageCount">04</span></h2></div>
              <div class="heading-actions">
                <div class="filter-tabs" id="plantsPageFilterTabs"><button class="selected" data-filter="all">All plants</button><button data-filter="attention">Needs love</button></div>
                <button class="round-add" id="addPlantPage" aria-label="Add plant">＋</button>
              </div>
            </div>
            <div class="plant-grid" id="plantsPageGrid"></div>
          </section>
  <?php include __DIR__ . '/includes/footer.php'; ?>
