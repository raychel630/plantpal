<?php
$pageKey   = 'dashboard';
$pageTitle = 'PlantPal — Your plant, in good hands';
$pageName  = 'Overview';
include __DIR__ . '/includes/header.php';
?>
        <section class="welcome-row">
          <div>
            <p class="eyebrow" id="todayLabel">MONDAY, JUNE 12</p>
            <h1 id="greeting">Good morning, Alex <span>☀️</span></h1>
            <p class="subheading">Your little corner of green is looking lovely today.</p>
          </div>
          <div class="weather-pill" id="weatherPill" aria-live="polite">
            <span class="weather-icon" id="weatherIcon" aria-hidden="true">☁</span>
            <div class="weather-copy"><strong id="weatherTemperature">--°</strong><small id="weatherSummary">Set your city for local weather</small></div>
            <button class="weather-location-button" id="weatherLocationButton" type="button" aria-label="Set weather city" title="Set weather city">⌖</button>
          </div>
        </section>

        <section class="hero-panel">
          <div class="hero-copy">
            <span class="hero-kicker"><span class="live-dot"></span> YOUR JUNGLE, AT A GLANCE</span>
            <h2>Make room for<br><em>something growing.</em></h2>
            <p>Small moments of care make a world of difference. Here's how your plants are doing.</p>
            <button class="button button-light" data-go="library">Explore more plants <span>↗</span></button>
          </div>
          <div class="hero-art" aria-hidden="true">
            <div class="sun-disc"></div><div class="hero-plant hero-plant-one">🌿</div><div class="hero-plant hero-plant-two">🪴</div>
            <div class="hero-caption">GROW SLOW, GROW WELL</div>
          </div>
          <div class="hero-index">01 <span>—</span> 04</div>
        </section>

        <section class="stats-grid" aria-label="Plant statistics">
          <article class="stat-card"><div class="stat-top"><span class="stat-icon green">♧</span><span class="stat-trend">↗ 12% this month</span></div><p class="stat-value" id="statPlants">04</p><p class="stat-label">Plants in your space</p></article>
          <article class="stat-card"><div class="stat-top"><span class="stat-icon amber">◷</span><span class="stat-muted">This week</span></div><p class="stat-value" id="statTasks">06</p><p class="stat-label">Care tasks to do</p></article>
          <article class="stat-card"><div class="stat-top"><span class="stat-icon blue">✳</span><span class="stat-trend">You're doing great</span></div><p class="stat-value" id="statHealth">92<span class="stat-unit">%</span></p><p class="stat-label">Overall plant wellness</p></article>
          <article class="stat-card stat-streak"><div class="stat-top"><span class="stat-icon peach">♨</span><span class="stat-muted">Keep it up!</span></div><p class="stat-value">07 <span class="stat-unit">days</span></p><p class="stat-label">Your care streak</p></article>
        </section>

        <section class="section-block plant-week-section" aria-labelledby="plantWeekName">
          <article class="plant-week-card" id="plantWeekCard">
            <div class="plant-week-visual"><span id="plantWeekEmoji" aria-hidden="true">🌿</span><small>THIS WEEK</small></div>
            <div class="plant-week-content">
              <p class="eyebrow">MEET YOUR PLANT OF THE WEEK</p>
              <h2 id="plantWeekName">A leafy friend</h2>
              <p class="plant-week-type" id="plantWeekType"></p>
              <div class="plant-week-fact"><strong>✦ FUN FACT</strong><p id="plantWeekFact"></p></div>
              <p class="plant-week-care" id="plantWeekCare"></p>
            </div>
          </article>
        </section>

        <section class="section-block">
          <div class="section-heading"><div><p class="eyebrow">A GOOD DAY TO GROW</p><h2>Today's little to-dos</h2></div><button class="text-link" data-go="calendar">See care calendar <span>→</span></button></div>
          <div class="task-strip" id="taskStrip"></div>
        </section>

        <section class="section-block plants-section">
          <div class="section-heading">
            <div><p class="eyebrow">THE GREEN ROOM</p><h2>Your plant family <span class="heading-count" id="plantHeadingCount">04</span></h2></div>
            <div class="heading-actions">
              <div class="filter-tabs" id="filterTabs"><button class="selected" data-filter="all">All plants</button><button data-filter="attention">Needs love</button></div>
              <button class="round-add" id="addPlantRound" aria-label="Add plant">＋</button>
            </div>
          </div>
          <div class="plant-grid" id="plantGrid"></div>
        </section>

        <section class="bottom-grid">
          <article class="journal-card">
            <div class="section-heading compact"><div><p class="eyebrow">A MOMENT TO NOTICE</p><h2>Growth journal</h2></div><span class="journal-mark">✳</span></div>
            <div class="journal-entry" id="dashboardJournalEntry"></div>
            <button class="text-link" data-go="insights">Open your journal <span>→</span></button>
          </article>
          <article class="tip-card">
            <div class="tip-top"><span class="tip-icon">✺</span><span class="eyebrow">PLANTPAL'S NOTE</span></div>
            <h2>Let the soil<br>tell you what it needs.</h2>
            <p>Before watering, press a finger about an inch into the soil. If it feels dry, it's probably time for a drink.</p>
            <span class="tip-footer">A little patience goes a long way <span>♡</span></span>
          </article>
        </section>
<?php include __DIR__ . '/includes/footer.php'; ?>
